# 题库系统开发文档

> 本文档整合了题库系统的所有开发文档，包括接口清单、实现总结、文件清单、数据模型说明等。

## ⚠️ 重要提示

**所有接口都需要加上 `/api` 前缀！**

由于 `application.yml` 中配置了 `context-path: /api`，所以实际的接口路径是：
- **基础URL**: `http://localhost:8081/api`
- **完整路径**: `http://localhost:8081/api/question-banks`

文档中列出的接口路径（如 `/question-banks`）是相对路径，实际访问时需要加上 `/api` 前缀。

---

## 目录

1. [API接口清单](#一api接口清单)
   - [题库接口](#题库接口)
   - [题目接口](#题目接口)
2. [实现总结](#二实现总结)
3. [文件清单](#三文件清单)
4. [数据模型说明](#四数据模型说明)
5. [业务逻辑说明](#五业务逻辑说明)
6. [注意事项](#六注意事项)
7. [接口调用流程示例](#七接口调用流程示例)
8. [数据库表映射](#八数据库表映射)

---

## 一、API接口清单

### 题库接口

#### 1. 创建或更新题库
- **接口路径**: `POST /api/question-banks/save`（已测试）
- **完整URL**: `http://localhost:8081/api/question-banks/save`
- **功能说明**: 创建或更新题库（带id为更新，不带id为新增）
- **请求参数**:
  ```json
  {
    "id": 1,                      // 可选：题库ID（更新时必填）
    "courseChapterId": 1,         // 必填：课程章节ID（对应wcu_course_chapter表的id）
    "name": "Java基础题库",       // 必填：题库名称
    "description": "题库描述"     // 可选：题库描述
  }
  ```
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "id": 1,
      "courseChapterId": 1,
      "name": "Java基础题库",
      "description": "题库描述",
      "createdAt": "2025-01-01T00:00:00",
      "updatedAt": "2025-01-01T00:00:00"
    }
  }
  ```
- **Controller**: `QuestionBankController.saveQuestionBank()`
- **功能说明**:
  - **新增**：不传 `id`，系统自动创建
  - **修改**：传 `id`，系统更新对应记录
  - 自动验证课程章节是否存在
  - 自动设置时间戳（`created_at` 和 `updated_at`）
  - **校验同一课程节点中不能出现同名的题库**
- **业务逻辑**:
  - **新增时**：
    - 验证课程章节ID是否存在
    - 验证题库名称不能为空
    - 校验同一课程节点下不能存在同名题库（名称精确匹配，区分大小写）
    - 自动去除题库名称首尾空格
  - **更新时**：
    - 支持部分字段更新（只更新提供的字段）
    - 如果更新 `courseChapterId`，会验证新的章节是否存在
    - 如果更新 `name` 或 `courseChapterId`，会校验同一课程节点下不能存在同名题库（排除当前记录本身）
    - 自动去除题库名称首尾空格
- **错误响应示例**:
  ```json
  {
    "code": 400,
    "message": "该课程节点下已存在同名题库: Java基础题库",
    "data": null
  }
  ```

#### 2. 根据ID查询题库
- **接口路径**: `GET /api/question-banks/{id}`（已测试）
- **完整URL**: `http://localhost:8081/api/question-banks/{id}`
- **功能说明**: 根据ID查询单个题库详情
- **路径参数**:
  - `id`: 题库ID
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "id": 1,
      "courseChapterId": 1,
      "name": "Java基础题库",
      "description": "题库描述",
      "createdAt": "2025-01-01T00:00:00",
      "updatedAt": "2025-01-01T00:00:00"
    }
  }
  ```
- **Controller**: `QuestionBankController.getQuestionBank()`
- **业务逻辑**:
  - 自动过滤已删除的记录（`deleted_at IS NULL`）
  - 如果记录已删除，返回404错误

#### 4. 查询题库列表
- **接口路径**: `GET /api/question-banks`（已测试）
- **完整URL**: `http://localhost:8081/api/question-banks`
- **功能说明**: 根据课程章节ID查询题库列表，支持关键词搜索
- **请求参数**:
  - `courseChapterId`（必填）: 课程章节ID
  - `keyword`（可选）: 搜索关键词，支持题库名称的模糊搜索
- **请求示例**:
  ```
  # 查询指定章节的所有题库
  GET /api/question-banks?courseChapterId=1
  
  # 根据关键词搜索题库
  GET /api/question-banks?courseChapterId=1&keyword=Java
  ```
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": [
      {
        "id": 1,
        "courseChapterId": 1,
        "name": "Java基础题库",
        "description": "题库描述",
        "createdAt": "2025-01-01T00:00:00",
        "updatedAt": "2025-01-01T00:00:00"
      }
    ]
  }
  ```
- **Controller**: `QuestionBankController.getQuestionBanks()`
- **业务逻辑**:
  - 如果提供 `keyword`，根据题库名称进行模糊匹配
  - 如果不提供 `keyword`，返回该章节下的所有题库
  - 自动过滤已删除的记录（`deleted_at IS NULL`）

#### 4. 删除题库（软删除）
- **接口路径**: `DELETE /api/question-banks/{id}`（已测试）
- **完整URL**: `http://localhost:8081/api/question-banks/{id}`
- **功能说明**: 删除指定ID的题库（软删除：设置 `deleted_at` 字段，级联软删除所有题目）
- **路径参数**:
  - `id`: 题库ID
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": null
  }
  ```
- **Controller**: `QuestionBankController.deleteQuestionBank()`
- **业务逻辑**:
  - 软删除：设置 `deleted_at` 字段为当前时间
  - 删除题库时，会自动软删除该题库下的所有题目（设置题目的 `deleted_at` 字段）
  - 使用事务保证数据一致性
  - 删除后的记录不会在查询接口中显示（已过滤），
  - 可以通过更新接口恢复已删除的记录（更新时会自动清除 `deleted_at` 字段）

---

### 题目接口

#### 5. 创建或更新题目
- **接口路径**: `POST /api/questions/save`（已测试）
- **完整URL**: `http://localhost:8081/api/questions/save`
- **功能说明**: 创建或更新题目（带id为更新，不带id为新增）
- **请求参数**:
  ```json
  {
    "id": 1,                        // 可选：题目ID（更新时必填）
    "bankId": 1,                    // 必填：所属题库ID
    "type": 0,                      // 必填：题型（0=单选, 1=多选, 2=判断, 3=填空, 4=简答题）
    "stem": "Java中哪个关键字用于继承？",  // 必填：题干
    "options": "[{\"content\":\"extends\",\"is_answer\":1},{\"content\":\"implements\",\"is_answer\":0},{\"content\":\"super\",\"is_answer\":0},{\"content\":\"this\",\"is_answer\":0}]",  // 可选：选项（JSON格式字符串）
    "answerExplanation": "extends关键字用于类的继承",  // 可选：答案解析
    "difficulty": 1,                 // 可选：难度（0=简单, 1=中等, 2=困难），默认1
    "scoreDefault": 1,              // 可选：默认分值，默认1
    "tags": "[\"Java基础\", \"面向对象\"]"  // 可选：标签列表（JSON格式字符串）
  }
  ```
- **功能说明**:
  - **新增**：不传 `id`，系统自动创建
  - **修改**：传 `id`，系统更新对应记录
  - 自动验证题库是否存在
  - 自动设置时间戳（`created_at` 和 `updated_at`）
- **题型说明**:
  - `0`: 单选题 - `options` 为对象数组，每个对象包含 `content`（选项内容）和 `is_answer`（0=错误，1=正确），只有一个选项的 `is_answer` 为 1
    - 示例：`[{"content":"extends","is_answer":1}, {"content":"implements","is_answer":0}, {"content":"super","is_answer":0}, {"content":"this","is_answer":0}]`
  - `1`: 多选题 - `options` 为对象数组，格式同单选题，可以有多个选项的 `is_answer` 为 1
    - 示例：`[{"content":"选项A","is_answer":1}, {"content":"选项B","is_answer":1}, {"content":"选项C","is_answer":0}, {"content":"选项D","is_answer":0}]`
  - `2`: 判断题 - `options` 为对象数组，通常包含两个选项（正确/错误）
    - 示例：`[{"content":"正确","is_answer":1}, {"content":"错误","is_answer":0}]` 或 `[{"content":"是","is_answer":1}, {"content":"否","is_answer":0}]`
  - `3`: 填空题 - `options` 格式为 `{"blanks": ["空1", "空2"]}`，表示需要填空的位置
  - `4`: 简答题 - `options` 可为空或包含提示信息
- **难度说明**:
  - `0`: 简单
  - `1`: 中等（默认）
  - `2`: 困难
- **请求示例（各题型）**:

  **1. 单选题（type=0）**:
  ```json
  {
    "bankId": 1,
    "type": 0,
    "stem": "Java中哪个关键字用于继承？",
    "options": "[{\"content\":\"extends\",\"is_answer\":1},{\"content\":\"implements\",\"is_answer\":0},{\"content\":\"super\",\"is_answer\":0},{\"content\":\"this\",\"is_answer\":0}]",
    "answerExplanation": "extends关键字用于类的继承",
    "difficulty": 1,
    "scoreDefault": 1,
    "tags": "[\"Java基础\", \"面向对象\"]"
  }
  ```

  **2. 多选题（type=1）**:
  ```json
  {
    "bankId": 1,
    "type": 1,
    "stem": "以下哪些是Java的基本数据类型？（多选）",
    "options": "[{\"content\":\"int\",\"is_answer\":1},{\"content\":\"String\",\"is_answer\":0},{\"content\":\"double\",\"is_answer\":1},{\"content\":\"Integer\",\"is_answer\":0},{\"content\":\"boolean\",\"is_answer\":1}]",
    "answerExplanation": "int、double、boolean是基本数据类型，String和Integer是引用类型",
    "difficulty": 1,
    "scoreDefault": 2,
    "tags": "[\"Java基础\", \"数据类型\"]"
  }
  ```

  **3. 判断题（type=2）**:
  ```json
  {
    "bankId": 1,
    "type": 2,
    "stem": "Java中，一个类可以继承多个父类。",
    "options": "[{\"content\":\"正确\",\"is_answer\":0},{\"content\":\"错误\",\"is_answer\":1}]",
    "answerExplanation": "Java中一个类只能继承一个父类，但可以实现多个接口",
    "difficulty": 0,
    "scoreDefault": 1,
    "tags": "[\"Java基础\", \"继承\"]"
  }
  ```

  **4. 填空题（type=3）**:
  ```json
  {
    "bankId": 1,
    "type": 3,
    "stem": "Java中，用于声明常量的关键字是______，用于声明变量的关键字是______。",
    "options": "{\"blanks\":[\"final\",\"int\"]}",
    "answerExplanation": "final用于声明常量，int用于声明整型变量",
    "difficulty": 1,
    "scoreDefault": 2,
    "tags": "[\"Java基础\", \"关键字\"]"
  }
  ```

  **5. 简答题（type=4）**:
  ```json
  {
    "bankId": 1,
    "type": 4,
    "stem": "请简述Java中抽象类和接口的区别。",
    "options": null,
    "answerExplanation": "抽象类可以有构造方法，可以有普通成员变量，可以有非抽象方法；接口只能有常量，只能有抽象方法（Java 8之前），不能有构造方法",
    "difficulty": 2,
    "scoreDefault": 5,
    "tags": "[\"Java基础\", \"面向对象\", \"抽象类\", \"接口\"]"
  }
  ```
  或者简答题可以包含提示信息：
  ```json
  {
    "bankId": 1,
    "type": 4,
    "stem": "请简述Java中抽象类和接口的区别。",
    "options": "[\"可以从构造方法、成员变量、方法实现等方面进行对比\"]",
    "answerExplanation": "抽象类可以有构造方法，可以有普通成员变量，可以有非抽象方法；接口只能有常量，只能有抽象方法（Java 8之前），不能有构造方法",
    "difficulty": 2,
    "scoreDefault": 5,
    "tags": "[\"Java基础\", \"面向对象\", \"抽象类\", \"接口\"]"
  }
  ```

- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "id": 1,
      "bankId": 1,
      "type": 0,
      "stem": "Java中哪个关键字用于继承？",
      "options": [
        {"content": "extends", "is_answer": 1},
        {"content": "implements", "is_answer": 0},
        {"content": "super", "is_answer": 0},
        {"content": "this", "is_answer": 0}
      ],
      "answerExplanation": "extends关键字用于类的继承",
      "difficulty": 1,
      "scoreDefault": 1,
      "tags": ["Java基础", "面向对象"],
      "createdAt": "2025-01-01T00:00:00",
      "updatedAt": "2025-01-01T00:00:00"
    }
  }
  ```
- **响应说明**:
  - `options` 字段：已转换为数组或对象格式（不再是JSON字符串）
    - 单选/多选/判断题：对象数组格式
    - 填空题：对象格式 `{"blanks": [...]}`
    - 简答题：`null` 或数组格式
  - `tags` 字段：已转换为字符串数组格式（不再是JSON字符串）
- **Controller**: `QuestionController.saveQuestion()`
- **业务逻辑**:
  - 新增时：验证题库ID是否存在，验证题型是否有效（0-4），验证难度是否有效（0-2），设置默认值
  - 更新时：支持部分字段更新（只更新提供的字段），如果更新 `bankId`，会验证新的题库是否存在，如果更新 `type` 或 `difficulty`，会验证值的有效性

#### 6. 根据ID查询题目
- **接口路径**: `GET /api/questions/{id}`（已测试）
- **完整URL**: `http://localhost:8081/api/questions/{id}`
- **功能说明**: 根据ID查询单个题目详情
- **路径参数**:
  - `id`: 题目ID
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "id": 1,
      "bankId": 1,
      "type": 0,
      "stem": "Java中哪个关键字用于继承？",
      "options": [
        {"content": "extends", "is_answer": 1},
        {"content": "implements", "is_answer": 0},
        {"content": "super", "is_answer": 0},
        {"content": "this", "is_answer": 0}
      ],
      "answerExplanation": "extends关键字用于类的继承",
      "difficulty": 1,
      "scoreDefault": 1,
      "tags": ["Java基础", "面向对象"],
      "createdAt": "2025-01-01T00:00:00",
      "updatedAt": "2025-01-01T00:00:00"
    }
  }
  ```
- **响应说明**:
  - `options` 字段：已转换为数组或对象格式（不再是JSON字符串）
  - `tags` 字段：已转换为字符串数组格式（不再是JSON字符串）
- **Controller**: `QuestionController.getQuestion()`
- **业务逻辑**:
  - 自动过滤已删除的记录（`deleted_at IS NULL`）
  - 如果记录已删除，返回404错误

#### 8. 查询题目列表（多条件）
- **接口路径**: `GET /api/questions`
- **完整URL**: `http://localhost:8081/api/questions`
- **功能说明**: 根据题库ID查询题目列表，支持多条件筛选
- **请求参数**:
  - `bankId`（必填）: 题库ID
  - `type`（可选）: 题型筛选（0=单选, 1=多选, 2=判断, 3=填空, 4=简答题）
  - `difficulty`（可选）: 难度筛选（0=简单, 1=中等, 2=困难）
  - `keyword`（可选）: 搜索关键词，支持题干的模糊搜索
