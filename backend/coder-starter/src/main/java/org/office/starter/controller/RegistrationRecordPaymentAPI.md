# 报名支付接口调用说明

## 一、接口概述

报名支付功能已集成到报名记录创建接口中。当创建报名记录时，如果该报名配置需要付费，系统会自动创建支付订单并返回支付二维码信息。

## 二、创建报名并支付

### 2.1 接口信息

- **接口路径**: `POST /v1/registration-record/create`
- **请求方式**: `POST`
- **Content-Type**: `application/json`

### 2.2 请求参数

#### 基础参数（必填）

```json
{
  "configId": 123,                    // 必填：报名配置ID
  "configType": "course",             // 必填：报名类型，system-系统报名，course-课程报名
  "name": "张三",                      // 可选：姓名
  "phone": "13800138000",             // 可选：手机号
  "email": "zhangsan@example.com"      // 可选：邮箱
}
```

#### 支付相关参数（可选，如果需要付费时建议提供）

```json
{
  "orderType": 1,                      // 可选：支付类型，1=ICBC工行，2=微信，3=支付宝，默认1
  "paymentMainId": 456                 // 可选：收款主体ID，如果不提供则使用机构默认收款主体
}
```

#### 完整请求示例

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

### 2.3 响应示例

#### 需要付费的报名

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
    "paymentOrderId": 1001,
    "outTradeNo": "202501241234567890",
    "qrcode": "https://qr.example.com/xxx",
    "msgId": "msg_123456",
    "paymentStatus": 0,
    "createdAt": "2025-01-24T10:00:00",
    "updatedAt": "2025-01-24T10:00:00"
  }
}
```

#### 免费报名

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
    "paymentOrderId": null,
    "outTradeNo": null,
    "qrcode": null,
    "msgId": null,
    "paymentStatus": null,
    "createdAt": "2025-01-24T10:00:00",
    "updatedAt": "2025-01-24T10:00:00"
  }
}
```

### 2.4 响应字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `isPaid` | Integer | 是否需要付费：1=是，0=否 |
| `feeAmount` | BigDecimal | 费用金额（单位：元） |
| `paymentOrderId` | Long | 支付订单ID（如果需要付费且有支付订单） |
| `outTradeNo` | String | 商户订单号（如果需要付费且有支付订单） |
| `qrcode` | String | 支付二维码URL（如果需要付费且有支付订单） |
| `msgId` | String | 二维码消息ID（如果需要付费且有支付订单） |
| `paymentStatus` | Integer | 支付状态：0=未支付，1=已支付，2=已退款 |

## 三、前端调用逻辑

