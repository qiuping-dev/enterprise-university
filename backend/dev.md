# 支付功能开发说明文档

## 一、文档说明

本文档基于最新的表结构设计（`./table.sql`），说明支付体系的功能开发逻辑，包括客户端应用和管理后台的功能划分、接口设计、执行流程等。

### 表结构说明

- **wcu_payment_main**: 收款主体表
- **wcu_service_fee_config**: 服务业务收费配置表
- **wcu_user_business_process**: 业务流程表
- **wcu_payment_order**: 支付订单表（统一管理ICBC、微信、支付宝等支付方式）
- **wcu_payment_transaction**: 支付交易表（支付流水明细）
- **wcu_order_refund**: 退款订单表
- **wcu_payment_category**: 支付分类表
- **wcu_user_business_process_log**: 业务流程日志表
- **wcu_order_refund_log**: 退款日志表

### 多租户支持

所有表都包含 `enterprise_id` 字段：
- `enterprise_id = 0`: 总平台使用
- `enterprise_id > 0`: 机构使用
- 所有查询都需要根据 `enterprise_id` 进行数据隔离

---

## 二、客户端应用功能

### 2.1 业务流程管理

#### 2.1.1 创建业务流程

**接口**: 创建业务流程接口（POST方法）

**功能说明**: 用户创建新的业务流程，系统会根据项目代码创建对应的业务流程记录

**请求参数**:
- `project_code`（必填）: 项目代码，如 "profile_register"
- `token`（可选）: 用户身份标识token，用于未登录场景
- `attach`（可选）: 附加信息，JSON格式

**执行逻辑**:
1. **参数验证**: 验证 `project_code` 必填
2. **用户身份识别**: 
   - 如果提供了 `token`，解析token获取 `user_id`
   - 否则从请求属性中获取当前登录用户的 `user_id`
3. **项目配置验证**: 
   - 查询 `wcu_service_fee_config` 表，根据 `project_code` 和 `enterprise_id` 获取项目配置
   - 验证项目是否存在且状态为启用（status=1）
4. **业务规则检查**: 
   - 根据 `project_code` 执行不同的业务规则检查
   - 例如：某些项目需要检查用户状态，避免重复创建业务流程
5. **创建业务流程**:
   - 生成流程单号（process_order_no），格式建议：日期+序号
   - 在 `wcu_user_business_process` 表中创建记录
   - 设置初始状态为0（进行中）
   - 设置 `pay_id` 为0（未关联支付订单）
   - 将附加信息存储到 `attach` 字段（JSON格式）
6. **返回结果**: 返回业务流程信息，包括流程单号、状态等

**数据库操作**:
- **查询**: `wcu_service_fee_config`（根据code和enterprise_id）
- **插入**: `wcu_user_business_process`

---

#### 2.1.2 查询业务流程

**接口**: 查询业务流程接口（GET方法）

**功能说明**: 查询用户的业务流程列表或单个业务流程

**请求参数**:
- `project_code`（可选）: 项目代码，如果提供则查询指定项目的业务流程
- `token`（可选）: 用户身份标识token

**执行逻辑**:
1. **用户身份识别**: 同创建流程，获取 `user_id`
2. **查询业务流程**:
   - 根据 `enterprise_id` 和 `user_id` 查询 `wcu_user_business_process` 表
   - 如果提供了 `project_code`，则增加项目代码条件
   - 查询结果按创建时间倒序排列
3. **关联查询支付订单**: 
   - 如果业务流程的 `pay_id > 0`，关联查询 `wcu_payment_order` 表获取支付订单信息
   - 包括支付状态、支付金额、支付时间等
4. **返回结果**: 返回业务流程信息，包括支付状态、业务流程状态等

**数据库操作**:
- **查询**: `wcu_user_business_process`、`wcu_payment_order`（关联查询）

---

#### 2.1.3 检查业务流程状态

**接口**: 检查业务流程状态接口（POST方法）

**功能说明**: 检查业务流程是否完成，包括支付状态检查

**请求参数**:
- `process_order_no`（必填）: 流程单号
- `token`（可选）: 用户身份标识token

**执行逻辑**:
1. **用户身份识别**: 同创建流程，获取 `user_id`
2. **查询业务流程**: 根据 `process_order_no` 查询 `wcu_user_business_process` 表
3. **验证权限**: 确保业务流程的 `user_id` 与当前用户匹配，防止越权访问
4. **检查完成状态**:
   - 检查支付状态：如果 `pay_id > 0`，查询 `wcu_payment_order` 表，检查 `pay_status` 是否为1（已支付）
   - 检查业务流程状态：检查 `status` 是否为1（已完成）
   - 如果支付状态为已支付或业务流程状态为已完成，则标记为已完成
5. **特殊业务处理**: 
   - 某些业务（如注册业务）完成后，可能需要返回额外的认证信息
   - 具体业务逻辑根据 `project_code` 决定
6. **返回结果**: 返回完成状态（is_finished）和相关业务信息

**数据库操作**:
- **查询**: `wcu_user_business_process`、`wcu_payment_order`

---

### 2.2 支付订单管理

#### 2.2.1 生成支付二维码

**接口**: 生成支付二维码接口（POST方法）

**功能说明**: 根据业务流程生成支付二维码，支持ICBC、微信、支付宝等支付方式

**请求参数**:
- `project_code`（必填）: 项目代码
- `order_type`（可选）: 订单类型，1=ICBC工行，2=微信，3=支付宝，默认1
- `token`（可选）: 用户身份标识token

**执行逻辑**:
1. **参数验证**: 验证 `project_code` 必填，`order_type` 在有效范围内
2. **用户身份识别**: 同业务流程创建，获取 `user_id`
3. **项目配置验证**: 
   - 查询 `wcu_service_fee_config` 表获取项目配置
   - 验证项目状态为启用（status=1）
   - 验证项目价格大于0
4. **业务流程检查**:
   - 查询用户对应的业务流程（根据 `user_id` 和 `project_code`）
   - 检查业务流程状态，避免对已完成或已作废的业务流程生成支付二维码
5. **检查已有订单**:
   - 查询 `wcu_payment_order` 表，检查是否存在未支付的订单（pay_status=0）
   - 如果存在未支付订单，直接返回已有订单的二维码信息
   - 避免重复创建订单
6. **计算支付金额**:
   - 根据项目配置的 `price` 和币种信息计算支付金额
   - 金额单位：分（用于支付网关）
   - 需要考虑币种转换和汇率