- **请求示例**:
  ```
  # 查询题库下的所有题目
  GET /api/questions?bankId=1
  
  # 根据题型筛选
  GET /api/questions?bankId=1&type=0
  
  # 根据难度筛选
  GET /api/questions?bankId=1&difficulty=1
  
  # 根据题型和难度筛选
  GET /api/questions?bankId=1&type=0&difficulty=1
  
  # 根据关键词搜索
  GET /api/questions?bankId=1&keyword=继承
  ```
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": [
      {
        "id": 1,
        "bankId": 1,
        "type": 0,
        "stem": "Java中哪个关键字用于继承？",
        "options": [
          {"content": "extends", "is_answer": 1},
          {"content": "implements", "is_answer": 0},
          {"content": "super", "is_answer": 0},
          {"content": "this", "is_answer": 0}
        ],
        "answerExplanation": "extends关键字用于类的继承",
        "difficulty": 1,
        "scoreDefault": 1,
        "tags": ["Java基础", "面向对象"],
        "createdAt": "2025-01-01T00:00:00",
        "updatedAt": "2025-01-01T00:00:00"
      }
    ]
  }
  ```
- **响应说明**:
  - `options` 字段：已转换为数组或对象格式（不再是JSON字符串）
  - `tags` 字段：已转换为字符串数组格式（不再是JSON字符串）
- **Controller**: `QuestionController.getQuestions()`
- **业务逻辑**:
  - 如果提供 `keyword`，优先使用关键词搜索（题干模糊匹配）
  - 如果同时提供 `type` 和 `difficulty`，按题型和难度筛选
  - 如果只提供 `type`，按题型筛选
  - 如果只提供 `difficulty`，按难度筛选
  - 如果都不提供，返回该题库下的所有题目

#### 7. 删除题目（软删除）
- **接口路径**: `DELETE /api/questions/{id}`（已测试）
- **完整URL**: `http://localhost:8081/api/questions/{id}`
- **功能说明**: 删除指定ID的题目（软删除：设置 `deleted_at` 字段）
- **路径参数**:
  - `id`: 题目ID
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": null
  }
  ```
- **Controller**: `QuestionController.deleteQuestion()`
- **业务逻辑**:
  - 软删除：设置 `deleted_at` 字段为当前时间
  - 删除后的记录不会在查询接口中显示（已过滤）
  - 可以通过更新接口恢复已删除的记录（更新时会自动清除 `deleted_at` 字段）

---

### 接口汇总表

| 序号 | 接口路径（相对路径） | 完整URL | 方法 | 功能说明 | Controller方法 |
|-----|---------|---------|------|---------|---------------|
| 1 | `/question-banks/save` | `http://localhost:8081/api/question-banks/save` | POST | 创建或更新题库 | `QuestionBankController.saveQuestionBank()` |
| 2 | `/question-banks/{id}` | `http://localhost:8081/api/question-banks/{id}` | GET | 查询单个题库 | `QuestionBankController.getQuestionBank()` |
| 3 | `/question-banks` | `http://localhost:8081/api/question-banks` | GET | 查询题库列表 | `QuestionBankController.getQuestionBanks()` |
| 4 | `/question-banks/{id}` | `http://localhost:8081/api/question-banks/{id}` | DELETE | 删除题库 | `QuestionBankController.deleteQuestionBank()` |
| 5 | `/questions/save` | `http://localhost:8081/api/questions/save` | POST | 创建或更新题目 | `QuestionController.saveQuestion()` |
| 6 | `/questions/{id}` | `http://localhost:8081/api/questions/{id}` | GET | 查询单个题目 | `QuestionController.getQuestion()` |
| 7 | `/questions` | `http://localhost:8081/api/questions` | GET | 查询题目列表 | `QuestionController.getQuestions()` |
| 8 | `/questions/{id}` | `http://localhost:8081/api/questions/{id}` | DELETE | 删除题目 | `QuestionController.deleteQuestion()` |

