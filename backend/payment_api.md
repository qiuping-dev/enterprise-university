# 支付系统开发文档

> 本文档整合了支付系统的所有开发文档，包括接口清单、实现总结、文件清单、ICBC API支持说明等。

## ⚠️ 重要提示

**所有接口都需要加上 `/api` 前缀！**

由于 `application.yml` 中配置了 `context-path: /api`，所以实际的接口路径是：
- **基础URL**: `http://localhost:8081/api`
- **完整路径**: `http://localhost:8081/api/v1/admin/currency-rates/list`

文档中列出的接口路径（如 `/v1/admin/currency-rates/list`）是相对路径，实际访问时需要加上 `/api` 前缀。

---

## 目录

1. [API接口清单](#一api接口清单)
   - [客户端接口](#客户端接口)
   - [管理后台接口](#管理后台接口)
2. [实现总结](#二实现总结)
3. [文件清单](#三文件清单)
4. [ICBC API支持说明](#四icbc-api支持说明)
5. [开发就绪评估](#五开发就绪评估)
6. [分页功能说明](#六分页功能说明)
7. [注意事项](#七注意事项)

---

## 一、API接口清单

### 客户端接口

#### 1. 创建业务流程 （已测试）
- **接口路径**: `POST /api/v1/business-process/create`(已测试)
- **完整URL**: `http://localhost:8081/api/v1/business-process/create`
- **功能说明**: 用户创建新的业务流程，系统会根据项目代码创建对应的业务流程记录
- **请求参数**:
  ```json
  {
    "projectCode": "profile_register",  // 必填：项目代码
    "attach": "{}"                       // 可选：附加信息（JSON格式）
  }
  ```
- **请求头**:
  - `Authorization: Bearer {token}`: 用户token（必填）
- **Controller**: `BusinessProcessController.createBusinessProcess()`
- **校验规则**:
  1. **项目配置验证**：检查项目代码对应的配置是否存在且已启用（status=1）
  2. **项目配置有效性校验**：验证配置中的货币ID、收款主体ID、价格等字段是否有效
  3. **is_once 校验**：如果配置的 `is_once=1`（只能进行一次），检查用户是否已经完成过该业务流程（status=1），如果已完成则不允许再次创建
  4. **is_can_many 校验**：如果配置的 `is_can_many=0`（不允许同步多个进行），检查用户是否已有未完成的业务流程（status=0），如果存在则不允许创建新的业务流程
- **校验顺序**：先检查项目配置，再检查 `is_once`，最后检查 `is_can_many`，确保校验逻辑清晰且高效

#### 2. 查询业务流程列表（已测试）
- **接口路径**: `GET /api/v1/business-process/list`(已测试)
- **完整URL**: `http://localhost:8081/api/v1/business-process/list`
- **功能说明**: 查询用户的业务流程列表或单个业务流程
- **请求参数**:
  - `projectCode`（可选）: 项目代码，如果提供则查询指定项目的业务流程
- **请求头**:
  - `Authorization: Bearer {token}`: 用户token（必填）
- **Controller**: `BusinessProcessController.getBusinessProcessList()`

#### 3. 检查业务流程状态（已测试）
- **接口路径**: `POST /api/v1/business-process/check-status`
- **完整URL**: `http://localhost:8081/api/v1/business-process/check-status`
- **功能说明**: 检查业务流程是否完成，包括支付状态检查
- **请求参数**:
  ```json
  {
    "processOrderNo": "20250101000001"  // 必填：流程单号
  }
  ```
- **请求头**:
  - `Authorization: Bearer {token}`: 用户token（必填）
- **Controller**: `BusinessProcessController.checkBusinessProcessStatus()`

#### 4. 生成支付二维码
- **接口路径**: `POST /api/v1/payment/generate-qrcode`(已测试)
- **完整URL**: `http://localhost:8081/api/v1/payment/generate-qrcode`
- **功能说明**: 根据业务流程生成支付二维码，支持ICBC、微信、支付宝等支付方式
- **请求参数**:
  ```json
  {
    "serviceCode": "profile_register",  // 必填：项目代码
    "orderType": 1                       // 可选：订单类型，1=ICBC，2=微信，3=支付宝，默认1
  }
  ```
- **请求头**:
  - `Authorization: Bearer {token}`: 用户token（必填）
- **Controller**: `PaymentController.generatePayQRCode()`
- **说明**: 
  - 如果已存在未支付订单，直接返回已有订单的二维码信息
  - 目前只实现了ICBC支付（orderType=1）
  - 此接口依赖业务流程和业务配置（ServiceFeeConfig）

#### 4.1 独立调起支付（不依赖业务配置）
- **接口路径**: `POST /api/v1/payment/create`
- **完整URL**: `http://localhost:8081/api/v1/payment/create`
- **功能说明**: 独立调起支付，直接指定支付金额和收款主体，不依赖业务流程和业务配置。适用于简单支付场景，如课程报名、商品购买、临时支付等
- **请求参数**:
  ```json
  {
    "amount": 100.00,                    // 必填：支付金额（元），必须大于0
    "orderType": 1,                      // 可选：订单类型，1=ICBC，2=微信，3=支付宝，默认1
    "paymentMainId": 1,                  // 必填：收款主体ID
    "remark": "课程报名费用",             // 可选：订单备注
    "attach": "{\"courseId\":123}",      // 可选：附加信息（JSON格式）
    "processId": 123,                    // 可选：业务流程ID
    "notifyUrl": "https://example.com/notify" // 可选：回调通知地址，不提供则自动构建
  }
  ```
- **请求头**:
  - `Authorization: Bearer {token}`: 用户token（必填）
- **Controller**: `PaymentController.createPayment()`
- **参数说明**:
  - **收款主体参数**：必须提供 `paymentMainId`（出于安全考虑，不允许前端直接传递 `merchantId` 和 `appId`）
  - **回调地址**：如果不提供 `notifyUrl`，系统会根据支付类型自动构建回调地址
    - ICBC：`/v1/payment/notify/icbc`
    - 微信：`/v1/payment/notify/wechat`
    - 支付宝：`/v1/payment/notify/alipay`
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "orderId": 12345,
      "outTradeNo": "202501241234567890",
      "qrcode": "https://qr.example.com/xxx",
      "msgId": "msg_123456"
    }
  }
  ```
- **使用场景**:
  - 课程报名付费
  - 商品购买
  - 临时支付
  - 其他不需要业务配置的简单支付场景
- **特点**:
  - ✅ 独立使用：不依赖业务配置（ServiceFeeConfig）
  - ✅ 安全收款：统一使用收款主体ID，不允许前端直接传递敏感信息（merchantId、appId）
  - ✅ 多支付方式：支持 ICBC、微信、支付宝
  - ✅ 自动回调：不提供回调地址时自动构建
  - ✅ 参数验证：完整的参数校验和错误提示
- **安全说明**:
  - 出于安全考虑，接口不允许前端直接传递 `merchantId` 和 `appId` 参数
  - 统一使用 `paymentMainId` 参数，系统会根据收款主体ID从数据库中查询对应的商户ID和应用ID
  - 这样可以避免敏感信息在前端暴露，提高系统安全性

#### 5. 统一支付回调接口
- **接口路径**: `POST /api/v1/payment/notify`
- **完整URL**: `http://localhost:8081/api/v1/payment/notify`
- **功能说明**: 统一处理所有第三方支付网关的回调通知，根据订单的order_type字段自动分流到对应的支付方式处理（ICBC、微信、支付宝等）
- **请求方式**: 由第三方支付网关调用
- **请求格式**: 
  - ICBC：URL编码的查询字符串（包含biz_content字段）
  - 微信/支付宝：JSON格式（具体格式根据各支付方式而定）
- **响应**: 
  - 成功返回: `"success"`
  - 失败返回: `"fail"`
- **Controller**: `PaymentController.handlePaymentNotify()`
- **处理流程**:
  1. 读取并解析请求体（支持JSON和URL编码查询字符串）
  2. 从回调数据中提取商户订单号（out_trade_no）
  3. 根据商户订单号查询订单，获取order_type
  4. 根据order_type获取对应的支付网关服务（PaymentGatewayFactory）
  5. 使用支付网关服务解析回调数据（parseCallbackData）
  6. 验证签名（verifyCallbackSignature）
  7. 更新订单状态为"已支付"
  8. 触发支付完成事件
  9. 返回成功响应
- **说明**:
  - 支持多种支付方式的统一回调处理
  - 自动根据订单类型分流到对应的支付网关
  - 订单不存在时返回"success"避免重复回调

#### 6. 查询支付流水列表
- **接口路径**: `GET /api/v1/payment-transaction/list`
- **完整URL**: `http://localhost:8081/api/v1/payment-transaction/list`
- **功能说明**: 查询用户的支付交易流水列表
- **请求参数**:
  - `type`（可选）: 类型筛选，1=支出，2=收入，3=豁免
  - `startTime`（可选）: 开始时间，格式：YYYY-MM-DD HH:mm:ss
  - `endTime`（可选）: 结束时间，格式：YYYY-MM-DD HH:mm:ss
  - `pageSize`（可选）: 每页数量，默认10
- **请求头**:
  - `Authorization: Bearer {token}`: 用户token（必填）
- **类型说明**:
  - `type=1`（支出）: 查询类型为1（业务收入）和5（津贴支出）的记录
  - `type=2`（收入）: 查询类型为2（业务支出）和4（津贴收入）的记录
  - `type=3`（豁免）: 查询类型为3（豁免）的记录
- **Controller**: `PaymentTransactionController.getPaymentTransactionList()`

---

### 管理后台接口

#### 7. 支付流水列表查询（支持分页）
- **接口路径**: `GET /api/v1/admin/payment-transaction/list`
- **完整URL**: `http://localhost:8081/api/v1/admin/payment-transaction/list`
- **功能说明**: 管理后台查询所有用户的支付交易流水（支持分页和多条件搜索）
- **请求参数**:
  - `type`（可选）: 类型筛选，1=收入（业务收入+津贴支出），2=支出（业务支出+津贴收入），3=豁免
  - `userId`（可选）: 用户ID精确查询
  - `paymentNumber`（可选）: 支付单号模糊搜索
  - `startTime`（可选）: 开始时间，格式：YYYY-MM-DD HH:mm:ss（用于时间范围查询）
  - `endTime`（可选）: 结束时间，格式：YYYY-MM-DD HH:mm:ss（用于时间范围查询）
  - `page`（可选）: 页码，从1开始，默认1
  - `pageSize`（可选）: 每页数量，默认10
  - `enablePagination`（可选）: 是否启用分页，默认true
    - `true`: 返回分页结构 `PageResponse<PaymentTransaction>`
    - `false`: 返回列表结构 `List<PaymentTransaction>`（不分页，返回所有匹配记录）
- **请求头**:
  - `Authorization: Bearer {token}`: 管理员token（必填）
- **响应格式（分页模式）**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "total": 100,
      "page": 1,
      "pageSize": 10,
      "list": [...]
    }
  }
  ```
- **响应格式（非分页模式）**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": [...]
  }
  ```
- **Controller**: `AdminPaymentTransactionController.getPaymentTransactionList()`

#### 8. 支付流水统计
- **接口路径**: `GET /api/v1/admin/payment-transaction/statistics`
- **完整URL**: `http://localhost:8081/api/v1/admin/payment-transaction/statistics`
- **功能说明**: 统计支付流水的汇总数据
- **请求头**:
  - `Authorization: Bearer {token}`: 管理员token（必填）
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "total_income": 10000.00,
      "total_expense": 5000.00,
      "total_flow": 15000.00,
      "yesterday_income": 500.00,
      "yesterday_expense": 200.00,
      "month_start": "2025-01-01 00:00:00",
      "month_end": "2025-01-31 23:59:59"
    }
  }
  ```
- **Controller**: `AdminPaymentTransactionController.getPaymentTransactionStatistics()`

#### 9. 支付订单列表查询（支持分页）
- **接口路径**: `GET /api/v1/admin/payment-order/list`
- **完整URL**: `http://localhost:8081/api/v1/admin/payment-order/list`
- **功能说明**: 查询所有支付订单列表（支持分页和多条件搜索）
- **请求参数**:
  - `orderType`（可选）: 订单类型，1=ICBC，2=微信，3=支付宝
  - `payStatus`（可选）: 支付状态，0=未支付，1=已支付，2=已退款
  - `userId`（可选）: 用户ID精确查询
  - `outTradeNo`（可选）: 商户订单号模糊搜索
  - `thirdPartyOrderId`（可选）: 第三方订单号模糊搜索
  - `merchantId`（可选）: 商户ID模糊搜索
  - `appId`（可选）: 应用ID模糊搜索
  - `page`（可选）: 页码，从1开始，默认1
  - `pageSize`（可选）: 每页数量，默认10
  - `enablePagination`（可选）: 是否启用分页，默认true
    - `true`: 返回分页结构 `PageResponse<PaymentOrder>`
    - `false`: 返回列表结构 `List<PaymentOrder>`（不分页，返回所有匹配记录）
- **请求头**:
  - `Authorization: Bearer {token}`: 管理员token（必填）
- **响应格式（分页模式）**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "total": 100,
      "page": 1,
      "pageSize": 10,
      "list": [...]
    }
  }
  ```
- **Controller**: `AdminPaymentOrderController.getPaymentOrderList()`

#### 10. 退款申请列表查询（支持分页）
- **接口路径**: `GET /api/v1/admin/order-refund/list`
- **完整URL**: `http://localhost:8081/api/v1/admin/order-refund/list`
- **功能说明**: 查询退款申请列表（支持分页和多条件搜索）
- **请求参数**:
  - `status`（可选）: 申请状态，0=取消，1=申请中，2=通过，3=拒绝
  - `refundStatus`（可选）: 退款状态，0=未退款，1=成功，2=失败
  - `userId`（可选）: 用户ID精确查询
  - `refundNo`（可选）: 退款单号模糊搜索
  - `remark`（可选）: 申请备注模糊搜索
  - `page`（可选）: 页码，从1开始，默认1
  - `pageSize`（可选）: 每页数量，默认10
  - `enablePagination`（可选）: 是否启用分页，默认true
    - `true`: 返回分页结构 `PageResponse<OrderRefund>`
    - `false`: 返回列表结构 `List<OrderRefund>`（不分页，返回所有匹配记录）
- **请求头**:
  - `Authorization: Bearer {token}`: 管理员token（必填）
- **响应格式（分页模式）**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "total": 100,
      "page": 1,
      "pageSize": 10,
      "list": [...]
    }
  }
  ```
- **Controller**: `AdminOrderRefundController.getOrderRefundList()`

#### 11. 退款审核
- **接口路径**: `POST /api/v1/admin/order-refund/review`
- **完整URL**: `http://localhost:8081/api/v1/admin/order-refund/review`
- **功能说明**: 审核退款申请，审核通过后执行退款操作
- **请求参数**:
  ```json
  {
    "id": 1,                    // 必填：退款订单ID
    "status": 2,                // 必填：审核状态，2=通过，3=拒绝
    "reviewComments": "审核通过" // 必填：审核意见
  }
  ```
