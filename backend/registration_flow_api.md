# 报名表单业务流程接口调用说明

本文档详细说明报名表单的两个核心业务流程及其对应的接口调用。

---

## 一、机构端：配置报名表单

### 业务流程概述

机构管理员在后台配置报名表单，包括：
1. 启用/禁用报名功能
2. 配置表单字段（添加、编辑、删除、排序）
3. 设置字段属性（类型、是否必填、占位符、选项等）
4. 实时预览表单效果

### 涉及的数据表

- `wcu_registration_config` - 报名配置表
  - 存储机构配置的报名表单结构
  - 包含字段配置（JSON格式）

### 需要调用的接口

#### 1. 获取报名配置

**接口地址：** `GET /v1/registration-config/{configType}`

**说明：** 根据报名类型（system/course）获取当前机构的报名配置

**请求示例：**
```bash
GET /v1/registration-config/system
Authorization: Bearer {token}
```

**响应示例：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "enterpriseId": 100,
    "configType": "system",
    "name": "系统报名",
    "enabled": 1,
    "fieldsConfig": "[{\"id\":\"1\",\"label\":\"姓名\",\"type\":\"text\",\"required\":true,\"placeholder\":\"请输入姓名\"},{\"id\":\"2\",\"label\":\"手机号\",\"type\":\"phone\",\"required\":true,\"placeholder\":\"请输入手机号\"},{\"id\":\"3\",\"label\":\"邮箱\",\"type\":\"email\",\"required\":false,\"placeholder\":\"请输入邮箱地址\"}]",
    "createdAt": "2024-01-01T10:00:00",
    "updatedAt": "2024-01-01T10:00:00"
  }
}
```

**字段说明：**
- `fieldsConfig`: JSON字符串，存储FormField数组
- `enabled`: 1-启用，0-禁用

---

#### 2. 保存报名配置

**接口地址：** `POST /v1/registration-config/save`

**说明：** 保存或更新报名配置（包括启用状态和字段配置）

**请求体：**
```json
{
  "id": 1,
  "configType": "system",
  "name": "系统报名",
  "enabled": 1,
  "fieldsConfig": "[{\"id\":\"1\",\"label\":\"姓名\",\"type\":\"text\",\"required\":true,\"placeholder\":\"请输入姓名\"},{\"id\":\"2\",\"label\":\"手机号\",\"type\":\"phone\",\"required\":true,\"placeholder\":\"请输入手机号\"},{\"id\":\"3\",\"label\":\"邮箱\",\"type\":\"email\",\"required\":false,\"placeholder\":\"请输入邮箱地址\"}]"
}
```

**字段说明：**

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| id | Long | 否 | 配置ID（更新时必填，新增时不传） |
| configType | String | 是 | 配置类型：system-系统报名，course-课程报名 |
| name | String | 是 | 配置名称 |
| enabled | Integer | 是 | 是否启用：1-启用，0-禁用 |
| fieldsConfig | String | 是 | 字段配置（JSON字符串） |

**fieldsConfig JSON格式说明：**
```json
[
  {
    "id": "1",
    "label": "姓名",
    "type": "text",
    "required": true,
    "placeholder": "请输入姓名"
  },
  {
    "id": "2",
    "label": "手机号",
    "type": "phone",
    "required": true,
    "placeholder": "请输入手机号"
  },
  {
    "id": "3",
    "label": "性别",
    "type": "radio",
    "required": true,
    "options": ["男", "女"]
  },
  {
    "id": "4",
    "label": "兴趣爱好",
    "type": "checkbox",
    "required": false,
    "options": ["篮球", "足球", "绘画"]
  }
]
```

**字段类型（type）可选值：**
- `text` - 单行文本
- `textarea` - 多行文本
- `number` - 数字
- `email` - 邮箱
- `phone` - 电话
- `select` - 下拉选择
- `radio` - 单选
- `checkbox` - 多选
- `date` - 日期

**响应示例：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "enterpriseId": 100,
    "configType": "system",
    "name": "系统报名",
    "enabled": 1,
    "fieldsConfig": "[...]",
    "createdAt": "2024-01-01T10:00:00",
    "updatedAt": "2024-01-02T10:00:00"
  }
}
```

---

### 机构端操作流程

1. **页面加载时**
   - 调用 `GET /v1/registration-config/system` 获取系统报名配置
   - 调用 `GET /v1/registration-config/course` 获取课程报名配置
   - 解析 `fieldsConfig` JSON字符串，渲染字段列表

2. **切换报名类型标签**
   - 切换 `system` 和 `course` 标签
   - 显示对应类型的配置和预览

3. **启用/禁用报名功能**
   - 修改 `enabled` 字段（1或0）
   - 调用 `POST /v1/registration-config/save` 保存配置