---

## 二、实现总结

### 已完成功能（100%）

#### 1. 数据层（100%）
- ✅ **2个Entity类**：完整映射所有数据库表
  - `QuestionBank` - 题库
  - `Question` - 题目

- ✅ **2个Repository接口**：包含多种查询方法（自动过滤已删除的记录）
  - `QuestionBankRepository` - 题库数据访问（支持软删除查询和批量软删除）
  - `QuestionRepository` - 题目数据访问（支持软删除查询和批量软删除）

#### 2. 服务层（100%）
- ✅ **QuestionBankService**：题库管理
  - 创建题库
  - 更新题库（支持恢复已删除的记录）
  - 查询题库（单个、列表、搜索，自动过滤已删除的记录）
  - 删除题库（软删除，级联软删除题目）

- ✅ **QuestionService**：题目管理
  - 创建题目
  - 更新题目（支持恢复已删除的记录）
  - 查询题目（单个、列表、多条件筛选、搜索，自动过滤已删除的记录）
  - 删除题目（软删除）

#### 3. Controller层（100%）
- ✅ **QuestionBankController**：题库 REST API 控制器（5个接口）
- ✅ **QuestionController**：题目 REST API 控制器（5个接口）

#### 4. 软删除机制（100%）
- ✅ **QuestionBank 和 Question 实体**：添加 `deletedAt` 字段
- ✅ **Repository 查询方法**：所有查询方法自动过滤已删除的记录（`deleted_at IS NULL`）
- ✅ **Service 删除方法**：所有删除操作改为软删除（设置 `deleted_at` 字段）
- ✅ **Service 更新方法**：支持恢复已删除的记录（自动清除 `deleted_at` 字段）
- ✅ **级联软删除**：
  - **CourseChapterServiceImpl**：删除章节时级联软删除题库和题目
  - **QuestionBankServiceImpl**：删除题库时级联软删除题目