7. **调用支付网关生成二维码**:
   - **ICBC支付**（order_type=1）:
     - 生成商户订单号（out_trade_no）：
       - 格式：日期时间（YYYYMMDDHHmmss）+ 毫秒（3位）+ 用户ID + 随机数（6位）
       - 示例：202501011200001234567890123456
     - 调用ICBC支付网关接口生成二维码：
       - 接口地址：`https://gw.open.icbc.com.cn/api/cardbusiness/qrcode/qrgenerate/V3`
       - 请求参数：
         - `mer_id`: ICBC商户ID（从项目配置的收款主体获取）
         - `out_trade_no`: 商户订单号
         - `order_amt`: 订单金额（字符串格式，单位：分）
         - `trade_date`: 交易日期（YYYYMMDD格式）
         - `trade_time`: 交易时间（HHmmss格式）
         - `attach`: 附加信息（从配置获取）
         - `pay_expire`: 支付有效期（秒，默认1200秒即20分钟）
         - `notify_url`: 回调通知地址
         - `tporder_create_ip`: 订单创建IP地址
         - `sp_flag`: 特殊标识（默认0）
         - `notify_flag`: 通知标识（默认1，表示需要回调通知）
       - 签名方式：RSA2签名
       - 返回数据：
         - `return_code`: 返回码（0表示成功）
         - `msg_id`: 消息ID（用于后续查询）
         - `qrcode`: 支付二维码URL
         - `attach`: 附加信息
     - 创建支付订单记录到 `wcu_payment_order` 表：
       - 设置 `order_type=1`（ICBC）
       - `merchant_id` 存储ICBC商户ID（mer_id）
       - `app_id` 存储ICBC应用ID
       - `out_trade_no` 存储商户订单号
       - `third_party_order_id` 初始为空，支付成功后更新为ICBC订单号（order_id）
       - `total_amt` 存储订单金额（分）
       - `process_id` 关联业务流程ID
       - `project_id` 关联项目配置ID（即 `wcu_service_fee_config.id`）
       - `merge_project_id` 存储捆绑项目ID（多个用逗号分隔）
       - `extra_data` JSON字段存储：
         - `qrcode`: 支付二维码URL
         - `qrcode_msg_id`: 二维码消息ID
         - `pay_msg_id`: 支付消息ID（支付成功后更新）
         - `cust_id`: 客户ID（支付成功后更新）
         - `card_no`: 卡号（支付成功后更新，脱敏）
         - `channel`: 支付渠道（支付成功后更新）
         - `tp_cust_id`: 第三方客户ID（支付成功后更新）
         - `tp_order_id`: 第三方订单ID（支付成功后更新）
         - `tp_user_id`: 第三方用户ID（支付成功后更新）
         - `trx_ser_no`: 交易流水号（支付成功后更新）
         - `sub_open_id`: 子商户OpenID（支付成功后更新）
   - **微信支付**（order_type=2）:
     - 类似ICBC流程，调用微信支付网关接口
     - `merchant_id` 存储微信商户号（mchid）
     - 微信特有字段（trade_type、trade_state、openid等）存储到 `extra_data`
   - **支付宝支付**（order_type=3）:
     - 类似处理方式
   - 更新业务流程的 `pay_id` 字段，关联支付订单
8. **返回二维码**: 返回二维码图片（base64编码或URL）

**数据库操作**:
- **查询**: `wcu_service_fee_config`、`wcu_user_business_process`、`wcu_payment_order`
- **插入**: `wcu_payment_order`
- **更新**: `wcu_user_business_process`（更新pay_id）

---

#### 2.2.2 支付回调处理

**接口**: 支付回调接口（POST方法，由支付网关调用）

**功能说明**: 处理支付网关的回调通知，更新订单状态并触发后续业务逻辑

**执行逻辑**:
1. **接收回调数据**: 
   - **ICBC回调**:
     - 接收方式：从 `php://input` 读取原始查询字符串数据
     - 数据格式：URL编码的查询字符串
     - 解码处理：先进行URL解码（urldecode），然后解析为数组（parse_str）
     - 数据结构：
       - `biz_content`: JSON字符串，包含实际的业务数据
       - 其他签名相关字段
     - 解析 `biz_content` 为JSON对象，获取实际业务数据
   - **微信回调**: 接收JSON格式的回调数据
   - **支付宝回调**: 接收相应格式的回调数据
2. **验证签名**: 
   - **ICBC签名验证**:
     - 使用RSA2签名算法
     - 使用ICBC公钥验证签名
     - 确保数据来源可靠，防止伪造回调
   - 不同支付方式的签名验证方式不同
3. **查询订单**:
   - 根据回调数据中的商户订单号（out_trade_no）查询 `wcu_payment_order` 表
   - 查询条件：`enterprise_id`、`out_trade_no`、`pay_status=0`（未支付）
   - 如果订单不存在或已支付，直接返回成功响应（避免重复处理）
4. **更新订单状态**:
   - **ICBC回调数据更新，字段来源说明**:
     - `pay_status`: **更新为**：1（已支付）
     - `pay_time`: **来源**：ICBC回调数据`biz_content.pay_time`（支付时间，格式：YYYYMMDDHHmmss）
     - `third_party_order_id`: **来源**：ICBC回调数据`biz_content.order_id`（ICBC订单号）
     - `bank_name`: **来源**：ICBC回调数据`biz_content.bank_name`（银行名称，可选字段）
     - `bank_type`: **来源**：ICBC回调数据`biz_content.bank_type`（银行类型，可选字段）
     - `extra_data` JSON字段更新（合并到现有JSON数据）：
       - `pay_msg_id`: **来源**：ICBC回调数据`biz_content.msg_id`（支付消息ID，与生成二维码时的`qrcode_msg_id`不同）
       - `cust_id`: **来源**：ICBC回调数据`biz_content.cust_id`（客户ID）
       - `card_no`: **来源**：ICBC回调数据`biz_content.card_no`（卡号，已脱敏处理）
       - `channel`: **来源**：ICBC回调数据`biz_content.channel`（支付渠道）
       - `tp_cust_id`: **来源**：ICBC回调数据`biz_content.tp_cust_id`（第三方客户ID，可选字段）
       - `tp_order_id`: **来源**：ICBC回调数据`biz_content.tp_order_id`（第三方订单ID，可选字段）
       - `tp_user_id`: **来源**：ICBC回调数据`biz_content.tp_user_id`（第三方用户ID，可选字段）
       - `trx_ser_no`: **来源**：ICBC回调数据`biz_content.trx_ser_no`（交易流水号，可选字段）
       - `sub_open_id`: **来源**：ICBC回调数据`biz_content.sub_open_id`（子商户OpenID，可选字段）
   - **微信/支付宝回调**: 类似处理，更新对应字段
5. **触发支付完成事件**:
   - 触发支付完成事件，传递订单ID和支付金额（`total_amt`）
   - 由事件监听器处理后续业务逻辑（创建支付交易记录、处理捆绑业务、完成业务流程等）
6. **返回成功响应**: 
   - 返回成功响应给支付网关，避免支付网关重复回调
   - ICBC需要返回特定的成功响应格式

**数据库操作**:
- **查询**: `wcu_payment_order`
- **更新**: `wcu_payment_order`

**事件处理**: 触发支付完成事件，由监听器处理后续逻辑

---

### 2.3 支付交易流水查询

#### 2.3.1 查询支付流水列表

**接口**: 查询支付流水列表接口（GET方法）

**功能说明**: 查询用户的支付交易流水列表

**请求参数**:
- `type`（可选）: 类型筛选，1=支出，2=收入，3=豁免
- `page_size`（可选）: 每页数量，默认10
- `start_time`（可选）: 开始时间，格式：YYYY-MM-DD HH:mm:ss
- `end_time`（可选）: 结束时间，格式：YYYY-MM-DD HH:mm:ss

**执行逻辑**:
1. **用户身份识别**: 从请求属性中获取当前登录用户的 `user_id`
2. **构建查询**:
   - 查询 `wcu_payment_transaction` 表
   - 条件：`enterprise_id`、`user_id`、`is_show=1`（显示）
   - 类型筛选：
     - type=1：查询类型为1（业务收入）和5（津贴支出）的记录（对用户来说是支出）
     - type=2：查询类型为2（业务支出）和4（津贴收入）的记录（对用户来说是收入）
     - type=3：查询类型为3（豁免）的记录
   - 时间筛选：根据 `createtime` 字段进行时间范围筛选
   - 排序：按 `createtime` 倒序排列
3. **数据处理**: 
   - 金额转换：支付交易表的金额单位是"元"，无需转换
   - 币种转换：根据汇率进行币种转换（如需要）
   - 关联查询项目信息：关联查询项目分类表获取项目名称
4. **返回结果**: 返回分页列表，包含支付单号、类型、金额、时间等信息

**数据库操作**:
- **查询**: `wcu_payment_transaction`（关联查询项目分类表）

---

### 2.4 支付完成事件处理

**事件名称**: 支付完成事件

**触发时机**: 支付回调处理完成后，订单状态更新为已支付时

**执行逻辑**:
1. **获取订单信息**:
   - 根据事件传递的订单ID查询 `wcu_payment_order` 表
   - 验证订单存在且 `pay_status=1`（已支付）
   - 获取订单的完整信息，包括用户ID、项目ID、支付金额、捆绑项目ID等