- **请求头**:
  - `Authorization: Bearer {token}`: 管理员token（必填）
  - `X-Admin-User-Id`: 管理员ID（必填）
- **Controller**: `AdminOrderRefundController.reviewOrderRefund()`
- **说明**: 
  - 审核通过后会自动调用ICBC退款接口
  - 退款成功后更新订单状态为"已退款"
  - 记录退款日志

#### 12. 收款主体列表查询（支持分页）(已测试)
- **接口路径**: `GET /api/v1/admin/payment-main/list`
- **完整URL**: `http://localhost:8081/api/v1/admin/payment-main/list`
- **功能说明**: 查询收款主体列表（支持分页和多条件搜索）
- **请求参数**:
  - `enterpriseId`（可选）: 机构ID搜索
    - **当token中的enterpriseId = 0（总平台）时**：可传此参数查询指定机构，不传则查询所有机构
    - **当token中的enterpriseId != 0（普通机构）时**：此参数无效，强制查询本机构
  - `code`（可选）: 代码模糊搜索
  - `name`（可选）: 名称关键词模糊搜索
  - `icbcAppId`（可选）: ICBC应用ID模糊搜索
  - `icbcMerId`（可选）: ICBC商户ID模糊搜索
  - `status`（可选）: 状态搜索，0=禁用，1=启用
  - `remark`（可选）: 备注模糊搜索
  - `page`（可选）: 页码，从1开始，默认1
  - `pageSize`（可选）: 每页数量，默认10
  - `enablePagination`（可选）: 是否启用分页，默认true
    - `true`: 返回分页结构 `PageResponse<PaymentMain>`
    - `false`: 返回列表结构 `List<PaymentMain>`（不分页，返回所有匹配记录）