---

## 三、文件清单

### 新建文件统计

- **Entity类**：2个
- **Repository接口**：2个
- **Service接口**：2个
- **Service实现类**：2个
- **Controller类**：2个
- **总计**：10个新文件

### 文件路径汇总

#### Entity实体类路径
```
coder-starter/src/main/java/org/office/starter/entity/
├── QuestionBank.java
└── Question.java
```

#### Repository接口路径
```
coder-starter/src/main/java/org/office/starter/repository/
├── QuestionBankRepository.java
└── QuestionRepository.java
```

#### Service服务层路径
```
coder-starter/src/main/java/org/office/starter/service/
├── QuestionBankService.java
└── QuestionService.java

coder-starter/src/main/java/org/office/starter/service/impl/
├── QuestionBankServiceImpl.java
└── QuestionServiceImpl.java
```

#### Controller控制器路径
```
coder-starter/src/main/java/org/office/starter/controller/
├── QuestionBankController.java
└── QuestionController.java
```

#### 修改的文件
```
coder-starter/src/main/java/org/office/starter/service/impl/
└── CourseChapterServiceImpl.java  (添加了级联删除题库的逻辑)
```

---

## 四、数据模型说明

### QuestionBank（题库）

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| `id` | Long | 主键ID | 自增 |
| `courseChapterId` | Long | 关联的课程章节ID | 必填，关联 `wcu_course_chapter.id` |
| `name` | String | 题库名称 | 必填，最大长度255 |
| `description` | String | 题库描述 | 可选，TEXT类型 |
| `createdAt` | LocalDateTime | 创建时间 | 自动生成 |
| `updatedAt` | LocalDateTime | 更新时间 | 自动更新 |

