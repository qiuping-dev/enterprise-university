# 报名记录管理接口文档

## 接口列表

### 1. 查询报名记录列表（支持分页）

**接口地址：** `GET /v1/registration-record/list`

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| enterpriseId | Long | 否 | 机构ID（总平台可传，普通机构无效） |
| configId | Long | 否 | 报名配置ID |
| configType | String | 否 | 报名类型：system-系统报名，course-课程报名 |
| userId | Long | 否 | 用户ID |
| name | String | 否 | 姓名（模糊搜索） |
| phone | String | 否 | 手机号（模糊搜索） |
| email | String | 否 | 邮箱（模糊搜索） |
| status | Integer | 否 | 状态：0-待审核，1-已通过，2-已拒绝 |
| page | Integer | 否 | 页码，从1开始（默认1） |
| pageSize | Integer | 否 | 每页数量（默认10） |
| enablePagination | Boolean | 否 | 是否启用分页（默认true） |

**响应示例：**

分页模式：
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
        "enterpriseId": 1,
        "configId": 1,
        "configType": "system",
        "userId": 1,
        "name": "张三",
        "phone": "13800138000",
        "email": "zhangsan@example.com",
        "addressProvinceId": 110000,
        "addressCityId": 110100,
        "addressDistrictId": 110101,
        "addressStreetId": null,
        "addressDetail": "某某街道123号",
        "addressFull": "北京市北京市东城区某某街道123号",
        "formData": "{\"age\":25,\"education\":\"本科\"}",
        "status": 0,
        "reviewComment": null,
        "reviewTime": null,
        "createdAt": "2024-01-01T10:00:00",
        "updatedAt": "2024-01-01T10:00:00"
      }
    ]
  }
}
```

非分页模式：
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "enterpriseId": 1,
      "configId": 1,
      "configType": "system",
      "userId": 1,
      "name": "张三",
      "phone": "13800138000",
      "email": "zhangsan@example.com",
      "status": 0,
      "createdAt": "2024-01-01T10:00:00",
      "updatedAt": "2024-01-01T10:00:00"
    }
  ]
}
```

---

### 2. 获取报名记录详情