- **请求头**:
  - `Authorization: Bearer {token}`: 管理员token（必填）
- **请求示例**:
  ```
  # 总平台查询所有机构（分页模式）
  GET /api/v1/admin/payment-main/list?code=MAIN&name=测试&status=1&page=1&pageSize=10
  
  # 总平台查询指定机构（非分页模式）
  GET /api/v1/admin/payment-main/list?enterpriseId=1&code=MAIN&status=1&enablePagination=false
  
  # 普通机构查询（enterpriseId参数会被忽略）
  GET /api/v1/admin/payment-main/list?code=MAIN&status=1&page=1&pageSize=20
  ```
- **响应格式（分页模式）**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "total": 100,
      "page": 1,
      "pageSize": 10,
      "list": [
        {
          "id": 1,
          "enterpriseId": 0,
          "code": "MAIN001",
          "name": "收款主体名称",
          "icbcAppId": "11000000000000050221",
          "icbcMerId": "201314010906",
          "publicKey": "-----BEGIN PUBLIC KEY-----\n...",
          "status": 1,
          "remark": "备注信息",
          "createdAt": "2025-01-01T00:00:00",
          "updatedAt": "2025-01-01T00:00:00"
        }
      ]
    }
  }
  ```
- **Controller**: `AdminPaymentMainController.getPaymentMainList()`
- **权限说明**:
  - token中的`enterpriseId = 0`（总平台）：可查询所有机构的收款主体，也可通过`enterpriseId`参数指定机构查询
  - token中的`enterpriseId != 0`（普通机构）：只能查询本机构的收款主体，`enterpriseId`参数无效
- **安全说明**:
  - 列表和详情接口返回 `PaymentMainResponse` 对象，包含 `publicKey`，但不包含 `privateKey`（安全考虑）
  - 私钥仅在保存和更新接口中接收，不会在响应中暴露

#### 12.1 获取收款主体详情（已测试）
- **接口路径**: `GET /api/v1/admin/payment-main/{id}`
- **完整URL**: `http://localhost:8081/api/v1/admin/payment-main/{id}`
- **功能说明**: 根据ID获取收款主体详情
- **请求参数**:
  - `id`（路径参数）: 收款主体ID
- **请求头**:
  - `Authorization: Bearer {token}`: 管理员token（必填）
- **Controller**: `AdminPaymentMainController.getPaymentMain()`
- **权限说明**:
  - token中的`enterpriseId = 0`（总平台）：可访问所有机构的收款主体
  - token中的`enterpriseId != 0`（普通机构）：只能访问本机构的收款主体
- **响应说明**:
  - 返回 `PaymentMainResponse` 对象，包含 `publicKey`，但不包含 `privateKey`（安全考虑）

#### 12.2 创建或更新收款主体 （已测试）
- **接口路径**: `POST /api/v1/admin/payment-main/save`
- **完整URL**: `http://localhost:8081/api/v1/admin/payment-main/save`
- **功能说明**: 创建或更新收款主体（带id为更新，不带id为新增）
- **请求参数**:
  ```json
  {
    "id": 1,                              // 可选：收款主体ID（更新时必填）
    "code": "MAIN001",                    // 必填：主体代码
    "name": "收款主体名称",                // 必填：主体名称
    "icbcAppId": "11000000000000050221",  // 必填：ICBC应用ID
    "icbcMerId": "201314010906",          // 必填：ICBC商户ID
    "publicKey": "-----BEGIN PUBLIC KEY-----\n...",  // 必填：公钥（TEXT类型）
    "privateKey": "-----BEGIN PRIVATE KEY-----\n...", // 必填：私钥（TEXT类型）
    "status": 1,                          // 可选：状态（1=启用，0=禁用），默认1
    "remark": "备注信息"                   // 可选：备注说明
  }
  ```
- **请求头**:
  - `Authorization: Bearer {token}`: 管理员token（必填）
- **Controller**: `AdminPaymentMainController.savePaymentMain()`
- **功能说明**:
  - 新增：不传 `id`，系统自动创建
  - 修改：传 `id`，系统更新对应记录
  - 自动验证主体代码在同一机构下的唯一性
  - 自动设置 `enterpriseId`（从 token 获取）
  - 自动设置时间戳（`created_at` 和 `updated_at`）
- **安全说明**:
  - 私钥存储在数据库中，不会在API响应中返回
  - 列表和详情接口只返回 `publicKey`，不返回 `privateKey`
  - 响应格式为 `PaymentMainResponse`，已过滤敏感信息

#### 13. 服务业务收费配置列表查询（支持分页）（已测试）
- **接口路径**: `GET /api/v1/admin/service-fee-config/list`
- **完整URL**: `http://localhost:8081/api/v1/admin/service-fee-config/list`
- **功能说明**: 查询服务业务收费配置列表（支持分页和多条件搜索）
- **请求参数**:
  - `projectCode`（可选）: 项目代码模糊搜索
  - `title`（可选）: 标题模糊搜索
  - `status`（可选）: 状态，0=关闭，1=开放
  - `page`（可选）: 页码，从1开始，默认1
  - `pageSize`（可选）: 每页数量，默认10
  - `enablePagination`（可选）: 是否启用分页，默认true
    - `true`: 返回分页结构 `PageResponse<ServiceFeeConfig>`
    - `false`: 返回列表结构 `List<ServiceFeeConfig>`（不分页，返回所有匹配记录）
- **请求头**:
  - `Authorization: Bearer {token}`: 管理员token（必填）
- **响应格式（分页模式）**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "total": 100,
      "page": 1,
      "pageSize": 10,
      "list": [...]
    }
  }
  ```
- **Controller**: `AdminServiceFeeConfigController.getServiceFeeConfigList()`

#### 13.1 获取服务业务收费配置详情 （已测试）
- **接口路径**: `GET /api/v1/admin/service-fee-config/{id}`
- **完整URL**: `http://localhost:8081/api/v1/admin/service-fee-config/{id}`
- **功能说明**: 根据ID获取服务业务收费配置详情
- **请求参数**:
  - `id`（路径参数）: 服务业务收费配置ID
- **请求头**:
  - `Authorization: Bearer {token}`: 管理员token（必填）
- **Controller**: `AdminServiceFeeConfigController.getServiceFeeConfig()`
- **权限说明**:
  - token中的`enterpriseId = 0`（总平台）：可访问所有机构的配置
  - token中的`enterpriseId != 0`（普通机构）：只能访问本机构的配置

#### 13.2 创建或更新服务业务收费配置 （已测试）
- **接口路径**: `POST /api/v1/admin/service-fee-config/save`
- **完整URL**: `http://localhost:8081/api/v1/admin/service-fee-config/save`
- **功能说明**: 创建或更新服务业务收费配置（带id为更新，不带id为新增）
- **请求参数**:
  ```json
  {
    "id": 1,                              // 可选：配置ID（更新时必填）
    "code": "profile_register",          // 可选：项目代码（新增时不传则自动生成，格式：SVC+YYYYMMDD+6位随机数；更新时不可修改）
    "title": "注册业务",                  // 必填：标题
    "price": 100.00,                     // 必填：价格（单位：元）
    "currencyId": 1,                     // 可选：币种ID，默认0
    "setCurrencyId": 1,                  // 可选：设置币种ID（支付币种），默认0
    "paymentMainId": 1,                  // 必填：收款主体ID
    "mergeProjectId": "1,2,3",           // 可选：捆绑项目ID（多个用逗号分隔），默认空字符串
    "status": 1,                          // 可选：状态（0=关闭，1=开放），默认1
    "isExempt": 2,                        // 可选：是否豁免（1=豁免，2=不豁免），默认2
    "isShow": 1,                          // 可选：是否显示（1=显示，2=不显示），默认1
    "isOnce": 0,                          // 可选：是否只能进行一次（0=否，1=是），默认0
    "isCanMany": 0,                       // 可选：是否允许同步多个进行（0=否，1=是），默认0
    "sort": 0,                            // 可选：排序，默认0
    "remark": "备注信息"                   // 可选：备注说明
  }
  ```