### Question（题目）

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| `id` | Long | 主键ID | 自增 |
| `bankId` | Long | 所属题库ID | 必填，关联 `wcu_question_banks.id` |
| `type` | Integer | 题型 | 必填，0=单选, 1=多选, 2=判断, 3=填空, 4=简答题 |
| `stem` | String | 题干 | 必填，TEXT类型 |
| `options` | String | 选项（JSON格式） | 可选，JSON类型 |
| `answerExplanation` | String | 答案解析 | 可选，TEXT类型 |
| `difficulty` | Integer | 难度 | 必填，默认1，0=简单, 1=中等, 2=困难 |
| `scoreDefault` | Integer | 默认分值 | 必填，默认1 |
| `tags` | String | 标签列表（JSON格式） | 可选，JSON类型 |
| `createdAt` | LocalDateTime | 创建时间 | 自动生成 |
| `updatedAt` | LocalDateTime | 更新时间 | 自动更新 |

### 数据关系

```
CourseChapter (课程章节)
    ↓ (一对多)
QuestionBank (题库)
    ↓ (一对多)
Question (题目)
```

- 一个课程章节可以包含多个题库
- 一个题库可以包含多个题目
- 删除课程章节时，会级联删除所有关联的题库和题目
- 删除题库时，会级联删除所有关联的题目

---

## 五、业务逻辑说明

### 1. 题库管理

#### 创建题库
- 验证课程章节ID是否存在
- 验证题库名称不能为空
- **校验同一课程节点中不能出现同名的题库**（名称精确匹配，区分大小写）
- 自动去除题库名称首尾空格
- 创建题库记录

#### 更新题库
- 支持部分字段更新
- 如果更新 `courseChapterId`，验证新的章节是否存在
- **如果更新 `name` 或 `courseChapterId`，校验同一课程节点下不能存在同名题库**（排除当前记录本身）
- 自动去除题库名称首尾空格
- 只更新提供的字段，未提供的字段保持不变

#### 查询题库
- 根据课程章节ID查询所有题库（自动过滤已删除的记录）
- 支持根据关键词搜索题库名称（模糊匹配）
- 查询时自动过滤 `deleted_at IS NULL` 的记录