2. **获取业务流程**:
   - 优先使用订单的 `process_id` 查询 `wcu_user_business_process` 表
   - 如果订单中没有 `process_id`，则根据 `user_id` 和项目代码查询业务流程
   - 验证业务流程存在且属于当前用户
   - 如果业务流程的 `pay_id` 与当前订单ID不一致，更新业务流程的 `pay_id` 为当前订单ID
3. **创建主业务支付交易记录**:
   - **获取项目配置信息**:
     - 查询表：`wcu_service_fee_config`
     - 查询条件：`id = {订单的project_id}` 且 `enterprise_id = {当前机构ID}`
     - 关联查询：币种表（`currency_id`和`set_currency_id`字段关联）
   - **获取收款主体信息**:
     - 查询表：`wcu_payment_main`
     - 查询条件：`icbc_app_id = {订单的app_id}` 且 `enterprise_id = {当前机构ID}`
   - **生成支付单号（payment_number）**:
     - 生成规则：根据支付类型确定前缀
     - 类型为1（业务收入）、3（豁免）、5（津贴支出）：SKD开头
     - 类型为2（业务支出）、4（津贴收入）：FKD开头
     - 格式：前缀+日期（YYYYMMDD）+ 序号（6位数字，从数据库序列获取）
   - **在 `wcu_payment_transaction` 表中创建支付交易记录，字段来源说明**:
     - `enterprise_id`: 从订单的 `enterprise_id` 获取
     - `user_id`: **来源**：`wcu_payment_order.user_id`（订单表的用户ID）
     - `type`: **固定值**：1（业务收入，对用户来说是支出）
     - `project_id`: **固定值**：0（项目分类ID字段已移除，设置为0）
     - `detail_id`: **来源**：`wcu_payment_order.project_id`（订单表的项目配置ID）
     - `fee`: **来源**：`wcu_service_fee_config.price`（项目配置表的价格，单位：元）
     - `put_amount`: **来源**：`wcu_payment_order.total_amt`（订单表的订单金额，单位：分）→ 转换：分转元（除以100）
     - `order_id`: **来源**：`wcu_payment_order.id`（支付订单ID）
     - `process_id`: **来源**：`wcu_user_business_process.id`（业务流程ID）
     - `process_pid`: **固定值**：0（主业务，非捆绑业务）
     - `main_name`: **来源**：`wcu_payment_main.name`（收款主体表的名称）
     - `main_icbc_app_id`: **来源**：`wcu_payment_main.icbc_app_id`（收款主体表的ICBC应用ID）
     - `main_icbc_mer_id`: **来源**：`wcu_payment_main.icbc_mer_id`（收款主体表的ICBC商户ID）
     - `project_name`: **固定值**：空字符串（项目分类ID字段已移除）
     - `detail_name`: **来源**：`wcu_service_fee_config.title`（项目配置表的标题）
     - `currency`: **来源**：`wcu_currency_rates.currency`（币种表的币种名称，通过`wcu_service_fee_config.currency_id`关联）
     - `currency_code`: **来源**：`wcu_currency_rates.currency_code`（币种表的币种代码）
     - `currency_rate`: **来源**：`wcu_currency_rates.rate`（币种表的汇率）
     - `pay_currency`: **来源**：`wcu_currency_rates.currency`（支付币种表的币种名称，通过`wcu_service_fee_config.set_currency_id`关联）
     - `pay_currency_code`: **来源**：`wcu_currency_rates.currency_code`（支付币种表的币种代码）
     - `pay_currency_rate`: **来源**：`wcu_currency_rates.rate`（支付币种表的汇率）
     - `paytime`: **来源**：`wcu_payment_order.pay_time`（订单表的支付时间）
     - `is_show`: **来源**：`wcu_service_fee_config.is_show`（项目配置表的是否显示字段）
4. **处理捆绑业务**:
   - **检查捆绑项目**:
     - 检查字段：`wcu_payment_order.merge_project_id`
     - 数据来源：订单创建时从 `wcu_service_fee_config.merge_project_id` 复制而来
     - 如果字段为空，跳过捆绑业务处理
   - **解析捆绑项目ID**:
     - 将 `merge_project_id` 字符串按逗号分割为数组
     - 过滤无效的ID（非数字或小于等于0）
   - **遍历创建捆绑业务支付交易**:
     - 对每个捆绑项目ID：
       - **查询捆绑项目配置**:
         - 查询表：`wcu_service_fee_config`
         - 查询条件：`id = {捆绑项目ID}` 且 `enterprise_id = {当前机构ID}`
         - 关联查询：项目分类表、币种表
       - **为每个捆绑项目创建支付交易记录，字段来源说明**:
         - `enterprise_id`: **来源**：`wcu_payment_order.enterprise_id`（从订单获取）
         - `user_id`: **来源**：`wcu_payment_order.user_id`（订单表的用户ID，与主业务相同）
         - `type`: **固定值**：1（业务收入）
         - `project_id`: **固定值**：0（项目分类ID字段已移除，设置为0）
         - `detail_id`: **来源**：`{捆绑项目ID}`（捆绑项目配置ID本身）
         - `fee`: **来源**：`wcu_service_fee_config.price`（捆绑项目配置表的价格，单位：元）
         - `put_amount`: **固定值**：0（捆绑业务不单独收费，已通过主业务支付）
         - `order_id`: **来源**：`wcu_payment_order.id`（支付订单ID，与主业务相同）
         - `process_id`: **来源**：`wcu_user_business_process.id`（业务流程ID，与主业务相同）
         - `process_pid`: **来源**：`wcu_user_business_process.id`（主业务流程ID，用于标识这是捆绑业务）
         - `main_name`: **来源**：`wcu_payment_main.name`（收款主体表的名称，从主业务流程关联的收款主体获取）
         - `main_icbc_app_id`: **来源**：`wcu_payment_main.icbc_app_id`（收款主体表的ICBC应用ID）
         - `main_icbc_mer_id`: **来源**：`wcu_payment_main.icbc_mer_id`（收款主体表的ICBC商户ID）
         - `project_name`: **固定值**：空字符串（项目分类ID字段已移除）
         - `detail_name`: **来源**：`wcu_service_fee_config.title`（捆绑项目配置表的标题）
         - `currency`: **来源**：`wcu_currency_rates.currency`（币种表的币种名称，通过`wcu_service_fee_config.currency_id`关联）
         - `currency_code`: **来源**：`wcu_currency_rates.currency_code`（币种表的币种代码）
         - `currency_rate`: **来源**：`wcu_currency_rates.rate`（币种表的汇率）
         - `pay_currency`: **来源**：`wcu_currency_rates.currency`（支付币种表的币种名称，通过`wcu_service_fee_config.set_currency_id`关联）
         - `pay_currency_code`: **来源**：`wcu_currency_rates.currency_code`（支付币种表的币种代码）
         - `pay_currency_rate`: **来源**：`wcu_currency_rates.rate`（支付币种表的汇率）
         - `paytime`: **来源**：`wcu_payment_order.pay_time`（订单表的支付时间，与主业务相同）
         - `is_show`: **来源**：`wcu_service_fee_config.is_show`（捆绑项目配置表的是否显示字段）
   - 如果不存在捆绑项目，跳过此步骤
5. **完成业务流程**:
   - 调用业务流程完成方法（`finished`），传入业务流程信息
   - 根据不同项目代码执行不同的业务逻辑（详见"业务流程完成逻辑"章节）
   - 更新 `wcu_user_business_process` 表：
     - 设置 `status` 为1（已完成）
     - 更新 `pay_id` 为当前支付订单ID（如果尚未更新）
6. **记录日志**:
   - 在 `wcu_user_business_process_log` 表中记录业务流程日志
   - 记录支付完成信息，包括金额、时间等
   - 操作人ID设置为订单的用户ID

**数据库操作**:
- **查询**: `wcu_payment_order`、`wcu_user_business_process`、`wcu_service_fee_config`、`wcu_payment_main`
- **插入**: `wcu_payment_transaction`、`wcu_user_business_process_log`
- **更新**: `wcu_user_business_process`