**接口地址：** `GET /v1/registration-record/{id}`

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 报名记录ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "enterpriseId": 1,
    "configId": 1,
    "configType": "system",
    "userId": 1,
    "name": "张三",
    "phone": "13800138000",
    "email": "zhangsan@example.com",
    "addressProvinceId": 110000,
    "addressCityId": 110100,
    "addressDistrictId": 110101,
    "addressStreetId": null,
    "addressDetail": "某某街道123号",
    "addressFull": "北京市北京市东城区某某街道123号",
    "formData": "{\"age\":25,\"education\":\"本科\"}",
    "status": 0,
    "reviewComment": null,
    "reviewTime": null,
    "createdAt": "2024-01-01T10:00:00",
    "updatedAt": "2024-01-01T10:00:00"
  }
}
```

---

### 3. 创建报名记录

**接口地址：** `POST /v1/registration-record/create`

**请求体：**

```json
{
  "configId": 1,
  "configType": "system",
  "userId": 1,
  "name": "张三",
  "phone": "13800138000",
  "email": "zhangsan@example.com",
  "addressProvinceId": 110000,
  "addressCityId": 110100,
  "addressDistrictId": 110101,
  "addressStreetId": null,
  "addressDetail": "某某街道123号",
  "addressFull": "北京市北京市东城区某某街道123号",
  "formData": "{\"age\":25,\"education\":\"本科\"}",
  "status": 0
}
```

**字段说明：**

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| configId | Long | 是 | 报名配置ID |
| configType | String | 是 | 报名类型：system-系统报名，course-课程报名 |
| userId | Long | 否 | 用户ID（不传则从token获取） |
| name | String | 否 | 姓名 |
| phone | String | 否 | 手机号 |
| email | String | 否 | 邮箱 |
| addressProvinceId | Integer | 否 | 省份ID |
| addressCityId | Integer | 否 | 城市ID |
| addressDistrictId | Integer | 否 | 区县ID |
| addressStreetId | Integer | 否 | 街道ID |
| addressDetail | String | 否 | 详细地址 |
| addressFull | String | 否 | 完整地址 |
| formData | String | 否 | 表单数据（JSON字符串） |
| status | Integer | 否 | 状态：0-待审核，1-已通过，2-已拒绝（默认0） |

**重要说明：机构ID（enterpriseId）的处理逻辑**

**机构ID不是通过请求体传递的，而是从请求的Token中自动获取的。** 具体逻辑如下：

1. **自动获取机制**：
   - 系统会从请求头 `Authorization: Bearer {token}` 中提取token
   - 从token中解析出 `enterpriseId`（机构ID）
   - 如果token中没有或解析失败，则默认为 `0`（表示总平台）

2. **机构ID的来源**：
   ```
   Token中的enterpriseId → 自动提取 → 设置到报名记录的enterpriseId字段
   ```

3. **不同场景的处理**：
   - **普通机构用户**：token中包含该机构的ID（如：enterpriseId=100），报名记录会自动关联到该机构
   - **总平台用户**：token中的enterpriseId=0，报名记录会关联到总平台（enterpriseId=0）
   - **无token或token无效**：默认设置为0（总平台）

4. **为什么不在请求体中传递机构ID**：
   - **安全性**：防止用户伪造机构ID，跨机构创建报名记录
   - **一致性**：确保报名记录与当前登录用户的机构一致
   - **简化接口**：前端无需额外传递机构ID，减少参数冗余

5. **实际使用示例**：
   ```bash
   # 请求示例
   POST /v1/registration-record/create
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...  # token中包含enterpriseId=100
   Content-Type: application/json
   
   {
     "configId": 1,
     "configType": "system",
     "name": "张三",
     "phone": "13800138000"
   }
   
   # 系统会自动从token中提取enterpriseId=100，并设置到报名记录中
   # 返回的报名记录中会包含：enterpriseId: 100
   ```

6. **特殊情况说明**：
   - 如果前端需要为其他机构创建报名记录（仅限总平台用户），当前实现不支持
   - 如需支持，需要修改代码逻辑，允许总平台用户在请求体中传递enterpriseId参数

**响应示例：**

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "enterpriseId": 1,
    "configId": 1,
    "configType": "system",
    "userId": 1,
    "name": "张三",
    "phone": "13800138000",
    "email": "zhangsan@example.com",
    "status": 0,
    "createdAt": "2024-01-01T10:00:00",
    "updatedAt": "2024-01-01T10:00:00"
  }
}
```

---

### 4. 更新报名记录

**接口地址：** `POST /v1/registration-record/update`

**请求体：**

```json
{
  "id": 1,
  "name": "张三（已更新）",
  "phone": "13900139000",
  "status": 1,
  "reviewComment": "审核通过"
}
```

**字段说明：**

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 报名记录ID |
| configId | Long | 否 | 报名配置ID |
| configType | String | 否 | 报名类型 |
| userId | Long | 否 | 用户ID |
| name | String | 否 | 姓名 |
| phone | String | 否 | 手机号 |
| email | String | 否 | 邮箱 |
| addressProvinceId | Integer | 否 | 省份ID |
| addressCityId | Integer | 否 | 城市ID |
| addressDistrictId | Integer | 否 | 区县ID |
| addressStreetId | Integer | 否 | 街道ID |
| addressDetail | String | 否 | 详细地址 |
| addressFull | String | 否 | 完整地址 |
| formData | String | 否 | 表单数据（JSON字符串） |
| status | Integer | 否 | 状态：0-待审核，1-已通过，2-已拒绝 |
| reviewComment | String | 否 | 审核意见 |

**响应示例：**

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "enterpriseId": 1,
    "configId": 1,
    "configType": "system",
    "userId": 1,
    "name": "张三（已更新）",
    "phone": "13900139000",
    "email": "zhangsan@example.com",
    "status": 1,
    "reviewComment": "审核通过",
    "reviewTime": "2024-01-02T10:00:00",
    "createdAt": "2024-01-01T10:00:00",
    "updatedAt": "2024-01-02T10:00:00"
  }
}
```

---

### 5. 删除报名记录

**接口地址：** `DELETE /v1/registration-record/{id}`

**路径参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 是 | 报名记录ID |

**响应示例：**

```json
{
  "code": 200,
  "message": "success",
  "data": null
}
```

---

## 测试数据

### 测试用例1：创建系统报名记录

**请求：**
```bash
POST http://localhost:8080/v1/registration-record/create
Content-Type: application/json
Authorization: Bearer {token}