#### 删除题库
- 软删除：设置 `deleted_at` 字段为当前时间
- 删除题库时，自动软删除该题库下的所有题目（设置题目的 `deleted_at` 字段）
- 使用事务保证数据一致性
- 删除后的记录不会在查询接口中显示
- 可以通过更新接口恢复已删除的记录

### 2. 题目管理

#### 创建或更新题目
- **新增模式**（不传id）：
  - 验证题库ID是否存在
  - 验证题型是否有效（0-4）
  - 验证难度是否有效（0-2）
  - 设置默认值（难度默认为1，分值默认为1）
- **更新模式**（传id）：
  - 支持部分字段更新
  - 如果更新 `bankId`，验证新的题库是否存在
  - 如果更新 `type` 或 `difficulty`，验证值的有效性
- **响应格式转换**：
  - `options` 字段：从JSON字符串自动转换为数组或对象格式
  - `tags` 字段：从JSON字符串自动转换为字符串数组格式

#### 查询题目
- 根据题库ID查询所有题目（自动过滤已删除的记录）
- 支持按题型筛选（`type`）
- 支持按难度筛选（`difficulty`）
- 支持按题型和难度组合筛选
- 支持根据关键词搜索题干（模糊匹配）
- 查询优先级：关键词搜索 > 题型+难度 > 题型 > 难度 > 全部
- 查询时自动过滤 `deleted_at IS NULL` 的记录

#### 删除题目
- 软删除：设置 `deleted_at` 字段为当前时间
- 删除后的记录不会在查询接口中显示
- 可以通过更新接口恢复已删除的记录

### 3. 级联删除逻辑

#### 删除课程章节时
1. 递归删除所有子章节（物理删除）
2. 删除当前章节下的所有视频（`CourseVideo`，物理删除）
3. 删除当前章节下的所有课件文件（`CoursewareFile`，物理删除）
4. 软删除当前章节下的所有题库
   - 对每个未删除的题库，先软删除题库下的所有题目（设置题目的 `deleted_at` 字段）
   - 再软删除题库本身（设置题库的 `deleted_at` 字段）
5. 删除当前章节（物理删除）

#### 删除题库时
1. 软删除题库下的所有题目（设置题目的 `deleted_at` 字段为当前时间）
2. 软删除题库本身（设置题库的 `deleted_at` 字段为当前时间）

---

## 六、注意事项

### 1. JSON字段格式

**重要说明**：
- **请求时**：`options` 和 `tags` 字段需要传入JSON格式字符串
- **响应时**：`options` 和 `tags` 字段会自动转换为数组或对象格式（不再是JSON字符串）

#### options字段（选项）

**请求格式**（JSON字符串）：
- 单选/多选/判断题：`"[{\"content\":\"选项A\",\"is_answer\":1},{\"content\":\"选项B\",\"is_answer\":0}]"`
- 填空题：`"{\"blanks\":[\"空1\",\"空2\"]}"`
- 标签：`"[\"标签1\",\"标签2\"]"`

**响应格式**（数组或对象）：
- **单选题/多选题/判断题**：对象数组格式，每个对象包含 `content`（选项内容）和 `is_answer`（0=错误，1=正确）
  ```json
  [
    {"content": "选项A", "is_answer": 1},
    {"content": "选项B", "is_answer": 0},
    {"content": "选项C", "is_answer": 0},
    {"content": "选项D", "is_answer": 0}
  ]
  ```
  - **单选题**：只有一个选项的 `is_answer` 为 1
  - **多选题**：可以有多个选项的 `is_answer` 为 1
  - **判断题**：通常包含两个选项，一个 `is_answer` 为 1
    ```json
    [
      {"content": "正确", "is_answer": 1},
      {"content": "错误", "is_answer": 0}
    ]
    ```

- **填空题**：对象格式
  ```json
  {"blanks": ["空1", "空2"]}
  ```

- **简答题**：可为空或包含提示信息
  ```json
  ["提示1", "提示2"]
  ```
  或
  ```json
  null
  ```

#### tags字段（标签）

**请求格式**（JSON字符串）：
- `"[\"标签1\",\"标签2\",\"标签3\"]"`

**响应格式**（字符串数组）：
  ```json
  ["标签1", "标签2", "标签3"]
  ```

### 2. 题型说明

| 类型值 | 题型名称 | options格式 | 说明 |
|--------|---------|------------|------|
| 0 | 单选题 | 对象数组，每个对象包含 `content` 和 `is_answer` | 只有一个正确答案（`is_answer=1`） |
| 1 | 多选题 | 对象数组，每个对象包含 `content` 和 `is_answer` | 可以有多个正确答案（多个 `is_answer=1`） |
| 2 | 判断题 | 对象数组，每个对象包含 `content` 和 `is_answer` | 通常为两个选项（正确/错误），一个 `is_answer=1` |
| 3 | 填空题 | `{"blanks": [...]}` | 需要填空的位置 |
| 4 | 简答题 | 可为空或包含提示信息 | 需要文字回答 |

### 3. 难度说明

| 难度值 | 难度名称 | 说明 |
|--------|---------|------|
| 0 | 简单 | 基础题目 |
| 1 | 中等 | 默认难度 |
| 2 | 困难 | 高级题目 |