---

## 三、管理后台功能

### 3.1 支付流水管理

#### 3.1.1 支付流水列表查询

**接口**: 支付流水列表查询接口（GET方法）

**功能说明**: 管理后台查询所有用户的支付交易流水

**请求参数**:
- `type`（可选）: 类型筛选，1=收入，2=支出，3=豁免
- `page_size`（可选）: 每页数量，默认10
- `user_name`（可选）: 用户姓名，模糊查询
- `user_code`（可选）: 用户代码，模糊查询
- `start_time`（可选）: 开始时间
- `end_time`（可选）: 结束时间

**执行逻辑**:
1. **权限验证**: 验证管理员权限，获取管理员的 `enterprise_id`
2. **构建查询**:
   - 查询 `wcu_payment_transaction` 表
   - 条件：`enterprise_id`、`is_show=1`（显示）
   - 类型筛选：
     - type=1：查询类型为1（业务收入）和5（津贴支出）的记录（系统收入）
     - type=2：查询类型为2（业务支出）和4（津贴收入）的记录（系统支出）
     - type=3：查询类型为3（豁免）的记录
   - 用户筛选：如果提供了 `user_name` 或 `user_code`，关联查询用户表进行筛选
   - 时间筛选：根据 `createtime` 字段进行时间范围筛选
   - 排序：按 `createtime` 倒序排列
3. **关联查询**: 
   - 关联查询用户表获取用户信息
   - 关联查询项目分类表获取项目信息
4. **返回结果**: 返回分页列表，包含用户信息、项目信息、金额、时间等

**数据库操作**:
- **查询**: `wcu_payment_transaction`（关联查询用户表、项目分类表）

---

#### 3.1.2 支付流水统计

**接口**: 支付流水统计接口（GET方法）

**功能说明**: 统计支付流水的汇总数据

**执行逻辑**:
1. **权限验证**: 验证管理员权限
2. **统计收入**:
   - 查询 `wcu_payment_transaction` 表
   - 条件：`enterprise_id`、类型为1（业务收入）或5（津贴支出）、`is_show=1`
   - 时间范围：当前月份（月初到月末）
   - 统计字段：`divide_profit`（分成金额）或 `put_amount`（实付金额）
3. **统计支出**:
   - 查询 `wcu_payment_transaction` 表
   - 条件：`enterprise_id`、类型为2（业务支出）或4（津贴收入）、`is_show=1`
   - 时间范围：当前月份
   - 统计字段：`fee`（费用金额）
4. **计算总流水**: 收入 + 支出
5. **统计昨日数据**: 统计昨日（或今日）的收入和支出，用于同比计算
6. **返回结果**: 返回收入、支出、总流水、同比数据等统计信息

**数据库操作**:
- **查询**: `wcu_payment_transaction`（聚合查询）

---

### 3.2 支付订单管理

#### 3.2.1 支付订单列表查询

**接口**: 支付订单列表查询接口（GET方法）

**功能说明**: 查询所有支付订单列表

**请求参数**:
- `order_type`（可选）: 订单类型，1=ICBC，2=微信，3=支付宝
- `pay_status`（可选）: 支付状态，0=未支付，1=已支付，2=已退款
- `user_id`（可选）: 用户ID
- `out_trade_no`（可选）: 商户订单号
- `page_size`（可选）: 每页数量

**执行逻辑**:
1. **权限验证**: 验证管理员权限
2. **构建查询**:
   - 查询 `wcu_payment_order` 表
   - 条件：`enterprise_id`
   - 根据请求参数添加筛选条件：
     - `order_type`：按订单类型筛选
     - `pay_status`：按支付状态筛选
     - `user_id`：按用户ID筛选
     - `out_trade_no`：按商户订单号筛选
   - 排序：按 `created_at` 倒序排列
3. **关联查询**: 
   - 关联查询用户表获取用户信息
   - 关联查询业务流程表获取业务流程信息
   - 关联查询项目配置表获取项目信息
4. **返回结果**: 返回订单列表，包含用户信息、业务流程信息、项目信息、支付状态等

**数据库操作**:
- **查询**: `wcu_payment_order`（关联查询用户表、业务流程表、项目配置表）

---

### 3.3 退款管理

#### 3.3.1 退款申请列表

**接口**: 退款申请列表查询接口（GET方法）

**功能说明**: 查询退款申请列表

**请求参数**:
- `status`（可选）: 申请状态，0=取消，1=申请中，2=通过，3=拒绝
- `refund_status`（可选）: 退款状态，0=未退款，1=成功，2=失败
- `user_name`（可选）: 用户姓名，模糊查询
- `page_size`（可选）: 每页数量

**执行逻辑**:
1. **权限验证**: 验证管理员权限
2. **构建查询**:
   - 查询 `wcu_order_refund` 表
   - 条件：`enterprise_id`
   - 根据请求参数添加筛选条件：
     - `status`：按申请状态筛选
     - `refund_status`：按退款状态筛选
     - `user_name`：关联查询用户表，按用户姓名模糊查询
   - 排序：按 `created_at` 倒序排列
3. **关联查询**: 
   - 关联查询用户表获取用户信息
   - 关联查询支付订单表获取订单信息
   - 关联查询支付交易表获取交易信息
4. **返回结果**: 返回退款申请列表，包含用户信息、订单信息、退款金额、状态等

**数据库操作**:
- **查询**: `wcu_order_refund`（关联查询用户表、支付订单表、支付交易表）

---

#### 3.3.2 退款审核

**接口**: 退款审核接口（POST方法）

**功能说明**: 审核退款申请，审核通过后执行退款操作

**请求参数**:
- `id`（必填）: 退款订单ID
- `status`（必填）: 审核状态，2=通过，3=拒绝
- `review_comments`（必填）: 审核意见

**执行逻辑**:
1. **权限验证**: 验证管理员权限，获取管理员ID
2. **查询退款订单**:
   - 根据退款订单ID和 `enterprise_id` 查询 `wcu_order_refund` 表
   - 验证退款订单是否存在
   - 检查退款状态，如果已退款成功（refund_status=1），则不允许重复退款
3. **更新审核状态**:
   - 更新 `status` 为审核状态（2=通过，3=拒绝）
   - 更新 `review_comments` 为审核意见
   - 更新 `review_user_id` 为管理员ID
   - 更新 `review_time` 为当前时间
4. **审核通过，执行退款**:
   - 如果审核状态为2（通过）：
     - 查询支付订单（`wcu_payment_order`）获取订单信息
     - 根据订单的 `order_type` 调用不同的退款接口：
       - **ICBC退款**（order_type=1）:
         - 生成退款单号（refund_no），确保唯一性
         - 调用ICBC退款接口，传递商户订单号、第三方订单号、退款单号、退款金额
         - 退款金额需要转换为"分"单位
         - 根据退款接口返回结果更新退款状态
       - **微信退款**（order_type=2）:
         - 类似ICBC流程，调用微信退款接口
       - **支付宝退款**（order_type=3）:
         - 类似处理方式
     - 如果退款成功：
       - 更新 `refund_status` 为1（成功）
       - 更新 `refund_time` 为当前时间
       - 更新支付订单的 `pay_status` 为2（已退款）
       - 记录退款日志到 `wcu_order_refund_log` 表
     - 如果退款失败：
       - 更新 `refund_status` 为2（失败）
       - 记录退款失败原因
5. **返回结果**: 返回审核结果

**数据库操作**:
- **查询**: `wcu_order_refund`、`wcu_payment_order`
- **更新**: `wcu_order_refund`、`wcu_payment_order`
- **插入**: `wcu_order_refund_log`

---

### 3.4 收款主体管理

#### 3.4.1 收款主体列表

**接口**: 收款主体列表查询接口（GET方法）

**功能说明**: 查询收款主体列表

