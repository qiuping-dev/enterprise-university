# 支付网关解耦设计说明

## 一、设计目标

实现第三方支付接口的完全解耦，使得：
- ✅ 更换第三方支付时，只需实现接口和注册到工厂
- ✅ PaymentUtils 无需修改，自动支持新的支付方式
- ✅ 业务代码无需修改，通过配置切换支付方式

## 二、架构设计

### 解耦后的架构

```
┌─────────────────────────────────────────────────────────┐
│                   业务层                                 │
│  PaymentUtils / PaymentOrderService                    │
└────────────────────┬──────────────────────────────────┘
                     │ 依赖接口
                     ↓
┌─────────────────────────────────────────────────────────┐
│              PaymentGatewayFactory                      │
│          (支付网关工厂，自动注册所有实现)                │
└────────────────────┬──────────────────────────────────┘
                     │ 根据 paymentType 选择
                     ↓
┌─────────────────────────────────────────────────────────┐
│          PaymentGatewayService (接口)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │ ICBC实现      │  │ 微信实现      │  │ 支付宝实现    │ │
│  │              │  │              │  │              │ │
│  │ IcbcPayment  │  │ WechatPayment│  │ AlipayPayment│ │
│  │ GatewayService│ │ GatewayService│ │ GatewayService│ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│          第三方支付SDK                                   │
│  IcbcService / WechatPayService / AlipayService         │
└─────────────────────────────────────────────────────────┘
```

## 三、核心组件

### 1. PaymentGatewayService 接口

统一所有支付方式的接口：

```java
public interface PaymentGatewayService {
    Integer getPaymentType();  // 1=ICBC, 2=微信, 3=支付宝
    Map<String, Object> generatePayQRcode(...);
    String generateOutTradeNo(...);
    boolean verifyCallbackSignature(...);
    Map<String, Object> parseCallbackData(...);
}
```

### 2. PaymentGatewayFactory 工厂类

自动注册所有支付网关实现：

```java
@Component
public class PaymentGatewayFactory {
    private final Map<Integer, PaymentGatewayService> paymentGatewayMap;
    
    @Autowired
    public PaymentGatewayFactory(List<PaymentGatewayService> services) {
        // 自动注册所有实现
        this.paymentGatewayMap = services.stream()
            .collect(Collectors.toMap(
                PaymentGatewayService::getPaymentType,
                Function.identity()
            ));
    }
    
    public PaymentGatewayService getPaymentGateway(Integer paymentType) {
        return paymentGatewayMap.get(paymentType);
    }
}
```

### 3. PaymentUtils 工具类

依赖接口而不是具体实现：

```java
public static PaymentResponse createPayment(
        PaymentRequest request,
        PaymentGatewayFactory paymentGatewayFactory,  // ← 依赖工厂
        ...
) {
    // 根据支付类型获取对应的支付网关
    PaymentGatewayService gateway = paymentGatewayFactory.getPaymentGateway(
        request.getOrderType()
    );
    
    // 统一调用接口方法
    String outTradeNo = gateway.generateOutTradeNo(...);
    Map<String, Object> result = gateway.generatePayQRcode(...);
    // ...
}
```

## 四、添加新支付方式的步骤

### 步骤1：实现 PaymentGatewayService 接口

```java
@Service
public class WechatPaymentGatewayService implements PaymentGatewayService {
    
    @Autowired
    private WechatPayService wechatPayService;  // 微信支付SDK
    
    @Override
    public Integer getPaymentType() {
        return 2;  // 微信支付
    }
    
    @Override
    public Map<String, Object> generatePayQRcode(...) {
        // 调用微信支付SDK
        return wechatPayService.createQRCode(...);
    }
    
    @Override
    public String generateOutTradeNo(Long userId, String prefix) {
        // 生成微信支付订单号
        return wechatPayService.generateTradeNo(userId);
    }
    
    // ... 实现其他接口方法
}
```

### 步骤2：自动注册（无需修改其他代码）

Spring 会自动将 `WechatPaymentGatewayService` 注册到 `PaymentGatewayFactory`：

```java
// PaymentGatewayFactory 构造函数会自动注入所有实现
@Autowired
public PaymentGatewayFactory(List<PaymentGatewayService> services) {
    // WechatPaymentGatewayService 会自动被注册
    this.paymentGatewayMap = services.stream()...
}
```