4. **添加字段**
   - 打开字段编辑器弹窗
   - 配置字段属性（标签、类型、是否必填、占位符、选项等）
   - 点击保存后，更新 `fieldsConfig` 数组
   - 调用 `POST /v1/registration-config/save` 保存配置

5. **编辑字段**
   - 点击字段的"编辑"按钮
   - 打开字段编辑器弹窗，显示当前字段配置
   - 修改字段属性
   - 点击保存后，更新 `fieldsConfig` 数组中的对应字段
   - 调用 `POST /v1/registration-config/save` 保存配置

6. **删除字段**
   - 点击字段的"删除"按钮
   - 确认后，从 `fieldsConfig` 数组中移除该字段
   - 调用 `POST /v1/registration-config/save` 保存配置

7. **字段排序**
   - 点击"上移"或"下移"按钮
   - 调整 `fieldsConfig` 数组中字段的顺序
   - 调用 `POST /v1/registration-config/save` 保存配置

8. **实时预览**
   - 右侧预览区域根据 `fieldsConfig` 实时渲染表单
   - 预览中的"提交报名"按钮仅用于预览，不实际提交

---

## 二、用户端：填写并提交报名表单

### 业务流程概述

用户在用户端填写报名表单并提交，包括：
1. 获取报名表单配置
2. 根据配置动态渲染表单
3. 填写表单数据
4. 提交报名记录

### 涉及的数据表

- `wcu_registration_config` - 报名配置表（读取）
- `wcu_registration_record` - 报名记录表（写入）

### 需要调用的接口

#### 1. 获取报名表单配置（公开接口）

**接口地址：** `GET /v1/registration-config/public/{configType}`

**说明：** 获取指定类型的报名表单配置（公开接口，无需登录）

**请求示例：**
```bash
GET /v1/registration-config/public/system?enterpriseId=100
```

**请求参数：**

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| enterpriseId | Long | 是 | 机构ID |
| configType | String | 是 | 报名类型：system-系统报名，course-课程报名 |

**响应示例：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "enterpriseId": 100,
    "configType": "system",
    "name": "系统报名",
    "enabled": 1,
    "fieldsConfig": "[{\"id\":\"1\",\"label\":\"姓名\",\"type\":\"text\",\"required\":true,\"placeholder\":\"请输入姓名\"},{\"id\":\"2\",\"label\":\"手机号\",\"type\":\"phone\",\"required\":true,\"placeholder\":\"请输入手机号\"},{\"id\":\"3\",\"label\":\"邮箱\",\"type\":\"email\",\"required\":false,\"placeholder\":\"请输入邮箱地址\"}]"
  }
}
```

**说明：**
- 如果 `enabled = 0`，表示报名功能已禁用，前端应提示"报名功能暂未开放"
- 如果配置不存在，返回404，前端应提示"报名配置不存在"

---

#### 2. 提交报名记录

**接口地址：** `POST /v1/registration-record/create`

**说明：** 用户填写表单后提交报名记录

**请求体：**
```json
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
  "formData": "{\"age\":25,\"education\":\"本科\",\"gender\":\"男\",\"hobbies\":[\"篮球\",\"足球\"]}",
  "status": 0
}
```

**字段说明：**

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| configId | Long | 是 | 报名配置ID（从配置接口获取） |
| configType | String | 是 | 报名类型：system-系统报名，course-课程报名 |
| name | String | 否 | 姓名（如果配置中有姓名字段且必填，则必填） |
| phone | String | 否 | 手机号（如果配置中有手机号字段且必填，则必填） |
| email | String | 否 | 邮箱 |
| addressProvinceId | Integer | 否 | 省份ID |
| addressCityId | Integer | 否 | 城市ID |
| addressDistrictId | Integer | 否 | 区县ID |
| addressStreetId | Integer | 否 | 街道ID |
| addressDetail | String | 否 | 详细地址 |
| addressFull | String | 否 | 完整地址 |
| formData | String | 是 | 表单数据（JSON字符串），包含所有自定义字段的值 |
| status | Integer | 否 | 状态：0-待审核（默认） |

**formData JSON格式说明：**

`formData` 是一个JSON字符串，包含所有表单字段的值。字段名对应配置中的字段ID。

```json
{
  "1": "张三",           // 字段ID为"1"的姓名字段
  "2": "13800138000",    // 字段ID为"2"的手机号字段
  "3": "zhangsan@example.com",  // 字段ID为"3"的邮箱字段
  "4": "男",             // 字段ID为"4"的性别单选字段
  "5": ["篮球", "足球"]   // 字段ID为"5"的兴趣爱好多选字段
}
```

**响应示例：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "enterpriseId": 100,
    "configId": 1,
    "configType": "system",
    "userId": 123,
    "name": "张三",
    "phone": "13800138000",
    "email": "zhangsan@example.com",
    "formData": "{\"1\":\"张三\",\"2\":\"13800138000\",\"3\":\"zhangsan@example.com\"}",
    "status": 0,
    "createdAt": "2024-01-01T10:00:00",
    "updatedAt": "2024-01-01T10:00:00"
  }
}
```