**执行逻辑**:
1. **权限验证**: 验证管理员权限
2. **查询列表**:
   - 查询 `wcu_payment_main` 表
   - 条件：`enterprise_id`、`status=1`（启用）
   - 排序：按 `created_at` 倒序排列
3. **返回结果**: 返回收款主体列表，包含主体代码、名称、ICBC配置等

**数据库操作**:
- **查询**: `wcu_payment_main`

---

### 3.5 服务业务收费配置管理

#### 3.5.1 收费配置列表

**接口**: 服务业务收费配置列表查询接口（GET方法）

**功能说明**: 查询服务业务收费配置列表

**请求参数**:
- `project_code`（可选）: 项目代码
- `status`（可选）: 状态，0=关闭，1=开放
- `page_size`（可选）: 每页数量

**执行逻辑**:
1. **权限验证**: 验证管理员权限
2. **构建查询**:
   - 查询 `wcu_service_fee_config` 表
   - 条件：`enterprise_id`
   - 根据请求参数添加筛选条件：
     - `project_code`：按项目代码筛选
     - `status`：按状态筛选
   - 排序：按 `sort` 升序排列
3. **关联查询**: 
   - 关联查询收款主体表获取收款主体信息
   - 关联查询项目分类表获取项目分类信息
4. **返回结果**: 返回配置列表，包含项目代码、标题、价格、币种、收款主体等信息

**数据库操作**:
- **查询**: `wcu_service_fee_config`（关联查询收款主体表、项目分类表）

---

## 四、关键业务逻辑说明

### 4.1 支付单号生成规则

**支付交易表（wcu_payment_transaction）的 `payment_number` 字段**:

- **SKD开头**: 应收（业务收入、豁免、津贴支出）
  - 类型：1=业务收入，3=豁免，5=津贴支出
- **FKD开头**: 应付（业务支出、津贴收入）
  - 类型：2=业务支出，4=津贴收入

**生成规则**:
- 前缀根据交易类型确定（SKD或FKD）
- 日期部分：YYYYMMDD格式
- 序号部分：6位数字，从1开始递增
- 格式：前缀+日期+序号，例如：SKD20250101000001

---

### 4.2 支付订单类型说明

**wcu_payment_order 表的 `order_type` 字段**:

- **1 = ICBC工行支付**
  - `merchant_id`: 存储ICBC商户ID（icbc_mer_id）
  - `app_id`: 存储ICBC应用ID（icbc_app_id）
  - `third_party_order_id`: 存储ICBC的订单号（order_id）
  - `extra_data`: 存储ICBC特有字段的JSON数据，包括：
    - qrcode（支付二维码URL）
    - qrcode_msg_id（二维码消息ID）
    - pay_msg_id（支付消息ID）
    - cust_id（客户ID）
    - card_no（卡号，脱敏）
    - channel（支付渠道）
    - tp_cust_id、tp_order_id、tp_user_id（第三方信息）
    - trx_ser_no（交易流水号）
    - sub_open_id（子商户OpenID）

- **2 = 微信支付**
  - `merchant_id`: 存储微信商户号（mchid）
  - `app_id`: 存储微信应用ID（appid）
  - `third_party_order_id`: 存储微信的订单号（transaction_id）
  - `extra_data`: 存储微信特有字段的JSON数据，包括：
    - trade_type（交易类型）
    - trade_state（交易状态）
    - trade_state_desc（交易状态描述）
    - openid（用户OpenID）

- **3 = 支付宝支付**
  - 类似微信支付的处理方式，存储支付宝特有字段

---

### 4.3 支付交易类型说明

**wcu_payment_transaction 表的 `type` 字段**:

- **1 = 业务收入**（对平台来说是收入，对用户来说是支出）
  - 用户支付业务费用时产生
  - 支付单号以SKD开头

- **2 = 业务支出**（对平台来说是支出，对用户来说是收入）
  - 平台向用户支付业务费用时产生
  - 支付单号以FKD开头

- **3 = 豁免**（费用豁免）
  - 用户费用被豁免时产生
  - 支付单号以SKD开头
  - `put_amount` 为0

- **4 = 津贴收入**（用户获得的津贴收入）
  - 用户获得津贴时产生
  - 支付单号以FKD开头

- **5 = 津贴支出**（用户支付的津贴支出）
  - 用户支付津贴时产生
  - 支付单号以SKD开头

---

### 4.4 业务流程状态说明

**wcu_user_business_process 表的 `status` 字段**:

- **0 = 进行中**: 业务流程已创建，等待支付或处理中
- **1 = 已完成**: 业务流程已完成（支付完成或豁免完成）
- **2 = 已作废**: 业务流程已取消或作废

---

### 4.5 支付状态说明

**wcu_payment_order 表的 `pay_status` 字段**:

- **0 = 未支付**: 订单已创建，等待支付
- **1 = 已支付**: 支付成功
- **2 = 已退款**: 订单已退款

---

### 4.6 退款状态说明

**wcu_order_refund 表的字段**:

- **status（申请状态）**:
  - 0 = 取消
  - 1 = 申请中
  - 2 = 通过
  - 3 = 拒绝

- **refund_status（退款状态）**:
  - 0 = 未退款
  - 1 = 成功
  - 2 = 失败

---

## 六、捆绑业务处理逻辑

### 6.1 捆绑业务概念

捆绑业务是指用户支付一个主业务时，系统自动为其创建多个相关业务的支付交易记录。捆绑业务不单独收费，费用已包含在主业务支付中。

### 6.2 捆绑业务配置

**配置位置**: `wcu_service_fee_config` 表的 `merge_project_id` 字段
- 格式：多个项目ID用逗号分隔，例如：`"123,456,789"`
- 如果为空，表示该项目没有捆绑业务

### 6.3 捆绑业务触发时机

捆绑业务在以下两种情况下会被处理：

1. **支付订单创建时**:
   - 在生成支付二维码时，如果项目配置了 `merge_project_id`，会将该字段保存到支付订单的 `merge_project_id` 字段中

2. **支付完成事件处理时**:
   - 支付回调成功后，事件监听器会检查订单的 `merge_project_id` 字段
   - 如果存在捆绑项目ID，会为每个捆绑项目创建支付交易记录

### 6.4 捆绑业务处理流程

**处理步骤**:
1. **检查捆绑项目**:
   - 从支付订单的 `merge_project_id` 字段获取捆绑项目ID列表
   - 如果字段为空，跳过捆绑业务处理

2. **解析捆绑项目ID**:
   - 将 `merge_project_id` 字符串按逗号分割为数组
   - 过滤无效的ID（非数字或小于等于0）