{
  "configId": 1,
  "configType": "system",
  "name": "张三",
  "phone": "13800138000",
  "email": "zhangsan@example.com",
  "addressProvinceId": 110000,
  "addressCityId": 110100,
  "addressDistrictId": 110101,
  "addressDetail": "某某街道123号",
  "addressFull": "北京市北京市东城区某某街道123号",
  "formData": "{\"age\":25,\"education\":\"本科\",\"workExperience\":\"3年\"}",
  "status": 0
}
```

### 测试用例2：创建课程报名记录

**请求：**
```bash
POST http://localhost:8080/v1/registration-record/create
Content-Type: application/json
Authorization: Bearer {token}

{
  "configId": 2,
  "configType": "course",
  "name": "李四",
  "phone": "13900139000",
  "email": "lisi@example.com",
  "addressProvinceId": 310000,
  "addressCityId": 310100,
  "addressDistrictId": 310101,
  "addressDetail": "某某路456号",
  "addressFull": "上海市上海市黄浦区某某路456号",
  "formData": "{\"courseName\":\"Java开发课程\",\"expectedStartDate\":\"2024-02-01\"}",
  "status": 0
}
```

### 测试用例3：查询报名记录列表（分页）

**请求：**
```bash
GET http://localhost:8080/v1/registration-record/list?page=1&pageSize=10&configType=system&status=0
Authorization: Bearer {token}
```

### 测试用例4：查询报名记录列表（不分页）

**请求：**
```bash
GET http://localhost:8080/v1/registration-record/list?enablePagination=false&configType=system
Authorization: Bearer {token}
```

### 测试用例5：根据姓名模糊搜索

**请求：**
```bash
GET http://localhost:8080/v1/registration-record/list?name=张&page=1&pageSize=10
Authorization: Bearer {token}
```

### 测试用例6：根据手机号搜索

**请求：**
```bash
GET http://localhost:8080/v1/registration-record/list?phone=13800138000
Authorization: Bearer {token}
```

### 测试用例7：获取报名记录详情

**请求：**
```bash
GET http://localhost:8080/v1/registration-record/1
Authorization: Bearer {token}
```

### 测试用例8：更新报名记录（审核通过）

**请求：**
```bash
POST http://localhost:8080/v1/registration-record/update
Content-Type: application/json
Authorization: Bearer {token}

{
  "id": 1,
  "status": 1,
  "reviewComment": "审核通过，符合报名条件"
}
```

### 测试用例9：更新报名记录（审核拒绝）

**请求：**
```bash
POST http://localhost:8080/v1/registration-record/update
Content-Type: application/json
Authorization: Bearer {token}

{
  "id": 2,
  "status": 2,
  "reviewComment": "不符合报名条件，缺少必要材料"
}
```

### 测试用例10：删除报名记录

**请求：**
```bash
DELETE http://localhost:8080/v1/registration-record/1
Authorization: Bearer {token}
```

---

## 权限说明

1. **总平台用户（enterpriseId = 0）**：
   - 可以查询所有机构的报名记录
   - 可以指定enterpriseId参数查询特定机构
   - 可以操作所有机构的报名记录

2. **普通机构用户（enterpriseId != 0）**：
   - 只能查询本机构的报名记录
   - enterpriseId参数无效，强制使用token中的enterpriseId
   - 只能操作本机构的报名记录

---

## 状态说明

- **0 - 待审核**：报名记录已创建，等待审核
- **1 - 已通过**：审核通过，报名成功
- **2 - 已拒绝**：审核拒绝，报名失败

---

## 机构ID（enterpriseId）详细说明

### 当前实现机制

**机构ID不是通过请求体传递的，而是从请求的Token中自动获取的。**

### 1. 获取流程

```
请求 → Token解析 → 提取enterpriseId → 设置到报名记录
```

具体代码逻辑（参考 `RegistrationRecordController.createRegistrationRecord` 方法）：

```java
// 从token中获取enterpriseId和userId
Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
Long userId = tokenUtil.getUserId(httpRequest);