- **请求头**:
  - `Authorization: Bearer {token}`: 管理员token（必填）
- **Controller**: `AdminServiceFeeConfigController.saveServiceFeeConfig()`
- **功能说明**:
  - 新增：不传 `id`，系统自动创建
    - `code` 字段：如果传入则使用传入的值，如果不传则自动生成唯一代码（格式：SVC+YYYYMMDD+6位随机数）
    - 自动验证项目代码在同一机构下的唯一性
  - 修改：传 `id`，系统更新对应记录
    - `code` 字段：创建后不可修改，即使传入也会被忽略，保持原有值
  - 自动设置 `enterpriseId`（从 token 获取）
  - 自动设置时间戳（`created_at` 和 `updated_at`）
  - 支持恢复已删除的记录（更新时如果记录被软删除，会自动恢复）
- **字段说明**:
  - `isOnce`：是否只能进行一次
    - `0`：否，允许多次进行
    - `1`：是，只能进行一次，执行过不需要进行了
    - 当 `isOnce=1` 时，创建业务流程接口会检查用户是否已经完成过该业务流程，如果已完成则不允许再次创建
  - `isCanMany`：是否允许同步多个进行
    - `0`：否，不允许同步多个进行
    - `1`：是，允许同步多个进行
    - 当 `isCanMany=0` 时，创建业务流程接口会检查用户是否已有未完成的业务流程，如果存在则不允许创建新的业务流程
  - `mergeProjectId`：默认值为空字符串（`""`），如果传入 `null` 会自动设置为空字符串

#### 13.3 删除服务业务收费配置（软删除）（已测试）
- **接口路径**: `DELETE /api/v1/admin/service-fee-config/{id}`
- **完整URL**: `http://localhost:8081/api/v1/admin/service-fee-config/{id}`
- **功能说明**: 删除服务业务收费配置（软删除：设置 `deleted_at` 字段）
- **请求参数**:
  - `id`（路径参数）: 服务业务收费配置ID
- **请求头**:
  - `Authorization: Bearer {token}`: 管理员token（必填）
- **Controller**: `AdminServiceFeeConfigController.deleteServiceFeeConfig()`
- **功能说明**:
  - 软删除：设置 `deleted_at` 字段为当前时间
  - 删除后的记录不会在列表查询中显示（已过滤）
  - 可以通过更新接口恢复已删除的记录
- **权限说明**:
  - token中的`enterpriseId = 0`（总平台）：可删除所有机构的配置
  - token中的`enterpriseId != 0`（普通机构）：只能删除本机构的配置

#### 14. 货币汇率列表查询（支持分页，已测试）
- **接口路径**: `GET /api/v1/admin/currency-rates/list`
- **完整URL**: `http://localhost:8081/api/v1/admin/currency-rates/list`
- **功能说明**: 查询货币汇率列表（支持分页和多条件搜索）
- **请求参数**:
  - `currency`（可选）: 币种名称模糊搜索
  - `currencyCode`（可选）: 币种代码模糊搜索
  - `status`（可选）: 状态筛选，1=启用，0=禁用
  - `page`（可选）: 页码，从1开始，默认1
  - `pageSize`（可选）: 每页数量，默认10
  - `enablePagination`（可选）: 是否启用分页，默认true
    - `true`: 返回分页结构 `PageResponse<CurrencyRates>`
    - `false`: 返回列表结构 `List<CurrencyRates>`（不分页，返回所有匹配记录）
- **请求头**:
  - `Authorization: Bearer {token}`: 管理员token（必填）
- **响应格式（分页模式）**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "total": 100,
      "page": 1,
      "pageSize": 10,
      "list": [...]
    }
  }
  ```
- **Controller**: `AdminCurrencyRatesController.getCurrencyRatesList()`

#### 15. 获取货币汇率详情 （已测试）
- **接口路径**: `GET /api/v1/admin/currency-rates/{id}`
- **完整URL**: `http://localhost:8081/api/v1/admin/currency-rates/{id}`
- **功能说明**: 获取货币汇率详情
- **请求参数**:
  - `id`（路径参数）: 货币汇率ID
- **请求头**:
  - `Authorization: Bearer {token}`: 管理员token（必填）
- **Controller**: `AdminCurrencyRatesController.getCurrencyRate()`

#### 16. 创建或更新货币汇率 （已测试）
- **接口路径**: `POST /api/v1/admin/currency-rates/save`
- **完整URL**: `http://localhost:8081/api/v1/admin/currency-rates/save`
- **功能说明**: 创建或更新货币汇率（带id为更新，不带id为新增）
- **请求参数**:
  ```json
  {
    "id": 1,                    // 可选：货币汇率ID（更新时必填）
    "currency": "人民币",        // 必填：币种名称
    "currencyCode": "CNY",     // 必填：币种代码
    "rate": 1.000000,           // 必填：汇率
    "status": 1                 // 可选：状态，1=启用，0=禁用，默认1
  }
  ```
- **请求头**:
  - `Authorization: Bearer {token}`: 管理员token（必填）
- **Controller**: `AdminCurrencyRatesController.saveCurrencyRate()`

#### 17. 删除货币汇率（已测试）
- **接口路径**: `DELETE /api/v1/admin/currency-rates/{id}`
- **完整URL**: `http://localhost:8081/api/v1/admin/currency-rates/{id}`
- **功能说明**: 删除货币汇率（软删除：设置为禁用状态）
- **请求参数**:
  - `id`（路径参数）: 货币汇率ID
- **请求头**:
  - `Authorization: Bearer {token}`: 管理员token（必填）
- **Controller**: `AdminCurrencyRatesController.deleteCurrencyRate()`

---

### 接口汇总表