3. **遍历创建捆绑业务支付交易**:
   - 对每个捆绑项目ID：
     - **查询捆绑项目配置**:
       - 查询表：`wcu_service_fee_config`
       - 查询条件：`id = {捆绑项目ID}` 且 `enterprise_id = {当前机构ID}`
       - 关联查询：币种表（`currency_id`和`set_currency_id`字段关联）
     - **验证项目配置存在且有效**
     - **创建支付交易记录（`wcu_payment_transaction`），字段来源说明**:
       - `enterprise_id`: **来源**：`wcu_payment_order.enterprise_id`（从订单获取）
       - `user_id`: **来源**：`wcu_payment_order.user_id`（主订单的用户ID，与主业务相同）
       - `type`: **固定值**：1（业务收入）
       - `project_id`: **固定值**：0（项目分类ID字段已移除，设置为0）
       - `detail_id`: **来源**：`{捆绑项目ID}`（捆绑项目配置ID本身）
       - `fee`: **来源**：`wcu_service_fee_config.price`（捆绑项目配置表的价格，单位：元）
       - `put_amount`: **固定值**：0（捆绑业务不单独收费，已通过主业务支付）
       - `order_id`: **来源**：`wcu_payment_order.id`（主支付订单ID，关联主订单）
       - `process_id`: **来源**：`wcu_user_business_process.id`（主业务流程ID，关联主业务流程）
       - `process_pid`: **来源**：`wcu_user_business_process.id`（主业务流程ID，用于标识这是捆绑业务，区别于主业务）
       - `main_name`: **来源**：`wcu_payment_main.name`（收款主体表的名称，从主业务流程关联的收款主体获取）
       - `main_icbc_app_id`: **来源**：`wcu_payment_main.icbc_app_id`（收款主体表的ICBC应用ID）
       - `main_icbc_mer_id`: **来源**：`wcu_payment_main.icbc_mer_id`（收款主体表的ICBC商户ID）
       - `project_name`: **固定值**：空字符串（项目分类ID字段已移除）
       - `detail_name`: **来源**：`wcu_service_fee_config.title`（捆绑项目配置表的标题）
       - `currency`: **来源**：`wcu_currency_rates.currency`（币种表的币种名称，通过`wcu_service_fee_config.currency_id`关联）
       - `currency_code`: **来源**：`wcu_currency_rates.currency_code`（币种表的币种代码）
       - `currency_rate`: **来源**：`wcu_currency_rates.rate`（币种表的汇率）
       - `pay_currency`: **来源**：`wcu_currency_rates.currency`（支付币种表的币种名称，通过`wcu_service_fee_config.set_currency_id`关联）
       - `pay_currency_code`: **来源**：`wcu_currency_rates.currency_code`（支付币种表的币种代码）
       - `pay_currency_rate`: **来源**：`wcu_currency_rates.rate`（支付币种表的汇率）
       - `paytime`: **来源**：`wcu_payment_order.pay_time`（订单表的支付时间，与主业务相同）
       - `is_show`: **来源**：`wcu_service_fee_config.is_show`（捆绑项目配置表的是否显示字段）

### 6.5 捆绑业务与主业务的关系

**关联字段**:
- `process_pid`: 捆绑业务的 `process_pid` 字段存储主业务流程ID，用于标识这是捆绑业务
- `order_id`: 捆绑业务和主业务都关联同一个支付订单ID
- `process_id`: 捆绑业务和主业务都关联同一个业务流程ID

**查询方式**:
- 查询主业务的所有捆绑业务：`WHERE process_pid = {主业务流程ID}`
- 查询订单的所有支付交易：`WHERE order_id = {支付订单ID}`
- 区分主业务和捆绑业务：主业务的 `process_pid = 0`，捆绑业务的 `process_pid > 0`

### 6.6 捆绑业务应用场景

**典型场景**:
1. **用户升级为合伙人**:
   - 主业务：成为合伙人业务（`profile_upgrade_partner`）
   - 捆绑业务：自动创建多个相关业务的支付交易记录，记录用户获得了哪些业务权限

2. **一次性支付多个业务**:
   - 用户支付一个主业务费用
   - 系统自动为其创建多个相关业务的支付交易记录
   - 用于财务统计和业务权限管理

### 6.7 注意事项

1. **金额处理**:
   - 捆绑业务的 `put_amount` 必须为0，因为费用已通过主业务支付
   - 捆绑业务的 `fee` 记录该业务的标准价格，用于统计和展示

2. **事务处理**:
   - 主业务和所有捆绑业务的支付交易记录应在同一事务中创建
   - 确保数据一致性

3. **错误处理**:
   - 如果某个捆绑项目配置不存在或无效，应记录错误日志，但不影响其他捆绑业务的创建
   - 主业务的支付交易记录必须成功创建

---

## 七、业务流程完成逻辑

### 7.1 业务流程完成触发时机

业务流程完成在以下时机触发：
1. 支付完成事件处理时，如果订单状态为已支付
2. 豁免业务完成时（如果业务流程标记为豁免）

### 7.2 业务流程完成通用流程

**通用处理步骤**:
1. **验证业务流程**:
   - 验证业务流程存在且有效
   - 验证业务流程属于当前用户

2. **执行项目特定业务逻辑**:
   - 根据不同项目代码（`project_code`）执行不同的业务逻辑
   - 详见"项目代码业务逻辑"章节

3. **处理豁免情况**:
   - 如果业务流程的 `is_exempt = 1`（豁免），创建豁免类型的支付交易记录
   - 豁免业务的 `put_amount = 0`

4. **触发上级管理合伙人转正**:
   - 如果项目代码在 `PROJECT_ROLE_LEVEL` 映射中，且等级大于普通用户
   - 触发上级管理合伙人转正逻辑

5. **更新业务流程状态**:
   - 更新 `status` 为1（已完成）
   - 记录业务流程日志

### 7.3 项目代码业务逻辑

根据不同项目代码，执行不同的业务逻辑：

#### 7.3.1 profile_upgrade_partner_manager（成为管理合伙人业务资格）

**业务逻辑**:
- 设置用户的 `has_manager_power = 1`（拥有管理权限）
- 设置 `manager_prower_start_time` 为当前日期0点
- 保存用户信息

**触发条件**: 用户完成成为管理合伙人业务资格支付

#### 7.3.2 profile_upgrade_partner（成为合伙人业务）

**业务逻辑**:
- 检查用户当前等级是否低于目标等级
- 如果低于，执行以下操作：
  - 记录旧等级
  - 更新用户等级为合伙人等级
  - 保存用户信息
  - 记录晋升日志
  - **处理捆绑业务**：调用 `createFromProcess` 方法，参数 `isRunMerge = true`，自动创建捆绑业务的支付交易记录

**触发条件**: 用户完成成为合伙人业务支付

#### 7.3.3 profile_register（注册业务）

**业务逻辑**:
- 执行注册相关的业务逻辑
- 更新用户状态
- 生成用户编码等

**触发条件**: 用户完成注册支付

#### 7.3.4 register_become_manager（注册直接成为管理合伙人）

**业务逻辑**:
- 处理注册上级关系
- 设置用户角色等级
- 赋予管理合伙人权限
- 设置KPI结束时间
- 更新用户状态
- 生成用户编码
- 处理三三制逻辑（如果适用）
- 发送通知消息

**触发条件**: 用户完成注册直接成为管理合伙人支付

#### 7.3.5 security_deposit（补缴保证金）

**业务逻辑**:
- 设置用户的 `pay_kpi = 1`（已补缴KPI）
- 保存用户信息

**触发条件**: 用户完成补缴保证金支付

#### 7.3.6 partner_kip_uncompleted_tasks（补缴KPI未完成任务费用）

**业务逻辑**:
- 设置用户的 `pay_kpi = 1`（已补缴KPI）
- 保存用户信息

**触发条件**: 用户完成补缴KPI未完成任务费用支付

#### 7.3.7 其他项目代码

其他项目代码（如GSP相关业务）根据具体业务需求执行相应逻辑。

### 7.4 豁免业务处理

**豁免判断**:
- 检查业务流程的 `is_exempt` 字段
- 如果 `is_exempt = 1`（豁免），执行以下操作：
  - 调用 `createFromProcess` 方法创建支付交易记录
  - 设置支付类型为豁免（`type = 3`）
  - 设置 `put_amount = 0`（实付金额为0）
  - 设置 `pay_type = 4`（支付方式为豁免）

**豁免业务特点**:
- 不需要实际支付
- 但需要记录支付交易流水，用于财务统计
- 用户仍然可以获得业务权限

### 7.5 上级管理合伙人转正逻辑

**触发条件**:
- 项目代码在 `PROJECT_ROLE_LEVEL` 映射中
- 项目对应的角色等级大于普通用户等级（`ROLE_NORMAL`）

**处理逻辑**:
- 调用 `ProfileInfoServices::promoteSubordinate` 方法
- 检查用户的上级管理合伙人
- 如果上级满足转正条件，自动转正

**应用场景**:
- 用户完成成为合伙人业务后，如果其上级管理合伙人满足转正条件，自动转正

---

## 八、数据流转关系

### 5.1 业务流程 → 支付订单 → 支付交易