### 4. 数据验证

#### 创建/更新题库时
- `courseChapterId` 必须存在
- `name` 不能为空
- **同一课程节点下不能存在同名题库**（名称精确匹配，区分大小写）
  - 创建时：检查整个课程节点下是否已有同名题库
  - 更新时：检查整个课程节点下是否已有同名题库（排除当前记录本身）

#### 创建/更新题目时
- `bankId` 必须存在
- `type` 必须在 0-4 之间
- `stem` 不能为空
- `difficulty` 必须在 0-2 之间

### 5. 软删除机制

- **删除方式**：所有删除操作都使用软删除（设置 `deleted_at` 字段），不会物理删除数据
- **查询过滤**：所有查询接口自动过滤已删除的记录（`deleted_at IS NULL`）
- **恢复机制**：可以通过更新接口恢复已删除的记录（更新时会自动清除 `deleted_at` 字段）
- **级联删除**：
  - 删除课程章节时，会软删除所有关联的题库和题目
  - 删除题库时，会软删除所有关联的题目
- **数据安全**：使用事务保证数据一致性，删除操作可回滚

### 6. 级联删除

- 删除课程章节时，会自动软删除所有关联的题库和题目（设置 `deleted_at` 字段）
- 删除题库时，会自动软删除所有关联的题目（设置 `deleted_at` 字段）
- 所有删除操作都使用事务保证数据一致性

### 7. 搜索功能

- 题库搜索：支持根据题库名称进行模糊匹配（自动过滤已删除的记录）
- 题目搜索：支持根据题干进行模糊匹配（自动过滤已删除的记录）
- 搜索关键词为空时，返回所有未删除的记录

### 8. 部分更新

- 更新接口支持部分字段更新
- 只更新提供的字段，未提供的字段保持不变
- 如果字段值为 `null`，会更新为 `null`（注意与不提供字段的区别）

---

## 七、接口调用流程示例

### 完整流程：创建课程章节 → 创建题库 → 创建题目

#### 1. 创建课程章节
```
POST /api/course-chapters
Body: {
  "enterpriseId": 1,
  "name": "Java基础课程",
  "pid": 0,
  "type": 0
}
```
响应：返回章节ID，例如 `id: 1`

#### 2. 创建题库
```
POST /api/question-banks/save
Body: {
  "courseChapterId": 1,
  "name": "Java基础题库",
  "description": "包含Java基础知识的题目"
}
```
响应：返回题库ID，例如 `id: 1`

#### 2.1 更新题库
```
POST /api/question-banks/save
Body: {
  "id": 1,
  "courseChapterId": 1,
  "name": "Java基础题库（更新）",
  "description": "更新后的描述"
}
```
响应：返回更新后的题库信息