---

### 用户端操作流程

1. **页面加载时**
   - 从URL参数或上下文获取 `enterpriseId` 和 `configType`
   - 调用 `GET /v1/registration-config/public/{configType}?enterpriseId={enterpriseId}` 获取报名配置
   - 检查 `enabled` 字段：
     - 如果 `enabled = 0`，显示"报名功能暂未开放"提示
     - 如果 `enabled = 1`，继续下一步

2. **解析并渲染表单**
   - 解析 `fieldsConfig` JSON字符串，得到字段数组
   - 根据字段类型动态渲染对应的表单组件：
     - `text` → TextInput
     - `textarea` → Textarea
     - `number` → NumberInput
     - `email` → TextInput (type="email")
     - `phone` → TextInput (type="tel")
     - `select` → Select
     - `radio` → Radio.Group
     - `checkbox` → Checkbox.Group
     - `date` → DateInput
   - 根据 `required` 字段显示必填标识（*）
   - 根据 `placeholder` 设置占位符文本
   - 根据 `options` 设置选项（select/radio/checkbox）

3. **用户填写表单**
   - 用户在各个字段中输入数据
   - 前端实时验证必填字段
   - 前端验证字段格式（邮箱、手机号等）

4. **提交表单**
   - 用户点击"提交报名"按钮
   - 前端验证所有必填字段是否已填写
   - 收集表单数据，构建 `formData` JSON对象：
     ```javascript
     const formData = {};
     fields.forEach(field => {
       const value = formValues[field.id];
       if (value !== undefined && value !== null && value !== '') {
         formData[field.id] = value;
       }
     });
     ```
   - 提取基础字段（name、phone、email）到请求体顶层
   - 调用 `POST /v1/registration-record/create` 提交报名记录
   - 显示提交成功/失败提示

5. **提交成功后的处理**
   - 显示成功提示："报名提交成功，请等待审核"
   - 可以跳转到"我的报名"页面查看报名记录
   - 或者清空表单，允许继续报名

---

## 三、完整数据流转图

```
┌─────────────────────────────────────────────────────────────┐
│                    机构端：配置表单                          │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ 1. 配置字段
                            ▼
        ┌───────────────────────────────────────┐
        │  POST /v1/registration-config/save   │
        │  {                                    │
        │    configType: "system",              │
        │    enabled: 1,                        │
        │    fieldsConfig: "[{...}]"            │
        │  }                                     │
        └───────────────────────────────────────┘
                            │
                            │ 保存到数据库
                            ▼
        ┌───────────────────────────────────────┐
        │    wcu_registration_config 表         │
        │  {                                    │
        │    id: 1,                             │
        │    enterpriseId: 100,                 │
        │    configType: "system",              │
        │    enabled: 1,                        │
        │    fieldsConfig: "[{...}]"            │
        │  }                                     │
        └───────────────────────────────────────┘
                            │
                            │ 2. 用户访问报名页面
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    用户端：填写表单                          │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ 3. 获取配置
                            ▼
        ┌───────────────────────────────────────┐
        │ GET /v1/registration-config/public/   │
        │        system?enterpriseId=100        │
        └───────────────────────────────────────┘
                            │
                            │ 返回配置
                            ▼
        ┌───────────────────────────────────────┐
        │  解析 fieldsConfig，渲染表单组件      │
        │  - 姓名（必填）                       │
        │  - 手机号（必填）                     │
        │  - 邮箱（选填）                       │
        └───────────────────────────────────────┘
                            │
                            │ 4. 用户填写并提交
                            ▼
        ┌───────────────────────────────────────┐
        │  POST /v1/registration-record/create │
        │  {                                    │
        │    configId: 1,                       │
        │    configType: "system",              │
        │    name: "张三",                       │
        │    phone: "13800138000",              │
        │    email: "zhangsan@example.com",    │
        │    formData: "{\"1\":\"张三\",...}"  │
        │  }                                     │
        └───────────────────────────────────────┘
                            │
                            │ 保存到数据库
                            ▼
        ┌───────────────────────────────────────┐
        │    wcu_registration_record 表          │
        │  {                                    │
        │    id: 1,                             │
        │    enterpriseId: 100,                 │
        │    configId: 1,                        │
        │    configType: "system",               │
        │    userId: 123,                        │
        │    name: "张三",                       │
        │    phone: "13800138000",               │
        │    email: "zhangsan@example.com",     │
        │    formData: "{\"1\":\"张三\",...}"  │
        │    status: 0                          │
        │  }                                     │
        └───────────────────────────────────────┘
```