| 序号 | 接口路径（相对路径） | 完整URL | 方法 | 功能说明 | Controller方法 | 类型 |
|-----|---------|---------|------|---------|---------------|------|
| 1 | `/v1/business-process/create` | `http://localhost:8081/api/v1/business-process/create` | POST | 创建业务流程 | `BusinessProcessController.createBusinessProcess()` | 客户端 |
| 2 | `/v1/business-process/list` | `http://localhost:8081/api/v1/business-process/list` | GET | 查询业务流程列表 | `BusinessProcessController.getBusinessProcessList()` | 客户端 |
| 3 | `/v1/business-process/check-status` | `http://localhost:8081/api/v1/business-process/check-status` | POST | 检查业务流程状态 | `BusinessProcessController.checkBusinessProcessStatus()` | 客户端 |
| 4 | `/v1/payment/generate-qrcode` | `http://localhost:8081/api/v1/payment/generate-qrcode` | POST | 生成支付二维码（依赖业务配置） | `PaymentController.generatePayQRCode()` | 客户端 |
| 4.1 | `/v1/payment/create` | `http://localhost:8081/api/v1/payment/create` | POST | 独立调起支付（不依赖业务配置） | `PaymentController.createPayment()` | 客户端 |
| 5 | `/v1/payment/notify` | `http://localhost:8081/api/v1/payment/notify` | POST | 统一支付回调（根据order_type自动分流） | `PaymentController.handlePaymentNotify()` | 客户端 |
| 6 | `/v1/payment-transaction/list` | `http://localhost:8081/api/v1/payment-transaction/list` | GET | 查询支付流水列表 | `PaymentTransactionController.getPaymentTransactionList()` | 客户端 |
| 7 | `/v1/admin/payment-transaction/list` | `http://localhost:8081/api/v1/admin/payment-transaction/list` | GET | 支付流水列表查询 | `AdminPaymentTransactionController.getPaymentTransactionList()` | 管理后台 |
| 8 | `/v1/admin/payment-transaction/statistics` | `http://localhost:8081/api/v1/admin/payment-transaction/statistics` | GET | 支付流水统计 | `AdminPaymentTransactionController.getPaymentTransactionStatistics()` | 管理后台 |
| 9 | `/v1/admin/payment-order/list` | `http://localhost:8081/api/v1/admin/payment-order/list` | GET | 支付订单列表查询 | `AdminPaymentOrderController.getPaymentOrderList()` | 管理后台 |
| 10 | `/v1/admin/order-refund/list` | `http://localhost:8081/api/v1/admin/order-refund/list` | GET | 退款申请列表查询 | `AdminOrderRefundController.getOrderRefundList()` | 管理后台 |
| 11 | `/v1/admin/order-refund/review` | `http://localhost:8081/api/v1/admin/order-refund/review` | POST | 退款审核 | `AdminOrderRefundController.reviewOrderRefund()` | 管理后台 |
| 12 | `/v1/admin/payment-main/list` | `http://localhost:8081/api/v1/admin/payment-main/list` | GET | 收款主体列表查询 | `AdminPaymentMainController.getPaymentMainList()` | 管理后台 |
| 12.1 | `/v1/admin/payment-main/{id}` | `http://localhost:8081/api/v1/admin/payment-main/{id}` | GET | 获取收款主体详情 | `AdminPaymentMainController.getPaymentMain()` | 管理后台 |
| 12.2 | `/v1/admin/payment-main/save` | `http://localhost:8081/api/v1/admin/payment-main/save` | POST | 创建或更新收款主体 | `AdminPaymentMainController.savePaymentMain()` | 管理后台 |
| 13 | `/v1/admin/service-fee-config/list` | `http://localhost:8081/api/v1/admin/service-fee-config/list` | GET | 服务业务收费配置列表查询 | `AdminServiceFeeConfigController.getServiceFeeConfigList()` | 管理后台 |
| 13.1 | `/v1/admin/service-fee-config/{id}` | `http://localhost:8081/api/v1/admin/service-fee-config/{id}` | GET | 获取服务业务收费配置详情 | `AdminServiceFeeConfigController.getServiceFeeConfig()` | 管理后台 |
| 13.2 | `/v1/admin/service-fee-config/save` | `http://localhost:8081/api/v1/admin/service-fee-config/save` | POST | 创建或更新服务业务收费配置 | `AdminServiceFeeConfigController.saveServiceFeeConfig()` | 管理后台 |
| 13.3 | `/v1/admin/service-fee-config/{id}` | `http://localhost:8081/api/v1/admin/service-fee-config/{id}` | DELETE | 删除服务业务收费配置 | `AdminServiceFeeConfigController.deleteServiceFeeConfig()` | 管理后台 |
| 14 | `/v1/admin/currency-rates/list` | `http://localhost:8081/api/v1/admin/currency-rates/list` | GET | 货币汇率列表查询 | `AdminCurrencyRatesController.getCurrencyRatesList()` | 管理后台 |
| 15 | `/v1/admin/currency-rates/{id}` | `http://localhost:8081/api/v1/admin/currency-rates/{id}` | GET | 获取货币汇率详情 | `AdminCurrencyRatesController.getCurrencyRate()` | 管理后台 |
| 16 | `/v1/admin/currency-rates/save` | `http://localhost:8081/api/v1/admin/currency-rates/save` | POST | 创建或更新货币汇率 | `AdminCurrencyRatesController.saveCurrencyRate()` | 管理后台 |
| 17 | `/v1/admin/currency-rates/{id}` | `http://localhost:8081/api/v1/admin/currency-rates/{id}` | DELETE | 删除货币汇率 | `AdminCurrencyRatesController.deleteCurrencyRate()` | 管理后台 |

---

## 二、实现总结

### 已完成功能（95%）

#### 1. 数据层（100%）
- ✅ **10个Entity类**：完整映射所有数据库表
  - `PaymentMain` - 收款主体
  - `ServiceFeeConfig` - 服务业务收费配置
  - `UserBusinessProcess` - 业务流程
  - `PaymentOrder` - 支付订单（统一管理ICBC、微信、支付宝）
  - `PaymentTransaction` - 支付交易流水
  - `OrderRefund` - 退款订单
  - `PaymentCategory` - 支付分类
  - `CurrencyRates` - 币种汇率
  - `UserBusinessProcessLog` - 业务流程日志
  - `OrderRefundLog` - 退款日志

- ✅ **10个Repository接口**：包含多租户查询方法

#### 2. 服务层（核心功能100%）
- ✅ **BusinessProcessService**：业务流程管理
  - 创建业务流程
  - 查询业务流程列表
  - 检查业务流程状态
  - 完成业务流程

- ✅ **PaymentOrderService**：支付订单管理（已整合ICBC）
  - 生成支付二维码（ICBC）
  - 处理支付回调
  - 查询订单

#### 3. 事件机制（100%）
- ✅ **PaymentCompletedEvent**：支付完成事件
- ✅ **PaymentCompletedEventListener**：支付完成事件监听器
  - 创建主业务支付交易记录
  - 处理捆绑业务（自动创建捆绑业务支付交易）
  - 完成业务流程
  - 记录业务流程日志

#### 4. Controller层（100%）
- ✅ **客户端Controller（3个）**：业务流程管理、支付订单、支付流水查询
- ✅ **管理后台Controller（6个）**：支付流水管理、支付订单管理、退款管理、收款主体管理、服务业务收费配置管理、货币汇率管理

### 待完成功能（4%）

#### 1. 业务流程完成逻辑扩展
**位置**：`BusinessProcessService.finishBusinessProcess()`

**需要实现**：根据不同的`project_code`执行不同的业务逻辑
- `profile_upgrade_partner_manager` - 成为管理合伙人业务资格
- `profile_upgrade_partner` - 成为合伙人业务
- `profile_register` - 注册业务
- `register_become_manager` - 注册直接成为管理合伙人
- `security_deposit` - 补缴保证金
- `partner_kip_uncompleted_tasks` - 补缴KPI未完成任务费用
- 其他项目代码的业务逻辑

#### 2. 支付单号生成优化
**位置**：`PaymentCompletedEventListener.generatePaymentNumber()`

**当前实现**：使用时间戳后6位作为临时方案

**需要优化**：使用数据库序列或Redis实现唯一序号生成
- 方案1：创建数据库序列表，使用`SELECT ... FOR UPDATE`保证唯一性
- 方案2：使用Redis的`INCR`命令生成序号
- 格式：SKD/FKD + YYYYMMDD + 6位序号

#### 3. Token认证机制 ✅ 已完成
**位置**：`TokenUtil`工具类

**实现**：
- ✅ 统一使用Bearer token认证（`Authorization: Bearer {token}`）
- ✅ `TokenUtil`工具类统一处理token提取和用户信息获取
- ✅ 所有Controller已统一使用`TokenUtil`获取用户信息
- ✅ Token验证由`AuthInterceptor`统一处理

#### 4. 支付回调签名验证
**位置**：`PaymentController.handlePaymentNotify()` → `PaymentGatewayService.verifyCallbackSignature()`

**当前状态**：已实现统一签名验证框架，各支付网关的签名验证逻辑待完善

**实现方式**：
- 统一通过 `PaymentGatewayService.verifyCallbackSignature()` 方法验证签名
- ICBC：使用ICBC公钥验证回调签名（待实现具体逻辑）
- 微信/支付宝：根据各自签名规则验证（待实现）
- 确保数据来源可靠，防止伪造回调

#### 5. 关联查询完善
**位置**：管理后台Controller

**当前状态**：基础查询已实现，关联查询标记为TODO

**需要完善**：
- 关联查询用户表获取用户信息
- 关联查询项目分类表获取项目信息
- 支持用户姓名、用户代码的模糊查询

---

## 三、文件清单

### 新建文件统计

- **Entity类**：10个
- **Repository接口**：10个
- **Service接口**：2个
- **Service实现类**：2个
- **Controller类**：9个（客户端3个 + 管理后台6个）
  - 客户端：BusinessProcessController、PaymentController、PaymentTransactionController
  - 管理后台：AdminPaymentTransactionController、AdminPaymentOrderController、AdminOrderRefundController、AdminPaymentMainController、AdminServiceFeeConfigController、AdminCurrencyRatesController
- **事件类**：1个
- **事件监听器**：1个
- **总计**：34个新文件

### 文件路径汇总