// 创建新记录
RegistrationRecord record = new RegistrationRecord();
record.setEnterpriseId(enterpriseId != null ? enterpriseId : 0L);
```

### 2. 不同场景的处理

| 场景 | Token中的enterpriseId | 实际设置的enterpriseId | 说明 |
|------|----------------------|----------------------|------|
| 普通机构用户 | 100 | 100 | 报名记录关联到该机构 |
| 总平台用户 | 0 | 0 | 报名记录关联到总平台 |
| Token无效/缺失 | null | 0 | 默认关联到总平台 |

### 3. 为什么不在请求体中传递机构ID？

**安全性考虑**：
- 防止用户伪造机构ID，跨机构创建报名记录
- 确保报名记录与当前登录用户的机构一致
- 避免权限绕过问题

**一致性考虑**：
- 报名记录必须属于当前登录用户所在的机构
- 简化前端调用，无需额外传递机构ID
- 减少参数冗余和错误可能性

### 4. Token中的机构ID来源

Token是在用户登录时生成的，其中包含了用户的机构信息：

```java
// Token中包含的信息示例
{
  "userId": "123",
  "phoneNumber": "13800138000",
  "email": "user@example.com",
  "enterpriseId": "100"  // 机构ID
}
```

### 5. 实际使用示例

**场景1：普通机构用户创建报名**

```bash
# 请求
POST /v1/registration-record/create
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
# Token中包含: enterpriseId = 100

Content-Type: application/json
{
  "configId": 1,
  "configType": "system",
  "name": "张三",
  "phone": "13800138000"
}

# 系统处理流程：
# 1. 从Token中提取 enterpriseId = 100
# 2. 创建报名记录，设置 enterpriseId = 100
# 3. 返回的报名记录中包含：enterpriseId: 100
```

**场景2：总平台用户创建报名**

```bash
# 请求
POST /v1/registration-record/create
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
# Token中包含: enterpriseId = 0

Content-Type: application/json
{
  "configId": 1,
  "configType": "system",
  "name": "李四",
  "phone": "13900139000"
}

# 系统处理流程：
# 1. 从Token中提取 enterpriseId = 0
# 2. 创建报名记录，设置 enterpriseId = 0
# 3. 返回的报名记录中包含：enterpriseId: 0
```

### 6. 特殊情况说明

**当前限制**：
- 总平台用户无法在创建报名时为其他机构指定机构ID
- 如果需要支持，需要修改代码逻辑

**如果需要支持总平台为其他机构创建报名**，可以考虑以下方案：

**方案1：允许总平台用户在请求体中传递enterpriseId**
```java
// 伪代码示例
if (enterpriseIdFromToken == 0 && request.getEnterpriseId() != null) {
    // 总平台用户，允许指定机构ID
    record.setEnterpriseId(request.getEnterpriseId());
} else {
    // 普通机构用户，强制使用token中的机构ID
    record.setEnterpriseId(enterpriseIdFromToken);
}
```

**方案2：通过configId关联机构**
- 报名配置（RegistrationConfig）中已经包含enterpriseId
- 可以通过configId查询配置，获取对应的机构ID
- 但当前实现优先使用token中的机构ID

### 7. 查询时的机构ID处理

查询接口也遵循相同的权限控制逻辑：

- **总平台用户（enterpriseId = 0）**：
  - 可以查询所有机构的报名记录
  - 可以通过`enterpriseId`参数指定查询特定机构
  - 不传`enterpriseId`参数则查询所有机构

- **普通机构用户（enterpriseId != 0）**：
  - 只能查询本机构的报名记录
  - `enterpriseId`参数无效，强制使用token中的机构ID

---

## 注意事项

1. 创建报名记录时，`configId`和`configType`为必填字段
2. **机构ID（enterpriseId）不需要在请求体中传递，会自动从Token中获取**
3. 更新报名记录时，只有提供的字段会被更新
4. 当状态更新为1（已通过）或2（已拒绝）时，系统会自动设置`reviewTime`
5. `formData`字段存储JSON格式的字符串，包含所有自定义字段的键值对
6. 地址字段关联`wcu_region`表，使用region表的id字段
7. 用户ID（userId）可以从Token中获取，也可以在请求体中传递（请求体优先）