#### 3. 创建题目
```
POST /api/questions/save
Body: {
  "bankId": 1,
  "type": 0,
  "stem": "Java中哪个关键字用于继承？",
  "options": "[{\"content\":\"extends\",\"is_answer\":1},{\"content\":\"implements\",\"is_answer\":0},{\"content\":\"super\",\"is_answer\":0},{\"content\":\"this\",\"is_answer\":0}]",
  "answerExplanation": "extends关键字用于类的继承",
  "difficulty": 1,
  "scoreDefault": 1,
  "tags": "[\"Java基础\", \"面向对象\"]"
}
```
响应：返回题目信息，`options` 和 `tags` 字段已转换为数组格式
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "bankId": 1,
    "type": 0,
    "stem": "Java中哪个关键字用于继承？",
    "options": [
      {"content": "extends", "is_answer": 1},
      {"content": "implements", "is_answer": 0},
      {"content": "super", "is_answer": 0},
      {"content": "this", "is_answer": 0}
    ],
    "tags": ["Java基础", "面向对象"],
    ...
  }
}
```

#### 3.1 更新题目
```
POST /api/questions/save
Body: {
  "id": 1,
  "bankId": 1,
  "type": 0,
  "stem": "Java中哪个关键字用于继承？（更新）",
  "options": "[{\"content\":\"extends\",\"is_answer\":1},{\"content\":\"implements\",\"is_answer\":0}]",
  "answerExplanation": "更新后的解析",
  "difficulty": 1,
  "scoreDefault": 2,
  "tags": "[\"Java基础\", \"面向对象\", \"更新\"]"
}
```
响应：返回更新后的题目信息，`options` 和 `tags` 字段已转换为数组格式

**说明**：
- 请求时 `options` 和 `tags` 字段需要传入JSON格式字符串
- 响应时 `options` 和 `tags` 字段会自动转换为数组格式
- `options` 字段使用对象数组格式，每个对象包含 `content`（选项内容）和 `is_answer`（0=错误，1=正确）
- 单选题只有一个选项的 `is_answer` 为 1
- 多选题可以有多个选项的 `is_answer` 为 1
- 判断题通常包含两个选项，一个 `is_answer` 为 1

#### 4. 查询题库列表
```
GET /api/question-banks?courseChapterId=1
```
响应：返回该章节下的所有题库

#### 5. 查询题目列表（多条件筛选）
```
GET /api/questions?bankId=1&type=0&difficulty=1
```
响应：返回该题库下题型为单选、难度为中等的所有题目

#### 6. 搜索题目
```
GET /api/questions?bankId=1&keyword=继承
```
响应：返回题干中包含"继承"关键词的题目

#### 7. 删除题库（软删除，级联软删除题目）
```
DELETE /api/question-banks/1
```
响应：软删除题库及其下的所有题目（设置 `deleted_at` 字段）
- 删除后的记录不会在查询接口中显示
- 可以通过更新接口恢复已删除的记录

#### 8. 删除课程章节（级联软删除题库和题目）
```
DELETE /api/course-chapters/1
```
响应：删除章节及其下的所有视频、课件文件，并软删除所有题库和题目
- 视频和课件文件：物理删除
- 题库和题目：软删除（设置 `deleted_at` 字段）

---

## 八、数据库表映射

| Entity类 | 数据库表 | 状态 |
|---------|---------|------|
| `QuestionBank` | `wcu_question_banks` | ✅ |
| `Question` | `wcu_questions` | ✅ |

### 数据库表结构

#### wcu_question_banks（题库表）
```sql
CREATE TABLE `wcu_question_banks` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `course_chapter_id` int NOT NULL COMMENT '关联的大纲节点ID',
  `name` varchar(255) NOT NULL COMMENT '题库名称',
  `description` text COMMENT '题库描述',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL COMMENT '删除时间（软删除）',
  PRIMARY KEY (`id`),
  KEY `idx_outline_node` (`course_chapter_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='题库表';
```

#### wcu_questions（题目表）
```sql
CREATE TABLE `wcu_questions` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `bank_id` int NOT NULL COMMENT '所属题库ID',
  `type` tinyint unsigned NOT NULL COMMENT '题型：0=单选, 1=多选, 2=判断, 3=填空, 4=简答题',
  `stem` text NOT NULL COMMENT '题干',
  `options` json DEFAULT NULL COMMENT '选项（选择题为数组，填空题为{"blanks": [...]}）',
  `answer_explanation` text COMMENT '答案解析',
  `difficulty` tinyint unsigned NOT NULL DEFAULT '1' COMMENT '难度：0=简单, 1=中等, 2=困难',
  `score_default` tinyint unsigned NOT NULL DEFAULT '1' COMMENT '默认分值',
  `tags` json DEFAULT NULL COMMENT '标签列表，用于筛选',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL COMMENT '删除时间（软删除）',
  PRIMARY KEY (`id`),
  KEY `idx_bank` (`bank_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='题目内容';
```

---

**文档版本**: v1.4  
**最后更新**: 2025年1月

### 更新日志

#### v1.4 (2025-01)
- ✅ 新增：题库和题目表添加 `deleted_at` 字段，支持软删除功能
- ✅ 更新：删除题库接口改为软删除（设置 `deleted_at` 字段）
- ✅ 更新：删除题目接口改为软删除（设置 `deleted_at` 字段）
- ✅ 更新：所有查询接口自动过滤已删除的记录（`deleted_at IS NULL`）
- ✅ 更新：更新接口支持恢复已删除的记录（自动清除 `deleted_at` 字段）
- ✅ 更新：级联删除逻辑优化，删除章节时软删除题库和题目
- ✅ 更新：Repository 查询方法添加软删除过滤条件
- ✅ 更新：Service 层添加软删除验证和恢复逻辑

#### v1.3 (2025-01)
- ✅ 更新：创建题目和更新题目接口合并为统一的 save 接口（`POST /api/questions/save`）
- ✅ 更新：支持带id为更新，不带id为新增的统一接口
- ✅ 更新：响应格式优化，`options` 和 `tags` 字段自动转换为数组格式（不再是JSON字符串）
- ✅ 更新：查询题目接口（单个和列表）的响应格式也转换为数组格式
- ✅ 更新：接口汇总表，从9个接口调整为8个接口

#### v1.2 (2025-01)
- ✅ 更新：题目选项格式优化，单选/多选/判断题的 `options` 字段改为对象数组格式
- ✅ 更新：每个选项对象包含 `content`（选项内容）和 `is_answer`（0=错误，1=正确）
- ✅ 更新：支持通过 `is_answer` 字段明确标记正确答案，便于生成试卷时随机排列选项
- ✅ 更新：更新所有相关文档和示例

#### v1.1 (2025-01)
- ✅ 更新：创建题库和更新题库接口合并为统一的 save 接口（`POST /api/question-banks/save`）
- ✅ 更新：支持带id为更新，不带id为新增的统一接口
- ✅ 更新：接口汇总表，从10个接口调整为9个接口

#### v1.0 (2025-01)
- ✅ 新增：题库管理功能（CRUD）
- ✅ 新增：题目管理功能（CRUD）
- ✅ 新增：多条件查询和搜索功能
- ✅ 新增：级联删除功能
- ✅ 新增：数据验证和错误处理
- ✅ 新增：完整的接口文档

