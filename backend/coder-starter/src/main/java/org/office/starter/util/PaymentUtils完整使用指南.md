# PaymentUtils 支付工具类完整使用指南

## 目录

1. [工具类简介](#一工具类简介)
2. [架构设计](#二架构设计)
3. [核心功能](#三核心功能)
4. [使用方式](#四使用方式)
5. [实际应用示例](#五实际应用示例)
6. [订单状态更新](#六订单状态更新)
7. [最佳实践](#七最佳实践)
8. [常见问题](#八常见问题)

---

## 一、工具类简介

### 1.1 设计理念

`PaymentUtils` 是一个静态工具类，提供统一的支付功能，**不依赖业务流程体系**。适用于简单支付场景，如：
- ✅ 课程报名付费
- ✅ 考试付费
- ✅ 商品购买
- ✅ 企业入驻申请付费
- ✅ 其他独立支付场景

### 1.2 核心特性

- ✅ **独立使用**：可以不依赖业务配置，直接指定支付金额和收款主体
- ✅ **支持业务配置**：也可以通过服务代码或配置ID从业务配置中获取价格和收款主体
- ✅ **多支付方式**：支持 ICBC（工行）、微信、支付宝
- ✅ **汇率转换**：自动处理多币种汇率转换
- ✅ **统一接口**：所有支付方式使用相同的调用方式
- ✅ **统一管理**：支付订单创建、状态更新、attach字段处理等功能集中管理

### 1.3 功能模块

`PaymentUtils` 包含以下功能模块：

1. **支付订单创建**：`createPayment()` - 创建支付订单并生成支付二维码
2. **订单查询**：`getPaymentOrder()` / `getPaymentOrderById()` - 查询支付订单
3. **订单状态更新**：`updatePaymentOrderStatus()` / `handlePaymentCallback()` - 更新订单状态
4. **attach字段处理**：`buildAttach()` / `parseAttach()` - 构建和解析attach字段
5. **支付类型常量**：`TYPE_*` - 支付类型常量定义

---

## 二、架构设计

### 2.1 统一支付架构

```
┌─────────────────────────────────────────────────────────┐
│                   业务层调用                              │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────────────┐    ┌──────────────────────┐  │
│  │ 业务流程体系           │    │  独立支付调用         │  │
│  │                      │    │                      │  │
│  │ BusinessProcessService│    │  CourseService       │  │
│  │   ↓                  │    │  ExamService         │  │
│  │ PaymentOrderService  │    │  直接调用             │  │
│  └──────────┬───────────┘    └──────────┬──────────┘  │
│             │                            │              │
│             └────────────┬───────────────┘              │
│                          ↓                              │
│              ┌───────────────────────┐                 │
│              │   PaymentUtils         │                 │
│              │   (统一支付工具类)      │                 │
│              └───────────┬───────────┘                 │
│                          ↓                              │
│              ┌───────────────────────┐                 │
│              │   PaymentGateway      │                 │
│              │   (支付网关服务层)      │                 │
│              └───────────────────────┘                 │
└─────────────────────────────────────────────────────────┘
```

### 2.2 架构优势

| 特性 | 统一前 | 统一后 |
|------|--------|--------|
| 支付逻辑 | 分散在多个地方 | 集中在 PaymentUtils |
| 代码复用 | 低 | 高 |
| 维护成本 | 高 | 低 |
| 一致性 | 难以保证 | 完全一致 |

---

## 三、核心功能

### 3.1 支付订单创建

**方法**：`createPayment()`

**功能**：创建支付订单并生成支付二维码

**支持两种方式**：
1. **使用业务配置**：通过 `serviceCode` 或 `serviceConfigId` 从配置获取价格和收款主体
2. **独立使用**：直接指定 `amount` 和 `paymentMainId`（或 `merchantId` + `appId`）

### 3.2 订单查询

**方法**：
- `getPaymentOrder(enterpriseId, outTradeNo, repository)` - 根据商户订单号查询
- `getPaymentOrderById(orderId, repository)` - 根据订单ID查询

### 3.3 订单状态更新

**方法**：
- `updatePaymentOrderStatus(order, callbackData)` - 更新订单状态（核心逻辑）
- `handlePaymentCallback(enterpriseId, outTradeNo, callbackData, repository)` - 处理支付回调（完整流程）

**返回结果**：`OrderStatusUpdateResult` - 包含更新结果和订单对象

### 3.4 attach字段处理

**方法**：
- `buildAttach(type, typeValue)` - 构建attach字段JSON字符串
- `parseAttach(attach)` - 解析attach字段
- `extractTypeValue(attach, oldKey)` - 提取类型值（兼容旧格式）

**支付类型常量**：
- `TYPE_BUSINESS_PROCESS = 0` - 业务流程支付
- `TYPE_COURSE_REGISTRATION = 1` - 课程报名支付
- `TYPE_ENTERPRISE_APPLICATION = 2` - 企业入驻申请支付
- `TYPE_EXAM_REGISTRATION = 3` - 考试报名支付
- `TYPE_CUSTOM_START = 4` - 其他自定义支付类型（从4开始）

---

## 四、使用方式

### 4.1 依赖注入

在使用 `PaymentUtils` 之前，需要在你的 Service 类中注入以下依赖：

```java
@Service
public class YourService {
    
    @Autowired
    private PaymentGatewayFactory paymentGatewayFactory;
    
    @Autowired
    private PaymentOrderRepository paymentOrderRepository;
    
    @Autowired
    private PaymentMainRepository paymentMainRepository;
    
    @Autowired
    private ServiceFeeConfigRepository serviceFeeConfigRepository; // 可选，方式1需要
    
    @Autowired
    private CurrencyRatesRepository currencyRatesRepository; // 可选，需要汇率转换时需要
    
    // ... 你的业务代码
}
```

### 4.2 方式1：使用业务配置（推荐）

当你的系统中已经配置了服务费用配置（`ServiceFeeConfig`）时，可以使用服务代码或配置ID来获取价格和收款主体。

#### 4.2.1 使用服务代码（serviceCode）

```java
// 创建支付请求
PaymentUtils.PaymentRequest request = new PaymentUtils.PaymentRequest();
request.setEnterpriseId(enterpriseId);        // 必填：机构ID
request.setUserId(userId);                    // 必填：用户ID
request.setServiceCode("course_123");         // 必填：服务代码（从业务配置中获取价格和收款主体）
request.setOrderType(1);                      // 可选：订单类型，1=ICBC，2=微信，3=支付宝，默认1
request.setProcessId(processId);              // 可选：业务流程ID
request.setRemark("课程报名费用");             // 可选：订单备注
request.setAttach(PaymentUtils.buildAttach(
    PaymentUtils.TYPE_COURSE_REGISTRATION, 
    registrationRecordId
));                                            // 可选：附加信息（使用统一格式）
request.setNotifyUrl("https://example.com/notify"); // 可选：回调通知地址，不提供则使用默认地址

// 调用支付工具创建支付订单
PaymentUtils.PaymentResponse response = PaymentUtils.createPayment(
    request,
    paymentGatewayFactory,
    paymentOrderRepository,
    paymentMainRepository,
    serviceFeeConfigRepository,    // 必填：需要查询业务配置
    currencyRatesRepository,      // 必填：如果需要汇率转换
    httpRequest                    // HTTP请求对象，用于构建回调地址
);

// 处理响应结果
if (response.isSuccess()) {
    Long orderId = response.getOrderId();        // 支付订单ID
    String outTradeNo = response.getOutTradeNo(); // 商户订单号
    String qrcode = response.getQrcode();         // 支付二维码URL
    String msgId = response.getMsgId();         // 二维码消息ID
    
    // 返回给前端展示二维码
    return Map.of(
        "orderId", orderId,
        "outTradeNo", outTradeNo,
        "qrcode", qrcode,
        "msgId", msgId
    );
} else {
    String errorMessage = response.getErrorMessage();
    // 处理错误
    throw new RuntimeException("创建支付订单失败: " + errorMessage);
}
```

#### 4.2.2 使用服务配置ID（serviceConfigId）

```java
PaymentUtils.PaymentRequest request = new PaymentUtils.PaymentRequest();
request.setEnterpriseId(enterpriseId);
request.setUserId(userId);
request.setServiceConfigId(123L);  // 必填：服务配置ID（ServiceFeeConfig的主键ID）
request.setOrderType(2);            // 微信支付

PaymentUtils.PaymentResponse response = PaymentUtils.createPayment(
    request,
    paymentGatewayFactory,
    paymentOrderRepository,
    paymentMainRepository,
    serviceFeeConfigRepository,    // 必填
    currencyRatesRepository,       // 必填（如果需要汇率转换）
    httpRequest
);
```

### 4.3 方式2：独立使用（不依赖业务配置）

当你的场景不需要业务配置，直接指定支付金额和收款主体时，可以使用此方式。

#### 4.3.1 使用收款主体ID（paymentMainId）

```java
PaymentUtils.PaymentRequest request = new PaymentUtils.PaymentRequest();
request.setEnterpriseId(enterpriseId);           // 必填
request.setUserId(userId);                       // 必填
request.setAmount(new BigDecimal("100.00"));     // 必填：支付金额（元）
request.setPaymentMainId(1L);                    // 必填：收款主体ID
request.setOrderType(1);                         // 可选：支付方式
request.setRemark("商品购买");                   // 可选：备注
request.setAttach(PaymentUtils.buildAttach(
    PaymentUtils.TYPE_BUSINESS_PROCESS, 
    businessId
));                                              // 可选：附加信息

PaymentUtils.PaymentResponse response = PaymentUtils.createPayment(
    request,
    paymentGatewayFactory,
    paymentOrderRepository,
    paymentMainRepository,
    null,                    // 不需要业务配置，传null
    null,                    // 不需要汇率转换，传null
    httpRequest
);
```

#### 4.3.2 直接指定商户ID和应用ID

```java
PaymentUtils.PaymentRequest request = new PaymentUtils.PaymentRequest();
request.setEnterpriseId(enterpriseId);
request.setUserId(userId);
request.setAmount(new BigDecimal("200.00"));
request.setMerchantId("your_merchant_id");      // 必填：商户ID
request.setAppId("your_app_id");                 // 必填：应用ID
request.setOrderType(3);                         // 支付宝

PaymentUtils.PaymentResponse response = PaymentUtils.createPayment(
    request,
    paymentGatewayFactory,
    paymentOrderRepository,
    paymentMainRepository,
    null,                    // 不需要业务配置
    null,                    // 不需要汇率转换
    httpRequest
);
```

### 4.4 参数说明

#### PaymentRequest 参数

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| `enterpriseId` | Long | ✅ | 机构ID |
| `userId` | Long | ✅ | 用户ID |
| `amount` | BigDecimal | 条件必填 | 支付金额（元），方式2必填 |
| `orderType` | Integer | ❌ | 订单类型：1=ICBC，2=微信，3=支付宝，默认1 |
| `serviceCode` | String | 条件必填 | 服务代码，方式1使用 |
| `serviceConfigId` | Long | 条件必填 | 服务配置ID，方式1使用 |
| `paymentMainId` | Long | 条件必填 | 收款主体ID，方式2使用 |
| `merchantId` | String | 条件必填 | 商户ID，方式2使用（需配合appId） |
| `appId` | String | 条件必填 | 应用ID，方式2使用（需配合merchantId） |
| `processId` | Long | ❌ | 业务流程ID，用于关联业务流程 |
| `mergeProjectId` | String | ❌ | 捆绑项目ID（多个用逗号分隔） |
| `remark` | String | ❌ | 订单备注 |
| `attach` | String | ❌ | 附加信息（JSON格式，建议使用统一格式） |
| `notifyUrl` | String | ❌ | 回调通知地址，不提供则自动构建 |

**参数组合规则：**
- **方式1**：必须提供 `serviceCode` 或 `serviceConfigId`（二选一）
- **方式2**：必须提供 `amount` + (`paymentMainId` 或 `merchantId`+`appId`)

#### PaymentResponse 返回值

| 字段名 | 类型 | 说明 |
|--------|------|------|
| `success` | boolean | 是否成功 |
| `orderId` | Long | 支付订单ID |
| `outTradeNo` | String | 商户订单号 |
| `qrcode` | String | 支付二维码URL |
| `msgId` | String | 二维码消息ID |
| `errorMessage` | String | 错误信息（失败时） |

---

## 五、实际应用示例

### 5.1 报名支付接口

报名支付功能已集成到报名记录创建接口中。当创建报名记录时，如果该报名配置需要付费，系统会自动创建支付订单并返回支付二维码信息。

#### 5.1.1 接口信息

- **接口路径**: `POST /v1/registration-record/create`
- **请求方式**: `POST`
- **Content-Type**: `application/json`

#### 5.1.2 请求参数

**基础参数（必填）**：

```json
{
  "configId": 123,                    // 必填：报名配置ID
  "configType": "course",             // 必填：报名类型，system-系统报名，course-课程报名
  "name": "张三",                      // 可选：姓名
  "phone": "13800138000",             // 可选：手机号
  "email": "zhangsan@example.com"      // 可选：邮箱
}
```

**支付相关参数（可选，如果需要付费时建议提供）**：

```json
{
  "orderType": 1,                      // 可选：支付类型，1=ICBC工行，2=微信，3=支付宝，默认1
  "paymentMainId": 456                 // 可选：收款主体ID，如果不提供则使用机构默认收款主体
}
```

**完整请求示例**：

```json
{
  "configId": 123,
  "configType": "course",
  "name": "张三",
  "phone": "13800138000",
  "email": "zhangsan@example.com",
  "addressProvinceId": 1,
  "addressCityId": 2,
  "addressDistrictId": 3,
  "addressDetail": "XX街道XX号",
  "formData": "{\"customField\":\"value\"}",
  "orderType": 1,
  "paymentMainId": 456
}
```

#### 5.1.3 响应示例

**需要付费的报名**：

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 789,
    "enterpriseId": 1,
    "configId": 123,
    "configType": "course",
    "userId": 100,
    "name": "张三",
    "phone": "13800138000",
    "email": "zhangsan@example.com",
    "status": 0,
    "isPaid": 1,
    "feeAmount": 100.00,
    "payInfo": {
      "paymentOrderId": 1001,
      "outTradeNo": "202501241234567890",
      "qrcode": "https://qr.example.com/xxx",
      "msgId": "msg_123456",
      "paymentStatus": 0
    },
    "createdAt": "2025-01-24T10:00:00",
    "updatedAt": "2025-01-24T10:00:00"
  }
}
```

**免费报名**：

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 789,
    "enterpriseId": 1,
    "configId": 123,
    "configType": "course",
    "userId": 100,
    "name": "张三",
    "status": 0,
    "isPaid": 0,
    "feeAmount": null,
    "payInfo": null,
    "createdAt": "2025-01-24T10:00:00",
    "updatedAt": "2025-01-24T10:00:00"
  }
}
```

#### 5.1.4 响应字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `isPaid` | Integer | 是否需要付费：1=是，0=否 |
| `feeAmount` | BigDecimal | 费用金额（单位：元） |
| `payInfo` | PaymentInfo | 支付信息对象（如果需要付费且有支付订单），否则为null |

**payInfo 对象字段**：

| 字段 | 类型 | 说明 |
|------|------|------|
| `paymentOrderId` | Long | 支付订单ID |
| `outTradeNo` | String | 商户订单号 |
| `qrcode` | String | 支付二维码URL |
| `msgId` | String | 二维码消息ID |
| `paymentStatus` | Integer | 支付状态：0=未支付，1=已支付，2=已退款 |

#### 5.1.5 前端调用逻辑

**创建报名流程**：

```typescript
// 1. 调用创建报名接口
const response = await createRegistrationRecord({
  configId: 123,
  configType: "course",
  name: "张三",
  phone: "13800138000",
  orderType: 1,  // ICBC支付
  paymentMainId: 456  // 收款主体ID
});

// 2. 检查是否需要付费
if (response.data.isPaid === 1 && response.data.feeAmount > 0) {
  // 3. 检查是否有支付订单
  if (response.data.payInfo && response.data.payInfo.qrcode) {
    // 4. 显示支付二维码
    showPaymentQRCode({
      qrcode: response.data.payInfo.qrcode,
      outTradeNo: response.data.payInfo.outTradeNo,
      amount: response.data.feeAmount,
      orderId: response.data.payInfo.paymentOrderId
    });
    
    // 5. 开始轮询支付状态
    startPollingPaymentStatus(response.data.payInfo.paymentOrderId);
  } else {
    // 支付订单创建失败，提示用户
    showError("创建支付订单失败，请稍后重试");
  }
} else {
  // 免费报名，直接显示成功
  showSuccess("报名成功！");
}
```

**支付状态轮询**：

```typescript
// 轮询支付状态
function startPollingPaymentStatus(paymentOrderId: number) {
  const intervalId = setInterval(async () => {
    try {
      // 查询报名记录详情（包含支付状态）
      const recordResponse = await getRegistrationRecord(registrationRecordId);
      
      if (recordResponse.data.payInfo && recordResponse.data.payInfo.paymentStatus === 1) {
        // 支付成功
        clearInterval(intervalId);
        showSuccess("支付成功！");
        // 刷新页面或更新状态
        refreshPage();
      } else if (!recordResponse.data.payInfo) {
        // 支付订单不存在，停止轮询
        clearInterval(intervalId);
      }
    } catch (error) {
      // 查询失败：可提示用户稍后重试/记录埋点等（避免在示例里直接 console 打印）
    }
  }, 3000); // 每3秒查询一次
  
  // 30秒后停止轮询（可根据实际情况调整）
  setTimeout(() => {
    clearInterval(intervalId);
  }, 30000);
}
```

### 5.2 课程报名支付示例

```java
@RestController
@RequestMapping("/api/course")
public class CourseController {
    
    @Autowired
    private PaymentGatewayFactory paymentGatewayFactory;
    
    @Autowired
    private PaymentOrderRepository paymentOrderRepository;
    
    @Autowired
    private PaymentMainRepository paymentMainRepository;
    
    @Autowired
    private ServiceFeeConfigRepository serviceFeeConfigRepository;
    
    @Autowired
    private CurrencyRatesRepository currencyRatesRepository;
    
    @PostMapping("/enroll")
    public Map<String, Object> enrollCourse(
            @RequestParam Long courseId,
            @RequestParam Long userId,
            HttpServletRequest request) {
        
        // 1. 构建支付请求
        PaymentUtils.PaymentRequest paymentRequest = new PaymentUtils.PaymentRequest();
        paymentRequest.setEnterpriseId(getEnterpriseId(request)); // 从token获取
        paymentRequest.setUserId(userId);
        paymentRequest.setServiceCode("course_" + courseId); // 使用课程ID构建服务代码
        paymentRequest.setOrderType(1); // ICBC支付
        paymentRequest.setRemark("课程报名费用");
        paymentRequest.setAttach(PaymentUtils.buildAttach(
            PaymentUtils.TYPE_COURSE_REGISTRATION, 
            registrationRecordId
        ));
        
        // 2. 调用支付工具创建订单
        PaymentUtils.PaymentResponse response = PaymentUtils.createPayment(
            paymentRequest,
            paymentGatewayFactory,
            paymentOrderRepository,
            paymentMainRepository,
            serviceFeeConfigRepository,
            currencyRatesRepository,
            request
        );
        
        // 3. 处理响应
        if (!response.isSuccess()) {
            throw new RuntimeException("创建支付订单失败: " + response.getErrorMessage());
        }
        
        // 4. 返回支付信息给前端
        return Map.of(
            "success", true,
            "orderId", response.getOrderId(),
            "outTradeNo", response.getOutTradeNo(),
            "qrcode", response.getQrcode(),
            "msgId", response.getMsgId()
        );
    }
}
```

---

## 六、订单状态更新

### 6.1 更新订单状态

`PaymentUtils` 提供了统一的订单状态更新功能，用于处理支付回调。

#### 6.1.1 核心方法：updatePaymentOrderStatus()

**功能**：更新支付订单状态的核心逻辑

**参数**：
- `order` - 支付订单对象
- `callbackData` - 支付回调数据（Map）

**返回值**：`OrderStatusUpdateResult` - 更新结果

**处理流程**：
1. ✅ 参数验证
2. ✅ 检查订单是否已支付（避免重复处理）
3. ✅ 验证支付状态（检查 `return_code` 和 `return_msg`）
4. ✅ 验证支付金额（`total_amt` 和 `payment_amt`）
5. ✅ 更新订单状态（`payStatus = 1`）
6. ✅ 解析并更新支付时间（`payTime`）
7. ✅ 更新第三方订单号（`thirdPartyOrderId`）
8. ✅ 更新银行信息（`bankName`、`bankType`）
9. ✅ 更新 `extra_data`（合并回调数据）

**使用示例**：

```java
// 已有订单对象
PaymentOrder order = ...;

// 使用 PaymentUtils 更新订单状态
PaymentUtils.OrderStatusUpdateResult result = PaymentUtils.updatePaymentOrderStatus(
    order, 
    callbackData
);

if (result.isSuccess()) {
    // 保存订单
    paymentOrderRepository.save(result.getOrder());
} else {
    // 处理失败
    logger.error("更新订单状态失败: {}", result.getErrorMessage());
}
```

#### 6.1.2 完整流程：handlePaymentCallback()

**功能**：处理支付回调的完整流程

**参数**：
- `enterpriseId` - 机构ID
- `outTradeNo` - 商户订单号
- `callbackData` - 支付回调数据（Map）
- `paymentOrderRepository` - 支付订单Repository

**返回值**：`OrderStatusUpdateResult` - 处理结果

**使用示例**：

```java
// 使用 PaymentUtils 处理支付回调
PaymentUtils.OrderStatusUpdateResult result = PaymentUtils.handlePaymentCallback(
    enterpriseId, 
    outTradeNo, 
    callbackData, 
    paymentOrderRepository
);

if (result.isSuccess()) {
    PaymentOrder order = result.getOrder();
    // 保存订单
    paymentOrderRepository.save(order);
    // 触发事件等后续处理
} else {
    // 处理失败
    logger.error("更新订单状态失败: {}", result.getErrorMessage());
}
```

#### 6.1.3 OrderStatusUpdateResult 结果类

**属性**：
- `success` - 是否成功
- `order` - 更新后的订单对象
- `errorMessage` - 错误信息
- `alreadyPaid` - 是否已支付（避免重复处理）
- `orderNotFound` - 订单是否存在

**方法**：
- `isSuccess()` - 是否成功
- `getOrder()` - 获取订单对象
- `getErrorMessage()` - 获取错误信息
- `isAlreadyPaid()` - 是否已支付
- `isOrderNotFound()` - 订单是否存在

### 6.2 在Service中使用

```java
@Override
@Transactional
public boolean handlePaymentCallback(Long enterpriseId, Map<String, Object> callbackData) {
    try {
        // 1. 获取商户订单号
        String outTradeNo = (String) callbackData.get("out_trade_no");
        if (outTradeNo == null || outTradeNo.isEmpty()) {
            logger.error("支付回调：商户订单号为空");
            return false;
        }
        
        // 2. 使用 PaymentUtils 工具类处理支付回调
        PaymentUtils.OrderStatusUpdateResult result = PaymentUtils.handlePaymentCallback(
            enterpriseId, outTradeNo, callbackData, paymentOrderRepository);
        
        // 3. 处理结果
        if (result.isOrderNotFound() || result.isAlreadyPaid()) {
            // 订单不存在或已支付，返回true避免重复回调
            return true;
        }
        
        if (!result.isSuccess()) {
            // 处理失败
            logger.error("支付回调处理失败: outTradeNo={}, error={}", outTradeNo, result.getErrorMessage());
            return false;
        }
        
        // 4. 保存订单（PaymentUtils已更新订单对象，这里只需要保存）
        PaymentOrder order = result.getOrder();
        paymentOrderRepository.save(order);
        
        // 5. 触发支付完成事件
        eventPublisher.publishEvent(new PaymentCompletedEvent(
            this, order.getId(), order.getTotalAmt()));
        
        logger.info("支付回调处理成功: outTradeNo={}, orderId={}, payStatus={}", 
            outTradeNo, order.getId(), order.getPayStatus());
        
        return true;
    } catch (Exception e) {
        logger.error("支付回调处理失败", e);
        return false;
    }
}
```

---

## 七、最佳实践

### 7.1 何时使用业务配置 vs 独立使用

**使用业务配置（方式1）**：
- ✅ 已配置业务费用配置的场景
- ✅ 价格和收款主体由配置管理
- ✅ 需要支持多币种和汇率转换
- ✅ 需要统一管理价格和收款主体

**独立使用（方式2）**：
- ✅ 临时支付、动态金额
- ✅ 不需要业务配置的场景
- ✅ 需要自定义支付参数
- ✅ 快速接入支付功能

### 7.2 attach字段使用

**推荐使用统一格式**：

```java
// 构建attach字段
String attach = PaymentUtils.buildAttach(
    PaymentUtils.TYPE_COURSE_REGISTRATION, 
    registrationRecordId
);
// 结果：{"type":1,"type_value":123}

// 解析attach字段
PaymentUtils.AttachInfo attachInfo = PaymentUtils.parseAttach(order.getAttach());
if (attachInfo != null) {
    int type = attachInfo.getType();
    Long typeValue = attachInfo.getTypeValueAsLong();
    
    // 根据type值处理不同的业务逻辑
    switch (type) {
        case PaymentUtils.TYPE_COURSE_REGISTRATION:
            // 处理课程报名
            break;
        case PaymentUtils.TYPE_ENTERPRISE_APPLICATION:
            // 处理企业入驻申请
            break;
    }
}
```

### 7.3 支付类型选择

| orderType | 支付方式 | 说明 |
|-----------|----------|------|
| 1 | ICBC工行 | 工商银行支付 |
| 2 | 微信 | 微信支付 |
| 3 | 支付宝 | 支付宝支付 |

### 7.4 错误处理

```java
PaymentUtils.PaymentResponse response = PaymentUtils.createPayment(...);

if (!response.isSuccess()) {
    // 处理错误
    String errorMessage = response.getErrorMessage();
    logger.error("创建支付订单失败: {}", errorMessage);
    throw new RuntimeException("创建支付订单失败: " + errorMessage);
}
```

### 7.5 事务管理

**注意**：`PaymentUtils` 中的方法不包含事务管理，需要在调用方使用 `@Transactional` 注解。

```java
@Transactional
public boolean handlePaymentCallback(...) {
    PaymentUtils.OrderStatusUpdateResult result = PaymentUtils.handlePaymentCallback(...);
    // ...
}
```

### 7.6 事件触发

**注意**：`PaymentUtils` 中的方法不触发事件，需要在调用方手动触发。

```java
if (result.isSuccess()) {
    PaymentOrder order = result.getOrder();
    paymentOrderRepository.save(order);
    // 手动触发事件
    eventPublisher.publishEvent(new PaymentCompletedEvent(this, order.getId(), order.getTotalAmt()));
}
```

---

## 八、常见问题

### Q1: 如何选择使用方式1还是方式2？

- **方式1**：适用于已配置业务费用配置的场景，价格和收款主体由配置管理
- **方式2**：适用于临时支付、动态金额、或不需要业务配置的场景

### Q2: 支付订单创建后如何查询支付状态？

使用 `PaymentUtils.getPaymentOrder()` 或 `PaymentUtils.getPaymentOrderById()` 查询订单，然后检查 `payStatus` 字段：
- `0`：未支付
- `1`：已支付
- `2`：已退款

### Q3: 支持哪些支付方式？

目前支持：
- `1`：ICBC（工商银行）
- `2`：微信支付
- `3`：支付宝

### Q4: 如何自定义回调通知地址？

在 `PaymentRequest` 中设置 `notifyUrl` 参数即可。如果不提供，工具类会根据支付类型自动构建回调地址：
- ICBC：`/v1/payment/notify`
- 微信：`/v1/payment/notify`
- 支付宝：`/v1/payment/notify`

### Q5: 支付回调如何处理？

支付完成后，第三方支付网关会回调系统接口，系统会自动：
1. 更新支付订单状态为"已支付"
2. 触发支付完成事件
3. 处理业务逻辑（如课程报名关联）

前端无需处理支付回调，只需轮询查询支付状态即可。

### Q6: attach字段格式是什么？

**统一格式**：
```json
{
  "type": 1,
  "type_value": 123
}
```

**类型常量**：
- `TYPE_BUSINESS_PROCESS = 0` - 业务流程支付
- `TYPE_COURSE_REGISTRATION = 1` - 课程报名支付
- `TYPE_ENTERPRISE_APPLICATION = 2` - 企业入驻申请支付
- `TYPE_EXAM_REGISTRATION = 3` - 考试报名支付

### Q7: 如何处理汇率转换？

如果业务配置中设定了货币（`currencyId`）和支付币种（`setCurrencyId`）不同，工具类会自动进行汇率转换。此时需要提供 `CurrencyRatesRepository`。

### Q8: 订单状态更新的注意事项？

- ✅ 事务管理：需要在调用方使用 `@Transactional`
- ✅ 事件触发：需要在调用方手动触发
- ✅ 订单保存：需要在调用方手动保存

---

## 九、总结

`PaymentUtils` 提供了统一、灵活的支付能力，让业务逻辑可以更自由地发起支付，而不必完全依赖业务流程体系。同时，它统一管理了支付订单创建、状态更新、attach字段处理等功能，保证了支付能力的一致性和可维护性。

**使用建议**：
- ✅ 简单支付场景 → 使用 `PaymentUtils`
- ✅ 复杂业务流程 → 使用业务流程体系 + `PaymentUtils`
- ✅ 需要灵活控制 → 使用 `PaymentUtils` + 自定义回调逻辑
- ✅ 统一管理 → 所有支付相关操作都通过 `PaymentUtils`

---

**文档版本**: v2.0  
**最后更新**: 2025-01-XX  
**合并来源**: RegistrationRecordPaymentAPI.md, PaymentUtilsArchitecture.md, PaymentUtilsUsage.md, PaymentUtils使用说明.md