#### Entity实体类路径
```
coder-starter/src/main/java/org/office/starter/entity/
├── PaymentMain.java
├── ServiceFeeConfig.java
├── UserBusinessProcess.java
├── PaymentOrder.java
├── PaymentTransaction.java
├── OrderRefund.java
├── PaymentCategory.java
├── CurrencyRates.java
├── UserBusinessProcessLog.java
└── OrderRefundLog.java
```

#### Repository接口路径
```
coder-starter/src/main/java/org/office/starter/repository/
├── PaymentMainRepository.java
├── ServiceFeeConfigRepository.java
├── UserBusinessProcessRepository.java
├── PaymentOrderRepository.java
├── PaymentTransactionRepository.java
├── PaymentCategoryRepository.java
├── CurrencyRatesRepository.java
├── OrderRefundRepository.java
├── UserBusinessProcessLogRepository.java
└── OrderRefundLogRepository.java
```

#### Service服务层路径
```
coder-starter/src/main/java/org/office/starter/service/
├── BusinessProcessService.java
└── PaymentOrderService.java

coder-starter/src/main/java/org/office/starter/service/impl/
├── BusinessProcessServiceImpl.java
└── PaymentOrderServiceImpl.java
```

#### Controller控制器路径
```
coder-starter/src/main/java/org/office/starter/controller/
├── BusinessProcessController.java
├── PaymentController.java
└── PaymentTransactionController.java

coder-starter/src/main/java/org/office/starter/controller/admin/
├── AdminPaymentTransactionController.java
├── AdminPaymentOrderController.java
├── AdminOrderRefundController.java
├── AdminPaymentMainController.java
├── AdminServiceFeeConfigController.java
└── AdminCurrencyRatesController.java
```

#### 事件机制路径
```
coder-starter/src/main/java/org/office/starter/event/
└── PaymentCompletedEvent.java

coder-starter/src/main/java/org/office/starter/listener/
└── PaymentCompletedEventListener.java
```

---

## 四、ICBC API支持说明

### 已实现的ICBC接口

#### 1. 生成支付二维码
- **接口地址**: `https://gw.open.icbc.com.cn/api/cardbusiness/qrcode/qrgenerate/V3`
- **功能**: 生成ICBC支付二维码
- **实现位置**: `IcbcService.generatePayQRcode()`
- **状态**: ✅ 已实现
- **动态配置**: ✅ 支持根据 `PaymentMain` 动态配置 `icbc_app_id`、`icbc_mer_id`、`public_key`、`private_key`

#### 2. 查询支付状态
- **接口地址**: `https://gw.open.icbc.com.cn/api/mybank/pay/qrcode/scanned/paystatus/V4`
- **功能**: 查询订单支付状态
- **实现位置**: `IcbcService.payStatusQRcode()`
- **状态**: ✅ 已实现

#### 3. 退款接口
- **接口地址**: `https://gw.open.icbc.com.cn/api/mybank/pay/qrcode/scanned/return/V3`
- **功能**: 处理订单退款
- **实现位置**: `IcbcService.returnQRcodeScanned()`
- **状态**: ✅ 已实现（待集成到退款审核流程）

### ICBC配置

#### 动态配置（推荐）

**密钥已迁移到数据库**

自 2025-01 起，ICBC 支付密钥配置已从本地文件迁移到数据库 `wcu_payment_main` 表中。

**配置存储位置**: 数据库表 `wcu_payment_main`
- `icbc_app_id`: ICBC应用ID
- `icbc_mer_id`: ICBC商户ID
- `public_key`: 公钥（TEXT类型）
- `private_key`: 私钥（TEXT类型）

**配置管理**: 通过管理后台接口
- 创建/更新: `POST /api/v1/admin/payment-main/save`
- 查询列表: `GET /api/v1/admin/payment-main/list`
- 查询详情: `GET /api/v1/admin/payment-main/{id}`

**安全特性**:
- 私钥不会在 API 响应中返回
- 只有公钥会在查询接口中返回
- 密钥存储在数据库中，便于管理和轮换
- 支持多收款主体，每个主体可以有不同的密钥配置

**动态配置优势**:
- 支持多收款主体，每个主体可以有不同的ICBC配置
- 密钥存储在数据库中，便于管理和轮换
- 无需重启服务即可更新配置
- 支持不同机构使用不同的收款主体和密钥

#### 配置文件（已废弃，仅作为备用）

配置文件位置：`coder-starter/src/main/resources/application.yml`

```yaml
icbc:
  app-id: 11000000000000050221
  mer-id: 201314010906
  oper-id: ''
  description: 陈玮伦国际咨询（广东）有限公司
  # 已废弃：现在优先从数据库wcu_payment_main表读取，此配置仅作为备用
  private-key-path: classpath:icbc/yourname.pri
  # 已废弃：现在优先从数据库wcu_payment_main表读取，此配置仅作为备用
  public-key-path: classpath:icbc/public_cna_pro.pem
  sign-type: RSA2
  charset: UTF-8
  format: json
  encrypt-key: ct7KCWCYkWG+uvPYi3Vf7g==
  encrypt-type: AES
```

**注意**: 如果数据库中没有配置，系统会尝试使用配置文件中的路径（向后兼容）。

#### 密钥文件（已移除）

⚠️ **密钥文件已从本地删除**

- ~~私钥文件~~: `coder-starter/src/main/resources/icbc/yourname.pri`（已删除）
- ~~AES密钥~~: `coder-starter/src/main/resources/icbc/AESKey.txt`（已删除）
- ~~公钥文件~~: `coder-starter/src/main/resources/icbc/public_cna_pro.pem`（已删除）

所有密钥现在存储在数据库 `wcu_payment_main` 表中。

---

## 五、开发就绪评估

### 已完成部分（95%）

1. ✅ **数据库表结构**：所有表已创建完成
2. ✅ **Entity实体类**：10个实体类完整映射数据库表
3. ✅ **Repository接口**：10个Repository接口包含多租户查询方法
4. ✅ **Service服务层**：核心业务逻辑已实现
5. ✅ **事件机制**：支付完成事件和监听器已实现
6. ✅ **Controller层**：客户端和管理后台接口已实现
7. ✅ **ICBC集成**：ICBC支付接口已集成

### 待完善部分（5%）

1. ⚠️ **业务流程完成逻辑**：需要根据`project_code`实现不同的业务逻辑
2. ⚠️ **支付单号生成**：需要优化为使用数据库序列或Redis
3. ⚠️ **用户身份识别**：需要实现JWT token解析和验证
4. ⚠️ **ICBC回调签名验证**：需要实现签名验证逻辑
5. ⚠️ **关联查询**：管理后台接口需要完善关联查询

### 开发建议

1. **优先完成业务流程完成逻辑**：根据不同的`project_code`实现不同的业务处理逻辑
2. **实现支付单号生成优化**：使用数据库序列或Redis保证唯一性
3. **完善用户身份识别**：实现JWT token解析和验证
4. **实现ICBC回调签名验证**：确保回调数据的安全性
5. **完善关联查询**：实现用户表、项目分类表等关联查询

---

## 六、分页功能说明

### 分页参数说明

所有管理后台列表查询接口都支持分页功能，包含以下参数：

- **`page`**（可选）: 页码，从1开始，默认1
- **`pageSize`**（可选）: 每页数量，默认10
- **`enablePagination`**（可选）: 是否启用分页，默认true
  - `true`: 返回分页结构 `PageResponse<T>`，包含 `total`（总数）、`page`（当前页）、`pageSize`（每页数量）、`list`（数据列表）
  - `false`: 返回列表结构 `List<T>`，不分页，返回所有匹配的记录

### 分页响应格式