### 步骤3：使用新支付方式

```java
// 业务代码无需修改，只需指定支付类型
PaymentUtils.PaymentRequest request = new PaymentUtils.PaymentRequest();
request.setOrderType(2);  // 使用微信支付
PaymentUtils.createPayment(request, paymentGatewayFactory, ...);
```

## 五、解耦优势对比

### 解耦前

```java
// PaymentUtils 直接依赖 IcbcService
public static PaymentResponse createPayment(
        PaymentRequest request,
        IcbcService icbcService,  // ← 具体实现
        ...
) {
    if (request.getOrderType() == 1) {
        // ICBC逻辑
        icbcService.generatePayQRcode(...);
    } else if (request.getOrderType() == 2) {
        // 需要修改 PaymentUtils，添加微信逻辑
        // wechatService.createQRCode(...);
    }
}
```

**问题**：
- ❌ 添加新支付方式需要修改 PaymentUtils
- ❌ PaymentUtils 需要知道所有支付方式的实现细节
- ❌ 违反开闭原则（对扩展开放，对修改关闭）

### 解耦后

```java
// PaymentUtils 依赖接口
public static PaymentResponse createPayment(
        PaymentRequest request,
        PaymentGatewayFactory factory,  // ← 依赖工厂
        ...
) {
    // 根据类型获取对应的支付网关（自动支持所有已注册的支付方式）
    PaymentGatewayService gateway = factory.getPaymentGateway(
        request.getOrderType()
    );
    
    // 统一调用接口方法（无需知道具体实现）
    gateway.generatePayQRcode(...);
}
```

**优势**：
- ✅ 添加新支付方式无需修改 PaymentUtils
- ✅ PaymentUtils 只依赖接口，不知道具体实现
- ✅ 符合开闭原则
- ✅ 符合依赖倒置原则（依赖抽象而不是具体实现）

## 六、切换支付方式

### 方式1：通过配置切换（推荐）

```java
// 在配置文件中设置默认支付方式
payment.default.type=1  // 1=ICBC, 2=微信, 3=支付宝

// 业务代码读取配置
@Value("${payment.default.type}")
private Integer defaultPaymentType;

request.setOrderType(defaultPaymentType);
```

### 方式2：动态切换

```java
// 根据业务规则动态选择支付方式
Integer paymentType = determinePaymentType(userId, amount);
request.setOrderType(paymentType);
```

### 方式3：用户选择

```java
// 用户在前端选择支付方式
request.setOrderType(userSelectedPaymentType);
```

## 七、实际使用示例

### 示例1：业务流程体系（自动使用配置的支付方式）

```java
// PaymentOrderService 调用 PaymentUtils
PaymentUtils.PaymentRequest request = new PaymentUtils.PaymentRequest();
request.setOrderType(orderType);  // 从请求参数获取
PaymentUtils.createPayment(request, paymentGatewayFactory, ...);
```

### 示例2：独立支付（指定支付方式）

```java
@Service
public class CourseService {
    
    @Autowired
    private PaymentGatewayFactory paymentGatewayFactory;
    
    public PaymentUtils.PaymentResponse enrollCourse(...) {
        PaymentUtils.PaymentRequest request = new PaymentUtils.PaymentRequest();
        request.setOrderType(2);  // 使用微信支付
        return PaymentUtils.createPayment(
            request, paymentGatewayFactory, ...
        );
    }
}
```

## 八、总结

通过引入 `PaymentGatewayService` 接口和 `PaymentGatewayFactory` 工厂：

1. **完全解耦**：PaymentUtils 只依赖接口，不依赖具体实现
2. **易于扩展**：添加新支付方式只需实现接口，无需修改现有代码
3. **自动注册**：Spring 自动注册所有实现到工厂
4. **灵活切换**：通过配置或代码轻松切换支付方式
5. **符合设计原则**：开闭原则、依赖倒置原则、单一职责原则

**更换第三方支付时**：
- ✅ 只需实现 `PaymentGatewayService` 接口
- ✅ 无需修改 `PaymentUtils`
- ✅ 无需修改业务代码
- ✅ 自动支持新的支付方式