**完整流程**:
1. 用户创建业务流程（`wcu_user_business_process`）
   - 状态：进行中（status=0）
   - 支付订单ID：0（pay_id=0）

2. 用户生成支付二维码，创建支付订单（`wcu_payment_order`）
   - 状态：未支付（pay_status=0）
   - 关联业务流程ID（process_id）
   - 业务流程的pay_id更新为支付订单ID

3. 用户完成支付，支付网关回调
   - 支付网关调用支付回调接口

4. 更新支付订单状态为"已支付"（pay_status=1）
   - 记录支付时间（pay_time）
   - 更新第三方订单号等信息

5. 触发支付完成事件
   - 传递订单ID和支付金额

6. 事件监听器创建支付交易记录（`wcu_payment_transaction`）
   - 生成支付单号
   - 记录支付金额、币种等信息
   - 关联订单ID和业务流程ID

7. 更新业务流程状态为"已完成"（status=1）
   - 记录业务流程日志

---

### 5.2 退款流程

**完整流程**:
1. 用户或管理员申请退款，创建退款订单（`wcu_order_refund`）
   - 状态：申请中（status=1）
   - 退款状态：未退款（refund_status=0）
   - 关联支付订单ID和支付交易ID

2. 管理员审核退款申请
   - 调用退款审核接口
   - 更新审核状态和审核意见

3. 审核通过，调用支付网关退款接口
   - 根据支付订单的 `order_type` 调用对应的退款接口
   - 传递退款单号、退款金额等信息

4. 更新退款订单状态为"退款成功"（refund_status=1）
   - 记录退款时间（refund_time）

5. 更新支付订单状态为"已退款"（pay_status=2）

6. 记录退款日志（`wcu_order_refund_log`）
   - 记录退款操作信息

---

## 九、注意事项

### 6.1 多租户数据隔离

所有查询都必须包含 `enterprise_id` 条件，确保数据隔离：
- 总平台查询：`enterprise_id = 0`
- 机构查询：`enterprise_id = {机构ID}`
- 避免跨租户数据泄露

### 6.2 金额单位转换

- **支付订单（wcu_payment_order）**: `total_amt` 单位是"分"
- **支付交易（wcu_payment_transaction）**: `fee`、`put_amount` 单位是"元"

**转换规则**:
- 分转元：除以100，保留2位小数
- 元转分：乘以100，取整

### 6.3 事务处理

涉及多表操作的业务逻辑必须使用数据库事务：
- 创建支付订单和更新业务流程应在同一事务中
- 创建支付交易和更新业务流程应在同一事务中
- 退款审核和更新订单状态应在同一事务中
- 确保数据一致性

### 6.4 扩展数据字段

`wcu_payment_order` 表的 `extra_data` 字段存储JSON格式数据，根据 `order_type` 存储不同支付方式的特有字段：

**ICBC支付特有字段**:
- qrcode（支付二维码URL）
- qrcode_msg_id（二维码消息ID）
- pay_msg_id（支付消息ID）
- cust_id（客户ID）
- card_no（卡号，脱敏）
- channel（支付渠道）
- tp_cust_id、tp_order_id、tp_user_id（第三方信息）
- trx_ser_no（交易流水号）
- sub_open_id（子商户OpenID）

**微信支付特有字段**:
- trade_type（交易类型）
- trade_state（交易状态）
- trade_state_desc（交易状态描述）
- openid（用户OpenID）

### 6.5 业务唯一性保证

虽然表结构中没有使用唯一索引，但以下字段需要在应用层保证唯一性：
- `wcu_payment_order.out_trade_no`（商户订单号）
- `wcu_user_business_process.process_order_no`（流程单号）
- `wcu_payment_transaction.payment_number`（支付单号）
- `wcu_order_refund.refund_no`（退款单号）

在创建记录前需要检查是否已存在相同值的记录。

---

## 十、接口汇总

### 客户端API接口

| 接口名称 | 方法 | 功能说明 |
|---------|------|---------|
| 创建业务流程接口 | POST | 创建业务流程 |
| 查询业务流程接口 | GET | 查询业务流程 |
| 检查业务流程状态接口 | POST | 检查业务流程状态 |
| 生成支付二维码接口 | POST | 生成支付二维码 |
| 支付回调接口 | POST | 支付回调（支付网关调用） |
| 查询支付流水列表接口 | GET | 查询支付流水列表 |

### 管理后台接口

| 接口名称 | 方法 | 功能说明 |
|---------|------|---------|
| 支付流水列表查询接口 | GET | 支付流水列表 |
| 支付流水统计接口 | GET | 支付流水统计 |
| 支付订单列表查询接口 | GET | 支付订单列表 |
| 退款申请列表查询接口 | GET | 退款申请列表 |
| 退款审核接口 | POST | 退款审核 |
| 收款主体列表查询接口 | GET | 收款主体列表 |
| 服务业务收费配置列表查询接口 | GET | 服务业务收费配置列表 |

---

## 十一、表字段说明

### 8.1 用户标识字段

所有表中用于标识用户的字段统一使用 `user_id`：
- `wcu_payment_order.user_id`: 支付订单的用户ID
- `wcu_payment_transaction.user_id`: 支付交易的用户ID
- `wcu_order_refund.user_id`: 退款订单的用户ID
- `wcu_user_business_process.user_id`: 业务流程的用户ID

所有 `user_id` 字段都表示用户ID，用于关联用户信息。

---

## 十二、支付体系架构说明

### 9.1 支付体系组成

支付体系由以下核心组件组成：

1. **收款主体（wcu_payment_main）**
   - 定义收款主体（公司）信息
   - 配置支付网关参数（ICBC应用ID、商户ID等）
   - 支持多租户，每个机构可以有自己的收款主体

2. **服务业务收费配置（wcu_service_fee_config）**
   - 定义各种业务服务的收费标准
   - 配置价格、币种、收款主体等
   - 支持多租户，每个机构可以有自己的收费标准

3. **业务流程（wcu_user_business_process）**
   - 记录用户的业务流程状态
   - 关联支付订单，跟踪支付状态
   - 业务流程完成后触发后续业务逻辑

4. **支付订单（wcu_payment_order）**
   - 统一管理所有支付方式的订单
   - 通过 `order_type` 区分支付方式
   - 存储支付网关返回的订单信息

5. **支付交易（wcu_payment_transaction）**
   - 记录实际的支付交易流水
   - 包括收入、支出、豁免、津贴等类型
   - 用于财务统计和对账

6. **退款订单（wcu_order_refund）**
   - 管理退款申请和退款流程
   - 关联支付订单和支付交易
   - 记录退款审核和退款结果

---

### 9.2 业务体系说明

业务体系围绕业务流程展开：

1. **业务流程创建**
   - 用户发起业务需求（如注册、续费等）
   - 系统根据项目代码创建业务流程
   - 业务流程状态初始为"进行中"

2. **支付流程**
   - 用户选择支付方式（ICBC、微信、支付宝）
   - 系统生成支付二维码
   - 用户完成支付
   - 支付网关回调通知支付结果
   - 系统更新订单状态并创建支付交易记录

3. **业务流程完成**
   - 支付完成后，业务流程状态更新为"已完成"
   - 触发后续业务逻辑（如用户状态更新、权限开通等）

4. **退款流程**
   - 用户或管理员申请退款
   - 管理员审核退款申请
   - 审核通过后调用支付网关退款接口
   - 更新退款状态和订单状态

---

### 9.3 明细功能说明

#### 客户端应用明细功能

1. **业务流程管理**
   - 创建业务流程：用户发起业务需求
   - 查询业务流程：查看业务流程状态和支付状态
   - 检查业务流程：检查业务流程是否完成

2. **支付功能**
   - 生成支付二维码：根据业务流程生成支付二维码
   - 支付回调处理：处理支付网关的回调通知
   - 支付流水查询：查询用户的支付交易流水

#### 管理后台明细功能

1. **支付流水管理**
   - 支付流水列表：查询所有用户的支付交易流水
   - 支付流水统计：统计收入、支出、总流水等