**分页模式响应**（`enablePagination=true`）:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "total": 100,        // 总记录数
    "page": 1,          // 当前页码
    "pageSize": 10,     // 每页数量
    "list": [...]       // 数据列表
  }
}
```

**非分页模式响应**（`enablePagination=false`）:
```json
{
  "code": 200,
  "message": "success",
  "data": [...]         // 直接返回数据列表
}
```

### 搜索功能说明

所有列表查询接口都支持多条件搜索（除时间字段外）：

- **精确匹配**: 通过ID、状态等字段进行精确查询
- **模糊搜索**: 通过字符串字段进行模糊查询（使用 `LIKE %keyword%`）
- **时间范围查询**: 通过 `startTime` 和 `endTime` 进行时间范围查询（仅支付流水接口支持）

### 支持的列表查询接口

以下接口已支持分页和搜索功能：

1. ✅ 支付流水列表查询（`/v1/admin/payment-transaction/list`）
2. ✅ 支付订单列表查询（`/v1/admin/payment-order/list`）
3. ✅ 退款申请列表查询（`/v1/admin/order-refund/list`）
4. ✅ 收款主体列表查询（`/v1/admin/payment-main/list`）
5. ✅ 服务业务收费配置列表查询（`/v1/admin/service-fee-config/list`）
6. ✅ 货币汇率列表查询（`/v1/admin/currency-rates/list`）

---

## 七、注意事项

### 1. 多租户数据隔离

所有查询都必须包含 `enterprise_id` 条件，确保数据隔离：
- 总平台查询：`enterprise_id = 0`
- 机构查询：`enterprise_id = {机构ID}`
- 避免跨租户数据泄露

### 2. 金额单位转换

- **支付订单（PaymentOrder）**: `total_amt` 单位是"分"
- **支付交易（PaymentTransaction）**: `fee`、`put_amount` 单位是"元"

**转换规则**:
- 分转元：除以100，保留2位小数
- 元转分：乘以100，取整

### 3. 事务处理

涉及多表操作的业务逻辑必须使用数据库事务：
- 创建支付订单和更新业务流程应在同一事务中
- 创建支付交易和更新业务流程应在同一事务中
- 退款审核和更新订单状态应在同一事务中
- 确保数据一致性

### 4. 支付完成流程

1. 用户支付完成 → 第三方支付网关回调
2. `PaymentController.handlePaymentNotify()` → 根据order_type获取对应支付网关服务
3. 使用支付网关服务解析回调数据并验证签名
4. 调用`PaymentOrderService.handlePaymentCallback()`更新订单状态为"已支付"
5. 触发`PaymentCompletedEvent`事件
6. `PaymentCompletedEventListener`处理：
   - 创建主业务支付交易记录
   - 处理捆绑业务（自动创建捆绑业务支付交易）
   - 完成业务流程
   - 记录业务流程日志

### 5. 捆绑业务处理

- 从订单的`merge_project_id`字段获取捆绑项目ID列表
- 为每个捆绑项目创建支付交易记录
- 捆绑业务的`put_amount`为0（不单独收费）
- 捆绑业务的`process_pid`存储主业务流程ID

### 6. 业务流程创建校验规则

创建业务流程时会根据服务业务收费配置的字段进行校验：

- **is_once 字段**（是否只能进行一次）
  - `is_once=0`：允许多次进行，不进行已完成检查
  - `is_once=1`：只能进行一次，如果用户已经完成过该业务流程（status=1），则不允许再次创建
  - 校验时机：在项目配置验证之后，检查用户是否已有已完成的业务流程

- **is_can_many 字段**（是否允许同步多个进行）
  - `is_can_many=0`：不允许同步多个进行，如果用户已有未完成的业务流程（status=0），则不允许创建新的业务流程
  - `is_can_many=1`：允许同步多个进行，不进行未完成检查
  - 校验时机：在 `is_once` 校验之后，检查用户是否已有未完成的业务流程

- **校验顺序**：
  1. 参数验证（项目代码不能为空）
  2. 项目配置验证（检查配置是否存在且已启用）
  3. 项目配置有效性校验（货币ID、收款主体ID、价格等）
  4. `is_once` 校验（如果 `is_once=1`，检查是否已完成过）
  5. `is_can_many` 校验（如果 `is_can_many=0`，检查是否有未完成的进程）
  6. 创建业务流程

### 7. Token认证机制
    
**统一实现**：
- 所有接口统一使用Bearer token认证
- 请求头格式：`Authorization: Bearer {token}`
- Token从`Authorization`请求头提取，如果没有则从Session获取（向后兼容）

**TokenUtil工具类**：
- `TokenUtil.extractToken()`: 从请求中提取token
- `TokenUtil.getUserId()`: 从token中获取用户ID
- `TokenUtil.getEnterpriseId()`: 从token中获取机构ID
- `TokenUtil.getAdminUserId()`: 从token中获取管理员ID（管理后台使用）
- `TokenUtil.validateToken()`: 验证token是否有效

**Token验证流程**：
1. `AuthInterceptor`拦截请求，验证token有效性
2. Controller使用`TokenUtil`从token中提取用户信息
3. `UserToken`表存储token和用户信息（phone、email、enterpriseId等）
4. 从`User`表查询`userId`（根据phone、email、enterpriseId匹配）

**注意**：
- Token验证由`AuthInterceptor`统一处理
- 如果token无效或过期，会返回401错误并重定向到登录页
- 所有支付相关接口都已统一使用`TokenUtil`获取用户信息

### 8. 错误处理

所有Controller都包含了异常处理逻辑，返回统一的错误响应格式：
```json
{
  "code": 400,
  "message": "错误信息",
  "data": null
}
```

### 9. 日志记录

关键操作都记录了日志，便于问题排查：
- 业务流程创建、查询、完成
- 支付订单创建、回调处理
- 支付交易记录创建
- 退款审核

### 10. 货币汇率转换工具

系统提供了统一的货币汇率转换工具类 `CurrencyConverter`，支持不同币种之间的金额转换。

**工具类位置**：`org.office.starter.util.CurrencyConverter`

**使用方式**：

1. **通过币种代码转换**（推荐）：
```java
// 注入CurrencyRatesRepository
@Autowired
private CurrencyRatesRepository currencyRatesRepository;

// 转换金额（CNY转USD）
BigDecimal amount = new BigDecimal("100.00");
BigDecimal result = CurrencyConverter.convert(
    amount, "CNY", "USD", currencyRatesRepository);
```

2. **通过币种ID转换**：
```java
// 转换金额（通过币种ID）
BigDecimal result = CurrencyConverter.convertByCurrencyId(
    amount, sourceCurrencyId, targetCurrencyId, currencyRatesRepository);
```

3. **通过CurrencyRates对象转换**：
```java
// 如果已有CurrencyRates对象
CurrencyRates sourceCurrency = ...;
CurrencyRates targetCurrency = ...;
BigDecimal result = CurrencyConverter.convert(amount, sourceCurrency, targetCurrency);
```

4. **自定义精度和舍入模式**：
```java
// 自定义精度（保留4位小数）
BigDecimal result = CurrencyConverter.convert(
    amount, "CNY", "USD", currencyRatesRepository, 4);

// 自定义精度和舍入模式
BigDecimal result = CurrencyConverter.convert(
    amount, "CNY", "USD", currencyRatesRepository, 4, RoundingMode.HALF_DOWN);