### 3.1 创建报名流程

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
  if (response.data.paymentOrderId && response.data.qrcode) {
    // 4. 显示支付二维码
    showPaymentQRCode({
      qrcode: response.data.qrcode,
      outTradeNo: response.data.outTradeNo,
      amount: response.data.feeAmount,
      orderId: response.data.paymentOrderId
    });
    
    // 5. 开始轮询支付状态
    startPollingPaymentStatus(response.data.paymentOrderId);
  } else {
    // 支付订单创建失败，提示用户
    showError("创建支付订单失败，请稍后重试");
  }
} else {
  // 免费报名，直接显示成功
  showSuccess("报名成功！");
}
```

### 3.2 支付状态轮询

```typescript
// 轮询支付状态
function startPollingPaymentStatus(paymentOrderId: number) {
  const intervalId = setInterval(async () => {
    try {
      // 查询报名记录详情（包含支付状态）
      const recordResponse = await getRegistrationRecord(registrationRecordId);
      
      if (recordResponse.data.paymentStatus === 1) {
        // 支付成功
        clearInterval(intervalId);
        showSuccess("支付成功！");
        // 刷新页面或更新状态
        refreshPage();
      } else if (recordResponse.data.paymentStatus === null) {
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

### 3.3 查询报名记录详情

- **接口路径**: `GET /v1/registration-record/{id}`
- **响应**: 包含支付信息的报名记录详情

```typescript
// 查询报名记录详情
const record = await getRegistrationRecord(registrationRecordId);

// 检查支付状态
if (record.data.paymentStatus === 1) {
  // 已支付：更新页面状态 / 刷新数据等
} else if (record.data.paymentStatus === 0) {
  // 未支付：可重新显示支付二维码
  // 可以重新显示支付二维码
  if (record.data.qrcode) {
    showPaymentQRCode({
      qrcode: record.data.qrcode,
      outTradeNo: record.data.outTradeNo
    });
  }
}
```

## 四、支付类型说明

| orderType | 支付方式 | 说明 |
|-----------|----------|------|
| 1 | ICBC工行 | 工商银行支付 |
| 2 | 微信 | 微信支付 |
| 3 | 支付宝 | 支付宝支付 |

## 五、支付回调处理

支付完成后，第三方支付网关会回调系统接口，系统会自动：
1. 更新支付订单状态为"已支付"
2. 触发支付完成事件
3. 处理报名记录关联（可选：自动通过审核）

前端无需处理支付回调，只需轮询查询支付状态即可。

## 六、注意事项

1. **收款主体ID**: 如果不提供`paymentMainId`，系统会使用该机构下的默认收款主体。如果机构没有配置收款主体，会返回错误。

2. **支付类型**: 如果不提供`orderType`，默认使用ICBC支付（orderType=1）。

3. **支付二维码**: 支付二维码在支付订单创建成功后返回，存储在`qrcode`字段中。

4. **支付状态**: 支付状态通过`paymentStatus`字段查询：
   - `0`: 未支付
   - `1`: 已支付
   - `2`: 已退款
   - `null`: 无支付订单（免费报名或支付订单创建失败）

5. **轮询频率**: 建议每3-5秒查询一次支付状态，避免过于频繁的请求。

6. **超时处理**: 建议设置轮询超时时间（如30秒），超时后停止轮询，提示用户手动刷新页面查看支付状态。

## 七、错误处理

### 7.1 支付订单创建失败

如果支付订单创建失败，响应中`paymentOrderId`、`qrcode`等字段为`null`，但报名记录已创建成功。前端可以：
- 提示用户报名成功，但支付订单创建失败
- 提供重新创建支付订单的功能（需要后端支持）

### 7.2 收款主体不存在

如果机构没有配置收款主体，会返回错误：
```json
{
  "code": 500,
  "message": "创建报名记录失败: 未找到收款主体，请联系管理员配置"
}
```

前端应提示用户联系管理员配置收款主体。

## 八、完整示例代码

```typescript
// 报名支付完整示例
async function handleRegistrationWithPayment() {
  try {
    // 1. 创建报名记录
    const response = await createRegistrationRecord({
      configId: 123,
      configType: "course",
      name: "张三",
      phone: "13800138000",
      orderType: 1,
      paymentMainId: 456
    });
    
    if (response.code !== 200) {
      showError(response.message);
      return;
    }
    
    const record = response.data;
    
    // 2. 检查是否需要付费
    if (record.isPaid === 1 && record.feeAmount > 0) {
      // 需要付费
      if (record.paymentOrderId && record.qrcode) {
        // 显示支付二维码
        showPaymentModal({
          qrcode: record.qrcode,
          amount: record.feeAmount,
          outTradeNo: record.outTradeNo
        });
        
        // 开始轮询支付状态
        pollPaymentStatus(record.id, record.paymentOrderId);
      } else {
        showError("创建支付订单失败，请稍后重试");
      }
    } else {
      // 免费报名
      showSuccess("报名成功！");
    }
  } catch (error) {
    // 报名失败：可提示用户稍后重试/记录埋点等（避免在示例里直接 console 打印）
    showError("报名失败，请稍后重试");
  }
}

// 轮询支付状态
function pollPaymentStatus(recordId: number, orderId: number) {
  let pollCount = 0;
  const maxPollCount = 10; // 最多轮询10次（30秒）
  
  const intervalId = setInterval(async () => {
    pollCount++;
    
    try {
      const response = await getRegistrationRecord(recordId);
      
      if (response.data.paymentStatus === 1) {
        // 支付成功
        clearInterval(intervalId);
        closePaymentModal();
        showSuccess("支付成功！报名已提交");
        // 刷新页面或跳转
        window.location.reload();
      } else if (pollCount >= maxPollCount) {
        // 超时
        clearInterval(intervalId);
        showWarning("支付状态查询超时，请手动刷新页面查看支付状态");
      }
    } catch (error) {
      // 查询失败：可提示用户稍后重试/记录埋点等（避免在示例里直接 console 打印）
      if (pollCount >= maxPollCount) {
        clearInterval(intervalId);
      }
    }
  }, 3000);
}
```