2. **支付订单管理**
   - 支付订单列表：查询所有支付订单

3. **退款管理**
   - 退款申请列表：查询退款申请列表
   - 退款审核：审核退款申请并执行退款

4. **配置管理**
   - 收款主体列表：查询收款主体列表
   - 服务业务收费配置列表：查询服务业务收费配置

---

## 十三、字段来源和执行逻辑关系总结

### 13.1 数据流转关系图

```
用户请求
  ↓
业务流程创建（wcu_user_business_process）
  ├─ enterprise_id: 请求属性/配置
  ├─ user_id: 用户身份识别
  ├─ project_id: wcu_service_fee_config.id（根据project_code查询）
  ├─ project_code: 请求参数
  └─ is_exempt: wcu_service_fee_config.is_exempt
  ↓
生成支付二维码
  ↓
支付订单创建（wcu_payment_order）
  ├─ enterprise_id: 请求属性/配置
  ├─ user_id: 业务流程.user_id
  ├─ process_id: 业务流程.id
  ├─ project_id: 业务流程.project_id
  ├─ merge_project_id: wcu_service_fee_config.merge_project_id（从项目配置复制）
  ├─ merchant_id: wcu_payment_main.icbc_mer_id（通过项目配置的payment_main_id关联）
  ├─ app_id: wcu_payment_main.icbc_app_id
  ├─ total_amt: 计算后的金额（分）
  └─ extra_data.qrcode: ICBC接口返回
  ↓
支付回调处理
  ↓
支付订单更新（wcu_payment_order）
  ├─ pay_status: 1（已支付）
  ├─ pay_time: ICBC回调.pay_time
  ├─ third_party_order_id: ICBC回调.order_id
  └─ extra_data: 合并ICBC回调数据
  ↓
支付完成事件触发
  ↓
支付交易记录创建（wcu_payment_transaction）- 主业务
  ├─ user_id: 支付订单.user_id
  ├─ order_id: 支付订单.id
  ├─ process_id: 业务流程.id
  ├─ process_pid: 0（主业务）
  ├─ detail_id: 支付订单.project_id
  ├─ fee: wcu_service_fee_config.price（项目配置价格）
  ├─ put_amount: 支付订单.total_amt（分转元）
  └─ main_*: wcu_payment_main（通过订单的app_id匹配）
  ↓
支付交易记录创建（wcu_payment_transaction）- 捆绑业务
  ├─ user_id: 支付订单.user_id（与主业务相同）
  ├─ order_id: 支付订单.id（与主业务相同）
  ├─ process_id: 业务流程.id（与主业务相同）
  ├─ process_pid: 业务流程.id（标识捆绑业务）
  ├─ detail_id: 捆绑项目配置.id
  ├─ fee: 捆绑项目配置.price
  ├─ put_amount: 0（捆绑业务不收费）
  └─ main_*: 从主业务流程获取
  ↓
业务流程完成（wcu_user_business_process）
  ├─ status: 1（已完成）
  └─ pay_id: 支付订单.id
```

### 13.2 关键字段关联关系

**业务流程 → 支付订单**:
- `wcu_user_business_process.id` → `wcu_payment_order.process_id`
- `wcu_user_business_process.user_id` → `wcu_payment_order.user_id`
- `wcu_user_business_process.project_id` → `wcu_payment_order.project_id`

**支付订单 → 支付交易**:
- `wcu_payment_order.id` → `wcu_payment_transaction.order_id`
- `wcu_payment_order.user_id` → `wcu_payment_transaction.user_id`
- `wcu_payment_order.process_id` → `wcu_payment_transaction.process_id`
- `wcu_payment_order.project_id` → `wcu_payment_transaction.detail_id`（主业务）
- `wcu_payment_order.merge_project_id` → 解析后创建多个 `wcu_payment_transaction.detail_id`（捆绑业务）

**项目配置 → 支付订单**:
- `wcu_service_fee_config.id` → `wcu_payment_order.project_id`
- `wcu_service_fee_config.merge_project_id` → `wcu_payment_order.merge_project_id`
- `wcu_service_fee_config.payment_main_id` → 关联 `wcu_payment_main` → `wcu_payment_order.merchant_id` 和 `app_id`

**收款主体 → 支付订单**:
- `wcu_payment_main.icbc_app_id` → `wcu_payment_order.app_id`
- `wcu_payment_main.icbc_mer_id` → `wcu_payment_order.merchant_id`

**收款主体 → 支付交易**:
- `wcu_payment_main.name` → `wcu_payment_transaction.main_name`
- `wcu_payment_main.icbc_app_id` → `wcu_payment_transaction.main_icbc_app_id`
- `wcu_payment_main.icbc_mer_id` → `wcu_payment_transaction.main_icbc_mer_id`

### 13.3 字段来源查询路径

**获取项目配置信息**:
```
请求参数 project_code
  ↓
查询 wcu_service_fee_config WHERE code = project_code AND enterprise_id = {机构ID}
  ↓
获取项目配置信息
  ├─ id → 用于 project_id
  ├─ price → 用于 fee
  ├─ currency_id → 关联 wcu_currency_rates → 获取币种信息
  ├─ set_currency_id → 关联 wcu_currency_rates → 获取支付币种信息
  ├─ payment_main_id → 关联 wcu_payment_main → 获取收款主体信息
  └─ merge_project_id → 用于捆绑业务
```

**获取收款主体信息**:
```
项目配置 payment_main_id
  ↓
查询 wcu_payment_main WHERE id = payment_main_id AND enterprise_id = {机构ID}
  ↓
获取收款主体信息
  ├─ icbc_app_id → 用于 app_id
  ├─ icbc_mer_id → 用于 merchant_id
  └─ name → 用于 main_name
```

**获取币种信息**:
```
项目配置 currency_id
  ↓
查询 wcu_currency_rates WHERE id = currency_id
  ↓
获取币种信息
  ├─ currency → 用于 currency
  ├─ currency_code → 用于 currency_code
  └─ rate → 用于 currency_rate
```

### 13.4 执行逻辑中的字段流转

**创建业务流程时的字段流转**:
1. 用户请求 → 解析 `project_code`
2. 根据 `project_code` 查询项目配置 → 获取配置ID（作为`project_id`）、`is_exempt` 等
3. 创建业务流程记录 → 保存 `user_id`、`project_id`（项目配置ID）、`project_code` 等

**生成支付二维码时的字段流转**:
1. 业务流程 → 获取 `project_id`
2. 根据 `project_id` 查询项目配置 → 获取 `price`、`payment_main_id`、`merge_project_id` 等
3. 根据 `payment_main_id` 查询收款主体 → 获取 `icbc_app_id`、`icbc_mer_id`
4. 调用ICBC接口 → 传入 `mer_id`、`order_amt` 等
5. ICBC返回 → 获取 `qrcode`、`msg_id` 等
6. 创建支付订单 → 保存所有字段

**支付回调时的字段流转**:
1. ICBC回调 → 解析 `biz_content`
2. 根据 `out_trade_no` 查询订单 → 获取订单信息
3. 更新订单字段 → 从回调数据更新 `pay_time`、`order_id`、`extra_data` 等
4. 触发支付完成事件 → 传递订单ID和金额

**支付完成事件处理时的字段流转**:
1. 事件参数 → 获取订单ID
2. 查询订单 → 获取 `user_id`、`project_id`、`process_id`、`merge_project_id` 等
3. 查询业务流程 → 获取业务流程信息
4. 查询项目配置 → 获取项目详细信息
5. 查询收款主体 → 根据订单的 `app_id` 匹配
6. 创建主业务支付交易 → 从订单、项目配置、收款主体获取字段
7. 处理捆绑业务 → 解析 `merge_project_id`，为每个捆绑项目创建支付交易
8. 完成业务流程 → 更新业务流程状态

---

**文档版本**: v1.0  
**最后更新**: 2025年1月