```

**转换公式**：
- 目标金额 = 源金额 × (源货币汇率 / 目标货币汇率)
- 汇率是相对于基础货币的，系统会自动处理转换逻辑

**注意事项**：
- 如果源币种和目标币种相同，直接返回原金额（不进行转换）
- 币种代码会自动转换为大写（如：cny → CNY）
- 只查询状态为启用（status=1）的汇率
- 默认精度为2位小数，使用四舍五入（HALF_UP）模式
- 如果币种不存在或未启用，会抛出 `IllegalArgumentException` 异常

### 11. ICBC动态配置说明

**密钥配置已迁移到数据库**

系统支持根据不同的收款主体动态配置ICBC支付参数，每个收款主体可以有不同的：
- `icbc_app_id`: ICBC应用ID
- `icbc_mer_id`: ICBC商户ID
- `public_key`: 公钥（用于验证ICBC返回的签名）
- `private_key`: 私钥（用于对请求进行签名）

**配置流程**：
1. 通过管理后台创建或更新收款主体，配置ICBC参数和密钥
2. 在服务业务收费配置中关联收款主体（`payment_main_id`）
3. 生成支付二维码时，系统自动从收款主体获取对应的ICBC配置

**安全特性**：
- 私钥存储在数据库中，不会在API响应中返回
- 列表和详情接口只返回公钥，不返回私钥
- 支持密钥轮换，更新数据库即可，无需重启服务

**向后兼容**：
- 如果数据库中没有配置，系统会尝试使用配置文件中的路径（已废弃）
- 配置文件中的密钥路径已标记为废弃，仅作为备用

**多收款主体支持**：
- 支持多个收款主体，每个主体可以有不同的ICBC配置
- 不同机构可以使用不同的收款主体和密钥
- 通过 `wcu_payment_main` 表管理所有收款主体配置

---

## 八、接口调用流程示例

### 完整支付流程（使用业务配置）

1. **创建业务流程**
   ```
   POST /v1/business-process/create
   Body: {
     "projectCode": "profile_register",
     "attach": "{}"
   }
   Headers: {
     "Authorization": "Bearer {token}"
   }
   ```

2. **生成支付二维码**
   ```
   POST /v1/payment/generate-qrcode
   Body: {
     "serviceCode": "profile_register",
     "orderType": 1
   }
   Headers: {
     "Authorization": "Bearer {token}"
   }
   ```

3. **用户扫码支付**（前端处理）

4. **支付回调**（由第三方支付网关调用）
   ```
   POST /v1/payment/notify
   Body: (根据支付方式不同，可能是URL编码的查询字符串或JSON格式)
   ```
   - ICBC：URL编码的查询字符串（包含biz_content字段）
   - 微信/支付宝：JSON格式（具体格式根据各支付方式而定）
   - 系统会根据订单的order_type自动分流到对应的支付网关处理

5. **查询业务流程状态**
   ```
   POST /v1/business-process/check-status
   Body: {
     "processOrderNo": "20250101000001"
   }
   Headers: {
     "Authorization": "Bearer {token}"
   }
   ```

6. **查询支付流水**
   ```
   GET /v1/payment-transaction/list?type=1&pageSize=10
   Headers: {
     "Authorization": "Bearer {token}"
   }
   ```

### 独立支付流程（不依赖业务配置）

1. **独立调起支付**
   ```
   POST /v1/payment/create
   Body: {
     "amount": 100.00,
     "orderType": 1,
     "paymentMainId": 1,
     "remark": "课程报名费用"
   }
   Headers: {
     "Authorization": "Bearer {token}"
   }
   ```
   - 直接指定支付金额和收款主体ID
   - 不需要创建业务流程
   - 不需要业务配置（ServiceFeeConfig）
   - **注意**：出于安全考虑，不允许前端直接传递 `merchantId` 和 `appId`，统一使用 `paymentMainId`

2. **用户扫码支付**（前端处理）

3. **支付回调**（由第三方支付网关调用）
   ```
   POST /v1/payment/notify
   Body: (根据支付方式不同，可能是URL编码的查询字符串或JSON格式)
   ```

4. **查询支付订单状态**
   ```
   GET /v1/admin/payment-order/list?outTradeNo=202501241234567890
   Headers: {
     "Authorization": "Bearer {token}"
   }
   ```

---

## 九、数据库表映射

| Entity类 | 数据库表 | 状态 |
|---------|---------|------|
| `PaymentMain` | `wcu_payment_main` | ✅ |
| `ServiceFeeConfig` | `wcu_service_fee_config` | ✅ |
| `UserBusinessProcess` | `wcu_user_business_process` | ✅ |
| `PaymentOrder` | `wcu_payment_order` | ✅ |
| `PaymentTransaction` | `wcu_payment_transaction` | ✅ |
| `OrderRefund` | `wcu_order_refund` | ✅ |
| `PaymentCategory` | `wcu_payment_category` | ✅ |
| `CurrencyRates` | `wcu_currency_rates` | ✅ |
| `UserBusinessProcessLog` | `wcu_user_business_process_log` | ✅ |
| `OrderRefundLog` | `wcu_order_refund_log` | ✅ |

---

**文档版本**: v1.7  
**最后更新**: 2025年1月

### 更新日志

#### v1.7 (2025-01)
- ✅ 新增：独立调起支付接口（`POST /api/v1/payment/create`）
- ✅ 新增：支持不依赖业务配置的独立支付方式
- ✅ 新增：支持直接指定支付金额和收款主体
- ✅ 安全更新：出于安全考虑，不允许前端直接传递 `merchantId` 和 `appId`，统一使用 `paymentMainId`
- ✅ 更新：接口调用流程示例，新增独立支付流程说明
- ✅ 更新：接口汇总表，新增独立调起支付接口

#### v1.6 (2025-01)
- ✅ 重大更新：统一支付回调接口，支持根据order_type自动分流处理
- ✅ 更新：回调接口路径从 `/api/v1/payment/notify/icbc` 改为 `/api/v1/payment/notify`
- ✅ 更新：回调接口支持多种支付方式（ICBC、微信、支付宝等）的统一处理
- ✅ 更新：回调处理逻辑根据订单的order_type字段自动分流到对应的支付网关服务
- ✅ 更新：新增 `PaymentOrderService.getPaymentOrderByOutTradeNo(String outTradeNo)` 方法
- ✅ 更新：优化ICBC支付网关的 `parseCallbackData` 方法，正确解析biz_content中的JSON字符串
- ✅ 更新：回调接口支持自动识别请求格式（JSON或URL编码查询字符串）

#### v1.5 (2025-01)
- ✅ 重大更新：ICBC密钥配置已迁移到数据库，支持动态配置
- ✅ 新增：收款主体表新增 `public_key` 和 `private_key` 字段（TEXT类型）
- ✅ 更新：收款主体保存接口支持 `publicKey` 和 `privateKey` 字段
- ✅ 更新：收款主体列表和详情接口返回 `PaymentMainResponse`，隐藏私钥（安全考虑）
- ✅ 更新：ICBC支付服务支持根据 `PaymentMain` 动态创建客户端
- ✅ 更新：支付网关服务支持传入 `PaymentMain` 参数，实现动态配置
- ✅ 更新：配置文件中的密钥路径已标记为废弃，仅作为备用
- ✅ 更新：本地密钥文件已删除，密钥统一存储在数据库中
- ✅ 更新：支持多收款主体，每个主体可以有不同的ICBC配置

#### v1.4 (2025-01)
- ✅ 新增：服务业务收费配置表新增 `is_once` 字段（是否只能进行一次，0=否，1=是，默认0）
- ✅ 新增：服务业务收费配置表新增 `is_can_many` 字段（是否允许同步多个进行，0=否，1=是，默认0）
- ✅ 更新：`merge_project_id` 字段默认值更新为空字符串
- ✅ 更新：创建业务流程接口新增 `is_once` 和 `is_can_many` 字段的校验逻辑
- ✅ 更新：优化创建业务流程接口的校验顺序（先检查项目配置，再检查 `is_once`，最后检查 `is_can_many`）
- ✅ 更新：服务业务收费配置保存接口支持 `isOnce` 和 `isCanMany` 字段

#### v1.3 (2025-01)
- ✅ 更新：服务业务收费配置的 `code` 字段改为可选，新增时不传则自动生成唯一代码
- ✅ 更新：`code` 字段创建后不可修改
- ✅ 更新：自动生成的代码格式：SVC+YYYYMMDD+6位随机数（例如：SVC20250123001234）

#### v1.2 (2025-01)
- ✅ 新增：服务业务收费配置获取详情接口（GET /{id}）
- ✅ 新增：服务业务收费配置创建或更新接口（POST /save）
- ✅ 新增：服务业务收费配置删除接口（DELETE /{id}，软删除）
- ✅ 更新：服务业务收费配置支持完整的CRUD操作

#### v1.1 (2025-01)
- ✅ 新增：所有管理后台列表查询接口支持分页功能
- ✅ 新增：所有列表查询接口支持多条件搜索（除时间字段外）
- ✅ 新增：支持 `enablePagination` 参数控制是否启用分页
- ✅ 更新：收款主体列表查询接口新增 `icbcAppId`、`icbcMerId`、`remark` 搜索字段
- ✅ 更新：支付订单列表查询接口新增 `thirdPartyOrderId`、`merchantId`、`appId` 搜索字段
- ✅ 更新：退款列表查询接口新增 `refundNo`、`remark` 搜索字段
- ✅ 更新：服务费配置列表查询接口新增 `title` 搜索字段
- ✅ 更新：货币汇率列表查询接口新增 `currency` 搜索字段