---

## 四、关键注意事项

### 1. 机构ID的处理

- **机构端**：机构ID从Token中自动获取，无需在请求中传递
- **用户端**：机构ID需要从URL参数、页面上下文或企业信息中获取，并在获取配置时传递

### 2. 字段ID的映射

- 配置中的字段ID（如"1"、"2"）用于在 `formData` 中标识字段值
- 字段ID在配置保存时生成，建议使用时间戳或UUID确保唯一性

### 3. 表单数据格式

- `formData` 是JSON字符串，不是JSON对象
- 字段值类型：
  - 文本类型：字符串
  - 数字类型：数字或字符串
  - 单选：字符串
  - 多选：字符串数组
  - 日期：字符串（ISO格式）

### 4. 必填字段验证

- 前端必须验证必填字段
- 后端也应该验证必填字段，确保数据完整性

### 5. 报名功能启用状态

- 用户端获取配置时，必须检查 `enabled` 字段
- 如果 `enabled = 0`，应提示用户"报名功能暂未开放"

### 6. 地址字段处理

- 地址字段（provinceId、cityId等）是特殊字段，有专门的数据库列
- 如果表单中有地址选择器，应同时填充地址相关字段和 `formData`

---

## 五、接口调用时序图

### 机构端配置流程

```
机构管理员
    │
    ├─→ 1. GET /v1/registration-config/system
    │       └─→ 返回配置（如果存在）
    │
    ├─→ 2. 修改配置（添加/编辑/删除字段）
    │
    └─→ 3. POST /v1/registration-config/save
            └─→ 保存配置到数据库
```

### 用户端报名流程

```
用户
    │
    ├─→ 1. GET /v1/registration-config/public/system?enterpriseId=100
    │       └─→ 返回配置（检查enabled）
    │
    ├─→ 2. 解析fieldsConfig，渲染表单
    │
    ├─→ 3. 用户填写表单
    │
    └─→ 4. POST /v1/registration-record/create
            └─→ 创建报名记录
```

---

## 六、错误处理

### 机构端错误场景

1. **配置不存在**
   - 首次配置时，`id` 不传，创建新配置
   - 更新时，`id` 必传，如果不存在返回404

2. **字段配置格式错误**
   - `fieldsConfig` 必须是有效的JSON字符串
   - 字段数组中的每个字段必须包含必要属性

### 用户端错误场景

1. **报名功能未启用**
   - `enabled = 0`，前端提示"报名功能暂未开放"

2. **配置不存在**
   - 返回404，前端提示"报名配置不存在"

3. **必填字段未填写**
   - 前端验证失败，提示用户填写必填字段
   - 后端验证失败，返回400错误

4. **提交失败**
   - 网络错误：提示"网络错误，请重试"
   - 服务器错误：提示"提交失败，请稍后重试"

---

## 七、测试用例

### 机构端测试

1. **创建系统报名配置**
   ```bash
   POST /v1/registration-config/save
   {
     "configType": "system",
     "name": "系统报名",
     "enabled": 1,
     "fieldsConfig": "[{\"id\":\"1\",\"label\":\"姓名\",\"type\":\"text\",\"required\":true}]"
   }
   ```

2. **更新配置（添加字段）**
   ```bash
   POST /v1/registration-config/save
   {
     "id": 1,
     "configType": "system",
     "name": "系统报名",
     "enabled": 1,
     "fieldsConfig": "[{\"id\":\"1\",\"label\":\"姓名\",\"type\":\"text\",\"required\":true},{\"id\":\"2\",\"label\":\"手机号\",\"type\":\"phone\",\"required\":true}]"
   }
   ```

3. **禁用报名功能**
   ```bash
   POST /v1/registration-config/save
   {
     "id": 1,
     "configType": "system",
     "name": "系统报名",
     "enabled": 0,
     "fieldsConfig": "[...]"
   }
   ```

### 用户端测试

1. **获取报名配置**
   ```bash
   GET /v1/registration-config/public/system?enterpriseId=100
   ```

2. **提交报名记录**
   ```bash
   POST /v1/registration-record/create
   {
     "configId": 1,
     "configType": "system",
     "name": "张三",
     "phone": "13800138000",
     "formData": "{\"1\":\"张三\",\"2\":\"13800138000\"}"
   }
   ```

---

## 总结

1. **机构端**：通过 `RegistrationConfig` 接口管理报名表单配置
2. **用户端**：通过公开接口获取配置，通过 `RegistrationRecord` 接口提交报名记录
3. **数据流转**：配置 → 表单渲染 → 用户填写 → 提交记录
4. **关键点**：字段配置存储在JSON中，表单数据也存储在JSON中，需要正确解析和构建






