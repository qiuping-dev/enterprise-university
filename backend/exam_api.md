# 考试配置系统开发文档

> 本文档整合了考试配置系统的所有开发文档，包括接口清单、实现总结、文件清单、数据模型说明等。

## ⚠️ 重要提示

**所有接口都需要加上 `/api` 前缀！**

由于 `application.yml` 中配置了 `context-path: /api`，所以实际的接口路径是：
- **基础URL**: `http://localhost:8081/api`
- **完整路径**: `http://localhost:8081/api/exams`

文档中列出的接口路径（如 `/exams`）是相对路径，实际访问时需要加上 `/api` 前缀。

---

## 🔐 认证机制说明

**所有接口都需要进行身份认证！**

### 认证方式
系统使用标准的 `Authorization: Bearer token` 机制进行身份认证：

```
Authorization: Bearer <token>
```

### 认证流程
1. **获取Token**: 用户通过登录接口获取token
2. **携带Token**: 在请求头中携带 `Authorization: Bearer <token>`
3. **Token验证**: 系统通过 `AuthInterceptor` 拦截器验证token有效性
4. **提取用户信息**: 从token中解析用户ID、机构ID等信息

### 用户ID获取方式
- **推荐方式**: 从token中解析用户ID（通过 `TokenUtil.getUserId()` 方法）
- **当前实现**: Controller中仍使用 `X-Operator-Id` 和 `X-User-Id` 请求头（为了兼容现有实现）
- **注意**: 文档中标注的 `X-Operator-Id` 和 `X-User-Id` 请求头是当前Controller的实现方式，实际应该从token中解析

### 错误响应
当token无效或未提供时，系统会返回：
```json
{
  "code": 401,
  "message": "未登录或token已过期",
  "loginUrl": "https://dev.ai-plus.corporate-advisory.cn?appId=...",
  "needLogin": true
}
```

---

## 目录

1. [API接口清单](#一api接口清单)
   - [管理员端接口](#管理员端接口)
   - [考生端接口](#考生端接口)
2. [实现总结](#二实现总结)
3. [文件清单](#三文件清单)
4. [数据模型说明](#四数据模型说明)
5. [业务逻辑说明](#五业务逻辑说明)
6. [注意事项](#六注意事项)
7. [接口调用流程示例](#七接口调用流程示例)
8. [数据库表映射](#八数据库表映射)

---

## 一、API接口清单

### 管理员端接口

#### 1. 创建或更新试卷（第一步：基础信息配置）(已测试)
- **接口路径**: `POST /api/exams/save`
- **完整URL**: `http://localhost:8081/api/exams/save`
- **功能说明**: 创建或更新试卷，完成第一步基础信息配置（关联形态、分数规则、考试模式、付费规则等）。带id为更新，不带id为新增
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-Operator-Id`: 操作人ID（可选，当前实现方式，建议从token中解析）
- **请求参数**:
  ```json
  {
    "id": 1,                          // 可选：试卷ID（更新时必填）
    "enterpriseId": 0,                // 必填：机构ID（0=总平台，>0=机构）
    "courseChapterId": 0,             // 必填：所属课程章节ID（0=不挂靠课程，>0=挂靠课程）
    "title": "Java基础考试",          // 必填：考试名称
    "description": "考试说明",        // 可选：考试说明
    "durationMinutes": 60,            // 可选：考试时长（分钟），默认60
    "totalScore": 100,                // 可选：总分，默认100
    "passingScore": 60,               // 可选：及格分数，默认60
    "allowRetake": true,              // 可选：是否允许多次考试，默认false
    "maxRetakes": -1,                 // 可选：最大重考次数（-1=无限），默认-1
    "examMode": 0,                    // 可选：考试模式（0=固定题, 1=随机题目, 2=随机选项），默认0
    "isPaid": false,                  // 可选：是否付费，默认false
    "feeAmount": null,                // 可选：费用金额（付费时必填）
    "validDays": 7                    // 可选：付费后有效天数，默认7
  }
  ```
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "id": 1,
      "enterpriseId": 0,
      "courseChapterId": 0,
      "title": "Java基础考试",
      "status": 0,
      "createdAt": "2025-01-01 10:00:00",
      "updatedAt": "2025-01-01 10:00:00"
    }
  }
  ```
- **Controller**: `ExamController.saveExam()`
- **功能说明**:
  - **新增**：不传 `id`，系统自动创建
  - **修改**：传 `id`，系统更新对应记录
  - 自动设置时间戳（`created_at` 和 `updated_at`）
  - 试卷默认进入"草稿"状态（status=0）
- **业务逻辑**:
  - **新增时**：
    - 先选择"关联形态"（挂靠课程/不挂靠课程）
    - 配置其他基础信息（分数规则、考试模式、付费规则等）
    - 分数规则需保证"各题型分值×题目数量"总和等于总分
    - 付费规则开启时，必须同步设置费用金额
    - 试卷默认进入"草稿"状态（status=0）
  - **更新时**：
    - 支持部分字段更新（只更新提供的字段）
    - 只能更新草稿状态的试卷
    - 已发布的试卷需要先下架才能修改
- **校验规则**:
  1. 如果 `isPaid=true`，则 `feeAmount` 必填且大于0
  2. `totalScore` 必须大于 `passingScore`
  3. `durationMinutes` 必须大于0
  4. 更新时，试卷必须存在且处于草稿状态（status=0）
- **错误响应示例**:
  - **401 Unauthorized** - 未认证或token无效
    ```json
    {
      "code": 401,
      "message": "未登录或token已过期",
      "loginUrl": "https://dev.ai-plus.corporate-advisory.cn?appId=...",
      "needLogin": true
    }
    ```
  - **400 Bad Request** - 请求参数验证失败
    ```json
    {
      "code": 400,
      "message": "请求参数验证失败: title不能为空",
      "data": null
    }
    ```
  - **400 Bad Request** - 付费试卷未设置费用
    ```json
    {
      "code": 400,
      "message": "付费试卷必须设置费用金额",
      "data": null
    }
    ```
  - **400 Bad Request** - 总分必须大于及格分
    ```json
    {
      "code": 400,
      "message": "总分必须大于及格分数",
      "data": null
    }
    ```
  - **400 Bad Request** - 考试时长必须大于0
    ```json
    {
      "code": 400,
      "message": "考试时长必须大于0",
      "data": null
    }
    ```
  - **400 Bad Request** - 只能更新草稿状态的试卷
    ```json
    {
      "code": 400,
      "message": "只能更新草稿状态的试卷",
      "data": null
    }
    ```
  - **404 Not Found** - 试卷不存在
    ```json
    {
      "code": 404,
      "message": "试卷不存在",
      "data": null
    }
    ```
  - **403 Forbidden** - 无权限操作
    ```json
    {
      "code": 403,
      "message": "您没有权限操作此试卷",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "保存试卷失败: [具体错误信息]",
      "data": null
    }
    ```

#### 2. 配置试卷题库（第二步：题库选择）
- **接口路径**: `POST /api/exams/{id}/question-banks`(已测试)
- **完整URL**: `http://localhost:8081/api/exams/{id}/question-banks`
- **功能说明**: 配置试卷关联的题库，完成第二步题库选择
- **路径参数**:
  - `id`: 试卷ID
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-Operator-Id`: 操作人ID（可选，当前实现方式，建议从token中解析）
- **请求参数**:
  ```json
  [
    {
      "questionBankId": 1,           // 必填：题库ID
      "quantity": 10,                 // 必填：抽取题目数量（需为正整数，不超过题库实际题目数）
      "sortOrder": 0                 // 可选：排序，默认0
    },
    {
      "questionBankId": 2,
      "quantity": 5,
      "sortOrder": 1
    }
  ]
  ```
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": null
  }
  ```
- **Controller**: `ExamController.configureQuestionBanks()`
- **业务逻辑**:
  - 系统根据第一步的"关联形态"自动筛选可选题库列表
  - 再叠加账号权限二次过滤（机构管理员仅显示本机构所属题库，总管理员显示全量筛选后题库）
  - 支持多题库选择，每个题库需单独设置"抽取题目数量"
  - 系统实时校验抽取数量不超过题库实际题目数
- **校验规则**:
  1. 题库必须存在且未删除
  2. 抽取数量必须大于0且不超过题库实际题目数
  3. 挂靠课程时，只能选择该课程及子章节的题库
  4. 不挂靠课程时，可选全量题库（受权限过滤）
- **错误响应示例**:
  - **401 Unauthorized** - 未认证或token无效
    ```json
    {
      "code": 401,
      "message": "未登录或token已过期",
      "loginUrl": "https://dev.ai-plus.corporate-advisory.cn?appId=...",
      "needLogin": true
    }
    ```
  - **400 Bad Request** - 请求参数验证失败
    ```json
    {
      "code": 400,
      "message": "请求参数验证失败: questionBankId不能为空",
      "data": null
    }
    ```
  - **400 Bad Request** - 抽取数量超过题库实际题目数
    ```json
    {
      "code": 400,
      "message": "抽取数量不能超过题库实际题目数",
      "data": null
    }
    ```
  - **400 Bad Request** - 抽取数量必须大于0
    ```json
    {
      "code": 400,
      "message": "抽取数量必须大于0",
      "data": null
    }
    ```
  - **404 Not Found** - 试卷不存在
    ```json
    {
      "code": 404,
      "message": "试卷不存在",
      "data": null
    }
    ```
  - **404 Not Found** - 题库不存在
    ```json
    {
      "code": 404,
      "message": "题库不存在或已删除",
      "data": null
    }
    ```
  - **403 Forbidden** - 无权限选择该题库
    ```json
    {
      "code": 403,
      "message": "您没有权限选择此题库",
      "data": null
    }
    ```
  - **400 Bad Request** - 挂靠课程时选择了非课程题库
    ```json
    {
      "code": 400,
      "message": "挂靠课程时只能选择该课程及子章节的题库",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "配置题库失败: [具体错误信息]",
      "data": null
    }
    ```

#### 3. 保存选中题目（固定题模式：临时保存选中的题目）
- **接口路径**: `POST /api/exams/{id}/selected-questions`
- **完整URL**: `http://localhost:8081/api/exams/{id}/selected-questions`
- **功能说明**: 在固定题模式下，临时保存用户选中的题目列表，用于防止刷新页面后丢失选中状态。此接口在配置模块之前调用，用于暂存选中的题目
- **路径参数**:
  - `id`: 试卷ID
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-Operator-Id`: 操作人ID（可选，当前实现方式，建议从token中解析）
  - `Content-Type`: `application/json`
- **请求参数**:
  ```json
  {
    "questionIds": [1, 2, 3, 4, 5],  // 必填：选中的题目ID列表
    "questionScores": {              // 可选：题目自定义分值（key为题目ID，value为分值）
      "1": 2,
      "2": 3,
      "3": 2
    }
  }
  ```
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "examId": 1,
      "savedCount": 5,
      "savedAt": "2025-01-01 10:00:00"
    }
  }
  ```
- **Controller**: `ExamController.saveSelectedQuestions()`
- **数据存储**:
  - **临时存储**：如果试卷尚未配置模块和规则，数据存储在 `wcu_exams` 表的 `selected_questions_draft` 字段（JSON格式）
  - **最终存储**：当调用"配置试卷模块和规则"接口后，选中的题目会转换为规则存储在 `wcu_exam_section_rules` 表中
  - **存储格式**：`{"questionIds": [1,2,3], "questionScores": {"1": 2, "2": 3}}`
- **业务逻辑**:
  - 固定题模式下，用户从题库中选择题目后，调用此接口临时保存
  - 保存的题目列表用于后续配置模块时生成规则
  - 支持自定义每题分值，如果不提供则使用题目的默认分值
  - 保存的题目列表会覆盖之前的选中状态
  - 此接口仅用于临时保存，不影响试卷的最终配置
  - 当试卷配置模块和规则后，临时保存的数据可以保留（用于编辑时恢复）或清除
- **校验规则**:
  1. 试卷必须存在且处于草稿状态（status=0）
  2. 题目ID列表不能为空
  3. 所有题目必须属于已配置的题库
  4. 题目必须存在且未删除
  5. 自定义分值必须大于0
- **错误响应示例**:
  - **401 Unauthorized** - 未认证或token无效
    ```json
    {
      "code": 401,
      "message": "未登录或token已过期",
      "loginUrl": "https://dev.ai-plus.corporate-advisory.cn?appId=...",
      "needLogin": true
    }
    ```
  - **400 Bad Request** - 请求参数验证失败
    ```json
    {
      "code": 400,
      "message": "请求参数验证失败: questionIds不能为空",
      "data": null
    }
    ```
  - **400 Bad Request** - 试卷不是草稿状态
    ```json
    {
      "code": 400,
      "message": "只能保存草稿状态试卷的选中题目",
      "data": null
    }
    ```
  - **400 Bad Request** - 题目不属于已配置的题库
    ```json
    {
      "code": 400,
      "message": "题目ID 5 不属于已配置的题库",
      "data": null
    }
    ```
  - **404 Not Found** - 试卷不存在
    ```json
    {
      "code": 404,
      "message": "试卷不存在",
      "data": null
    }
    ```
  - **404 Not Found** - 题目不存在
    ```json
    {
      "code": 404,
      "message": "题目ID 3 不存在或已删除",
      "data": null
    }
    ```
  - **403 Forbidden** - 无权限操作
    ```json
    {
      "code": 403,
      "message": "您没有权限操作此试卷",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "保存选中题目失败: [具体错误信息]",
      "data": null
    }
    ```

#### 4. 查询选中题目列表（固定题模式：获取已保存的选中题目）
- **接口路径**: `GET /api/exams/{id}/selected-questions`
- **完整URL**: `http://localhost:8081/api/exams/{id}/selected-questions`
- **功能说明**: 查询试卷已保存的选中题目列表，用于编辑时恢复选中状态
- **路径参数**:
  - `id`: 试卷ID
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-Operator-Id`: 操作人ID（可选，当前实现方式，建议从token中解析）
- **请求示例**:
  - **URL**: `GET http://localhost:8081/api/exams/1/selected-questions`
  - **说明**: 此接口为GET请求，无请求体，无查询参数
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "examId": 1,
      "questionIds": [1, 2, 3, 4, 5],
      "questionScores": {
        "1": 2,
        "2": 3,
        "3": 2,
        "4": 2,
        "5": 3
      },
      "savedAt": "2025-01-01 10:00:00"
    }
  }
  
  ```
- **Controller**: `ExamController.getSelectedQuestions()`
- **数据来源**:
  - **优先**：如果试卷已配置模块和规则，从 `wcu_exam_section_rules` 表中提取固定题的题目ID列表（`rule_type=0` 的记录）
  - **其次**：如果试卷未配置模块但已保存选中题目，从 `wcu_exams` 表的 `selected_questions_draft` 字段读取临时保存的题目列表
  - **默认**：如果都没有，则返回空列表
- **业务逻辑**:
  - 如果试卷已配置模块和规则，则从规则中提取固定题的题目ID列表
  - 如果试卷未配置模块但已保存选中题目，则返回临时保存的题目列表
  - 如果都没有，则返回空列表
- **错误响应示例**:
  - **404 Not Found** - 试卷不存在
    ```json
    {
      "code": 404,
      "message": "试卷不存在",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "查询选中题目失败: [具体错误信息]",
      "data": null
    }
    ```

#### 5. 配置试卷模块和规则（第三步：题目与考试规则细化）
- **接口路径**: `POST /api/exams/{id}/sections`(已测试)
- **完整URL**: `http://localhost:8081/api/exams/{id}/sections`
- **功能说明**: 配置试卷模块和选题规则，完成第三步题目与考试规则细化
- **路径参数**:
  - `id`: 试卷ID
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-Operator-Id`: 操作人ID（可选，当前实现方式，建议从token中解析）
- **请求参数**:
  ```json
  [
    {
      "title": "单选题模块",          // 必填：模块标题
      "description": "模块说明",      // 可选：模块说明
      "sortOrder": 0,                // 可选：模块排序，默认0
      "rules": [                      // 必填：选题规则列表
        {
          "ruleType": 0,              // 必填：规则类型（0=固定题, 1=随机题）
          "questionId": 1,            // 固定题必填：题目ID
          "questionBankId": 1,        // 随机题必填：题库ID
          "questionType": 0,          // 可选：题型（0=单选, 1=多选, 2=判断, 3=填空, 4=简答题）
          "quantity": 1,              // 必填：题目数量（固定题应为1）
          "scorePerQuestion": 2,      // 必填：每题分值
          "sortOrder": 0              // 可选：规则排序，默认0
        }
      ]
    }
  ]
  ```
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": null
  }
  ```
- **Controller**: `ExamController.configureSections()`
- **业务逻辑**:
  - 固定题模式：需从所选题库中手动勾选具体题目，确定题目顺序
  - 随机题目/选项模式：仅需确认各题库抽取数量，系统后续自动随机生成
  - 分值校准：按题型差异化设置单题分值后，系统自动核算"各题库题目数量×对应题型分值"的总和
  - 若与预设总分不一致，弹窗提示调整（可手动微调单题分值，系统同步更新总分）
  - 防作弊规则关联：选择"随机选项"模式时，自动启用"选项随机打乱"规则
- **校验规则**:
  1. 固定题模式：`ruleType=0` 时，`questionId` 必填，`quantity` 必须为1
  2. 随机题模式：`ruleType=1` 时，`questionBankId` 和 `quantity` 必填
  3. 各题型分值×题目数量的总和应等于试卷总分（允许手动微调）
- **错误响应示例**:
  - **401 Unauthorized** - 未认证或token无效
    ```json
    {
      "code": 401,
      "message": "未登录或token已过期",
      "loginUrl": "https://dev.ai-plus.corporate-advisory.cn?appId=...",
      "needLogin": true
    }
    ```
  - **400 Bad Request** - 请求参数验证失败
    ```json
    {
      "code": 400,
      "message": "请求参数验证失败: title不能为空",
      "data": null
    }
    ```
  - **400 Bad Request** - 固定题模式缺少题目ID
    ```json
    {
      "code": 400,
      "message": "固定题模式必须提供题目ID",
      "data": null
    }
    ```
  - **400 Bad Request** - 固定题数量必须为1
    ```json
    {
      "code": 400,
      "message": "固定题模式的题目数量必须为1",
      "data": null
    }
    ```
  - **400 Bad Request** - 随机题模式缺少题库ID
    ```json
    {
      "code": 400,
      "message": "随机题模式必须提供题库ID和题目数量",
      "data": null
    }
    ```
  - **400 Bad Request** - 题目不存在
    ```json
    {
      "code": 400,
      "message": "题目不存在或不属于所选题库",
      "data": null
    }
    ```
  - **400 Bad Request** - 分值总和与总分不一致
    ```json
    {
      "code": 400,
      "message": "各题型分值×题目数量的总和与试卷总分不一致，请调整",
      "data": null
    }
    ```
  - **404 Not Found** - 试卷不存在
    ```json
    {
      "code": 404,
      "message": "试卷不存在",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "配置模块失败: [具体错误信息]",
      "data": null
    }
    ```

#### 4. 发布试卷（第四步：生命周期状态管理）
- **接口路径**: `POST /api/exams/{id}/publish`(已测试)
- **完整URL**: `http://localhost:8081/api/exams/{id}/publish`
- **功能说明**: 发布试卷，将状态从"草稿"流转至"已发布"（对考生可见）
- **路径参数**:
  - `id`: 试卷ID
- **请求参数**:
  ```json
  {
    "reason": "配置完成"  // 可选：发布原因
  }
  ```
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-Operator-Id`: 操作人ID（可选，当前实现方式，建议从token中解析）
  - `Content-Type`: `application/json`
- **请求示例**:
  - **URL**: `POST http://localhost:8081/api/exams/1/publish`
  - **请求体**:
    ```json
    {
      "reason": "配置完成"
    }
    ```
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "id": 1,
      "status": 1,
      "publishedAt": "2025-01-01 10:00:00",
      "publishedBy": 123
    }
  }
  ```
- **Controller**: `ExamController.publishExam()`
- **业务逻辑**:
  - 配置完成后，试卷默认进入"草稿"状态
  - 管理员确认无误后，手动点击"发布"按钮，流转至"已发布"状态
  - 状态切换约束：需确认配置完整（系统校验：总分、合格分、考试时长、题库及题目数量均已设置）
  - 所有状态切换均记录操作人ID、操作时间到 `wcu_exam_status_logs` 表
- **校验规则**:
  1. 试卷必须处于草稿状态（status=0）
  2. 配置完整性校验：
     - 总分、合格分、考试时长必须设置
     - 至少配置一个题库
     - 至少配置一个模块和规则
     - 各题型分值×题目数量的总和应等于试卷总分
- **错误响应示例**:
  - **400 Bad Request** - 试卷不是草稿状态
    ```json
    {
      "code": 400,
      "message": "只能发布草稿状态的试卷",
      "data": null
    }
    ```
  - **400 Bad Request** - 配置不完整
    ```json
    {
      "code": 400,
      "message": "试卷配置不完整，请先完成基础信息、题库和模块配置",
      "data": null
    }
    ```
  - **400 Bad Request** - 未配置题库
    ```json
    {
      "code": 400,
      "message": "至少需要配置一个题库",
      "data": null
    }
    ```
  - **400 Bad Request** - 未配置模块和规则
    ```json
    {
      "code": 400,
      "message": "至少需要配置一个模块和规则",
      "data": null
    }
    ```
  - **400 Bad Request** - 分值总和与总分不一致
    ```json
    {
      "code": 400,
      "message": "各题型分值×题目数量的总和与试卷总分不一致",
      "data": null
    }
    ```
  - **404 Not Found** - 试卷不存在
    ```json
    {
      "code": 404,
      "message": "试卷不存在",
      "data": null
    }
    ```
  - **403 Forbidden** - 无权限操作
    ```json
    {
      "code": 403,
      "message": "您没有权限发布此试卷",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "发布试卷失败: [具体错误信息]",
      "data": null
    }
    ```

#### 5. 下架试卷
- **接口路径**: `POST /api/exams/{id}/take-down`(已测试)
- **完整URL**: `http://localhost:8081/api/exams/{id}/take-down`
- **功能说明**: 下架试卷，将状态从"已发布"流转至"已下架"（暂停新考生报名，已报名考生可继续考试）
- **路径参数**:
  - `id`: 试卷ID
- **请求参数**:
  ```json
  {
    "reason": "需要修改"  // 可选：下架原因
  }
  ```
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-Operator-Id`: 操作人ID（可选，当前实现方式，建议从token中解析）
  - `Content-Type`: `application/json`
- **请求示例**:
  - **URL**: `POST http://localhost:8081/api/exams/1/take-down`
  - **请求体**:
    ```json
    {
      "reason": "需要修改"
    }
    ```
- **Controller**: `ExamController.takeDownExam()`
- **业务逻辑**:
  - 已发布→已下架：管理员手动触发
  - 触发后暂停新考生报名，已报名考生可继续考试
  - 记录状态切换日志
- **错误响应示例**:
  - **400 Bad Request** - 试卷不是已发布状态
    ```json
    {
      "code": 400,
      "message": "只能下架已发布状态的试卷",
      "data": null
    }
    ```
  - **404 Not Found** - 试卷不存在
    ```json
    {
      "code": 404,
      "message": "试卷不存在",
      "data": null
    }
    ```
  - **403 Forbidden** - 无权限操作
    ```json
    {
      "code": 403,
      "message": "您没有权限下架此试卷",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "下架试卷失败: [具体错误信息]",
      "data": null
    }
    ```

#### 6. 设置试卷过期
- **接口路径**: `POST /api/exams/{id}/expire`(已测试)
- **完整URL**: `http://localhost:8081/api/exams/{id}/expire`
- **功能说明**: 设置试卷过期，将状态流转至"已过期"（禁止所有考生进入）
- **路径参数**:
  - `id`: 试卷ID
- **请求参数**:
  ```json
  {
    "reason": "已过期",                    // 可选：过期原因
    "expiresAt": "2025-12-31 23:59:59"    // 可选：过期时间（不提供则立即过期，格式：YYYY-MM-DD HH:mm:ss）
  }
  ```
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-Operator-Id`: 操作人ID（可选，当前实现方式，建议从token中解析）
  - `Content-Type`: `application/json`
- **请求示例**:
  - **URL**: `POST http://localhost:8081/api/exams/1/expire`
  - **请求体**:
    ```json
    {
      "reason": "已过期",
      "expiresAt": "2025-12-31 23:59:59"
    }
    ```
- **Controller**: `ExamController.expireExam()`
- **业务逻辑**:
  - 已下架→过期：系统按预设有效期自动触发，或管理员手动设置过期时间
  - 过期后禁止所有考生进入，记录留存
- **错误响应示例**:
  - **400 Bad Request** - 过期时间无效
    ```json
    {
      "code": 400,
      "message": "过期时间不能早于当前时间",
      "data": null
    }
    ```
  - **404 Not Found** - 试卷不存在
    ```json
    {
      "code": 404,
      "message": "试卷不存在",
      "data": null
    }
    ```
  - **403 Forbidden** - 无权限操作
    ```json
    {
      "code": 403,
      "message": "您没有权限设置此试卷过期",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "设置试卷过期失败: [具体错误信息]",
      "data": null
    }
    ```

#### 7. 查询试卷详情
- **接口路径**: `GET /api/exams/{id}`
- **完整URL**: `http://localhost:8081/api/exams/{id}`
- **功能说明**: 查询试卷详情（包含模块、规则、题库关联等信息）
- **路径参数**:
  - `id`: 试卷ID
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
- **请求示例**:
  - **URL**: `GET http://localhost:8081/api/exams/1`
  - **说明**: 此接口为GET请求，无请求体，无查询参数
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "id": 1,
      "title": "Java基础考试",
      "status": 1,
      "sections": [...],
      "questionBanks": [...]
    }
  }
  ```
- **Controller**: `ExamController.getExam()`
- **错误响应示例**:
  - **404 Not Found** - 试卷不存在
    ```json
    {
      "code": 404,
      "message": "试卷不存在",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "查询试卷失败: [具体错误信息]",
      "data": null
    }
    ```

#### 8. 查询试卷列表（权限过滤）
- **接口路径**: `GET /api/exams`
- **完整URL**: `http://localhost:8081/api/exams?enterpriseId=xxx`
- **功能说明**: 查询试卷列表，根据操作人权限进行过滤
- **请求参数**:
  - `enterpriseId`（可选）: 机构ID
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-Operator-Id`: 操作人ID（可选，当前实现方式，建议从token中解析）
- **请求示例**:
  - **URL**: `GET http://localhost:8081/api/exams?enterpriseId=1`
  - **说明**: 此接口为GET请求，无请求体，参数通过URL查询参数传递
- **Controller**: `ExamController.getExams()`
- **业务逻辑**:
  - 总管理员可查看所有试卷
  - 机构管理员限本机构试卷
- **错误响应示例**:
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "查询试卷列表失败: [具体错误信息]",
      "data": null
    }
    ```

#### 9. 查询可选题库范围
- **接口路径**: `GET /api/exams/{id}/available-question-banks`
- **完整URL**: `http://localhost:8081/api/exams/{id}/available-question-banks`
- **功能说明**: 根据试卷的关联形态和操作人权限，查询可选题库ID列表
- **路径参数**:
  - `id`: 试卷ID
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-Operator-Id`: 操作人ID（可选，当前实现方式，建议从token中解析）
- **请求示例**:
  - **URL**: `GET http://localhost:8081/api/exams/1/available-question-banks`
  - **说明**: 此接口为GET请求，无请求体，无查询参数
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": [1, 2, 3]
  }
  ```
- **Controller**: `ExamController.getAvailableQuestionBanks()`
- **业务逻辑**:
  - 挂靠课程：可选该课程及子章节题库（机构限本机构，总管理员不限）
  - 不挂靠课程：可选全量题库（权限同前）
- **错误响应示例**:
  - **404 Not Found** - 试卷不存在
    ```json
    {
      "code": 404,
      "message": "试卷不存在",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "查询可选题库失败: [具体错误信息]",
      "data": null
    }
    ```

#### 10. 使用模板创建试卷
- **接口路径**: `POST /api/exams/from-template/{templateId}`
- **完整URL**: `http://localhost:8081/api/exams/from-template/{templateId}`
- **功能说明**: 使用预设模板创建试卷，调用后可微调
- **路径参数**:
  - `templateId`: 模板ID
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-Operator-Id`: 操作人ID（可选，当前实现方式，建议从token中解析）
- **请求示例**:
  - **URL**: `POST http://localhost:8081/api/exams/from-template/1`
  - **说明**: 此接口为POST请求，无请求体，无查询参数
- **Controller**: `ExamController.createExamFromTemplate()`
- **业务逻辑**:
  - 直接调用预设模板（含基础信息+题库配置）
  - 调用后可微调，减少重复操作
- **错误响应示例**:
  - **404 Not Found** - 模板不存在
    ```json
    {
      "code": 404,
      "message": "模板不存在",
      "data": null
    }
    ```
  - **403 Forbidden** - 无权限使用该模板
    ```json
    {
      "code": 403,
      "message": "您没有权限使用此模板",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "使用模板创建试卷失败: [具体错误信息]",
      "data": null
    }
    ```

---

### 考生端接口

#### 11. 报名考试（准入校验）
- **接口路径**: `POST /api/exam-registrations`
- **完整URL**: `http://localhost:8081/api/exam-registrations?examId=xxx`
- **功能说明**: 报名考试，完成准入校验（付费/次数/有效期）
- **请求参数**:
  ```json
  {
    "examId": 1  // 必填：试卷ID
  }
  ```
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-User-Id`: 用户ID（可选，当前实现方式，建议从token中解析）
  - `Content-Type`: `application/json`
- **请求示例**:
  - **URL**: `POST http://localhost:8081/api/exam-registrations`
  - **请求体**:
    ```json
    {
      "examId": 1
    }
    ```
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "id": 1,
      "userId": 123,
      "examId": 1,
      "status": 0,
      "createdAt": "2025-01-01 10:00:00"
    }
  }
  ```
- **Controller**: `ExamRegistrationController.register()`
- **业务逻辑**:
  - 验证付费（如需付费，检查是否已付费）
  - 验证考试次数（检查是否超过最大重考次数）
  - 验证有效期（检查报名是否过期）
  - 挂靠课程试卷仅对应学员可见
  - 未挂靠试卷支持精准推送/公开报名
- **错误响应示例**:
  - **400 Bad Request** - 试卷未发布
    ```json
    {
      "code": 400,
      "message": "试卷未发布，无法报名",
      "data": null
    }
    ```
  - **400 Bad Request** - 试卷已过期
    ```json
    {
      "code": 400,
      "message": "试卷已过期，无法报名",
      "data": null
    }
    ```
  - **400 Bad Request** - 试卷已下架
    ```json
    {
      "code": 400,
      "message": "试卷已下架，暂停报名",
      "data": null
    }
    ```
  - **400 Bad Request** - 需要付费
    ```json
    {
      "code": 400,
      "message": "此考试需要付费，请先完成支付",
      "data": null
    }
    ```
  - **400 Bad Request** - 超过最大重考次数
    ```json
    {
      "code": 400,
      "message": "已达到最大重考次数限制",
      "data": null
    }
    ```
  - **409 Conflict** - 已报名
    ```json
    {
      "code": 409,
      "message": "您已报名此考试",
      "data": null
    }
    ```
  - **403 Forbidden** - 无权限报名
    ```json
    {
      "code": 403,
      "message": "您没有权限报名此考试",
      "data": null
    }
    ```
  - **404 Not Found** - 试卷不存在
    ```json
    {
      "code": 404,
      "message": "试卷不存在",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "报名失败: [具体错误信息]",
      "data": null
    }
    ```

#### 12. 付费报名
- **接口路径**: `POST /api/exam-registrations/pay`
- **完整URL**: `http://localhost:8081/api/exam-registrations/pay?examId=xxx&paymentOrderNo=xxx`
- **功能说明**: 付费报名，支付成功后自动创建报名记录
- **请求参数**:
  ```json
  {
    "examId": 1,                          // 必填：试卷ID
    "paymentOrderNo": "PAY20250101123456"  // 必填：支付订单号
  }
  ```
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-User-Id`: 用户ID（可选，当前实现方式，建议从token中解析）
  - `Content-Type`: `application/json`
- **请求示例**:
  - **URL**: `POST http://localhost:8081/api/exam-registrations/pay`
  - **请求体**:
    ```json
    {
      "examId": 1,
      "paymentOrderNo": "PAY20250101123456"
    }
    ```
- **Controller**: `ExamRegistrationController.payAndRegister()`
- **业务逻辑**:
  - 考生支付后7日内有效
  - 逾期失效不退费（支付页面需明确告知考生）
- **错误响应示例**:
  - **400 Bad Request** - 支付订单号无效
    ```json
    {
      "code": 400,
      "message": "支付订单号不能为空",
      "data": null
    }
    ```
  - **400 Bad Request** - 支付订单不存在或未支付
    ```json
    {
      "code": 400,
      "message": "支付订单不存在或未支付成功",
      "data": null
    }
    ```
  - **400 Bad Request** - 支付订单金额不匹配
    ```json
    {
      "code": 400,
      "message": "支付订单金额与考试费用不匹配",
      "data": null
    }
    ```
  - **400 Bad Request** - 试卷未发布
    ```json
    {
      "code": 400,
      "message": "试卷未发布，无法报名",
      "data": null
    }
    ```
  - **400 Bad Request** - 试卷已过期
    ```json
    {
      "code": 400,
      "message": "试卷已过期，无法报名",
      "data": null
    }
    ```
  - **409 Conflict** - 已报名
    ```json
    {
      "code": 409,
      "message": "您已报名此考试",
      "data": null
    }
    ```
  - **404 Not Found** - 试卷不存在
    ```json
    {
      "code": 404,
      "message": "试卷不存在",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "付费报名失败: [具体错误信息]",
      "data": null
    }
    ```

#### 13. 校验用户是否可以参加考试
- **接口路径**: `GET /api/exam-registrations/check`
- **完整URL**: `http://localhost:8081/api/exam-registrations/check?examId=xxx`
- **功能说明**: 校验用户是否可以参加考试（付费/次数/有效期）
- **请求参数**:
  - `examId`（必填）: 试卷ID
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-User-Id`: 用户ID（可选，当前实现方式，建议从token中解析）
- **请求示例**:
  - **URL**: `GET http://localhost:8081/api/exam-registrations/check?examId=1`
  - **说明**: 此接口为GET请求，无请求体，参数通过URL查询参数传递
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": true
  }
  ```
- **Controller**: `ExamRegistrationController.canTakeExam()`
- **错误响应示例**:
  - **404 Not Found** - 试卷不存在
    ```json
    {
      "code": 404,
      "message": "试卷不存在",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "校验失败: [具体错误信息]",
      "data": null
    }
    ```

#### 14. 查询用户报名记录
- **接口路径**: `GET /api/exam-registrations`
- **完整URL**: `http://localhost:8081/api/exam-registrations?examId=xxx`
- **功能说明**: 查询用户报名记录
- **请求参数**:
  - `examId`（可选）: 试卷ID（不提供则查询所有）
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-User-Id`: 用户ID（可选，当前实现方式，建议从token中解析）
- **请求示例**:
  - **URL**: `GET http://localhost:8081/api/exam-registrations?examId=1`
  - **说明**: 此接口为GET请求，无请求体，参数通过URL查询参数传递
- **Controller**: `ExamRegistrationController.getUserRegistrations()`
- **错误响应示例**:
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "查询报名记录失败: [具体错误信息]",
      "data": null
    }
    ```

#### 15. 开始考试（准入校验通过后）
- **接口路径**: `POST /api/exam-attempts/start`
- **完整URL**: `http://localhost:8081/api/exam-attempts/start?examId=xxx`
- **功能说明**: 开始考试，生成题目快照（根据考试模式随机生成或固定题目）
- **请求参数**:
  ```json
  {
    "examId": 1  // 必填：试卷ID
  }
  ```
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-User-Id`: 用户ID（可选，当前实现方式，建议从token中解析）
  - `Content-Type`: `application/json`
- **请求示例**:
  - **URL**: `POST http://localhost:8081/api/exam-attempts/start`
  - **请求体**:
    ```json
    {
      "examId": 1
    }
    ```
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "id": 1,
      "examId": 1,
      "startedAt": "2025-01-01 10:00:00",
      "status": 0,
      "questionsSnapshot": {
        "questions": [...],
        "originalOrder": [...],
        "randomizedOrder": [...]
      }
    }
  }
  ```
- **Controller**: `ExamAttemptController.startExam()`
- **业务逻辑**:
  - 准入校验：验证付费、考试次数、有效期
  - 根据考试模式生成题目：
    - 固定题模式：按配置的题目顺序生成
    - 随机题目模式：从题库中随机抽取，选项顺序固定
    - 随机选项模式：从题库中随机抽取，选项顺序也随机打乱
  - 重复题率控制：同考生1月内重复题率≤30%，异考生核心题重复率≤20%
  - 保存题目快照（含题干、选项、分值、原始选项顺序和随机后顺序）
- **错误响应示例**:
  - **403 Forbidden** - 无权限参加考试
    ```json
    {
      "code": 403,
      "message": "您没有权限参加此考试，请先报名或付费",
      "data": null
    }
    ```
  - **400 Bad Request** - 未报名
    ```json
    {
      "code": 400,
      "message": "请先报名此考试",
      "data": null
    }
    ```
  - **400 Bad Request** - 报名已过期
    ```json
    {
      "code": 400,
      "message": "报名已过期，请重新报名",
      "data": null
    }
    ```
  - **400 Bad Request** - 需要付费
    ```json
    {
      "code": 400,
      "message": "此考试需要付费，请先完成支付",
      "data": null
    }
    ```
  - **400 Bad Request** - 超过最大重考次数
    ```json
    {
      "code": 400,
      "message": "已达到最大重考次数限制",
      "data": null
    }
    ```
  - **400 Bad Request** - 试卷未发布
    ```json
    {
      "code": 400,
      "message": "试卷未发布，无法开始考试",
      "data": null
    }
    ```
  - **400 Bad Request** - 试卷已过期
    ```json
    {
      "code": 400,
      "message": "试卷已过期，无法开始考试",
      "data": null
    }
    ```
  - **404 Not Found** - 试卷不存在
    ```json
    {
      "code": 404,
      "message": "试卷不存在",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "开始考试失败: [具体错误信息]",
      "data": null
    }
    ```

#### 16. 恢复考试（15分钟内）
- **接口路径**: `POST /api/exam-attempts/{attemptId}/resume`
- **完整URL**: `http://localhost:8081/api/exam-attempts/{attemptId}/resume`
- **功能说明**: 恢复考试，15分钟内可恢复考试，超时自动交卷
- **路径参数**:
  - `attemptId`: 考试记录ID
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-User-Id`: 用户ID（可选，当前实现方式，建议从token中解析）
- **请求示例**:
  - **URL**: `POST http://localhost:8081/api/exam-attempts/1/resume`
  - **说明**: 此接口为POST请求，无请求体，无查询参数
- **Controller**: `ExamAttemptController.resumeExam()`
- **业务逻辑**:
  - 中途退出：15分钟内可恢复考试
  - 超时自动交卷（根据试卷的 `resumeTimeoutMinutes` 配置）
- **错误响应示例**:
  - **400 Bad Request** - 考试记录不存在
    ```json
    {
      "code": 400,
      "message": "考试记录不存在",
      "data": null
    }
    ```
  - **400 Bad Request** - 不是进行中状态
    ```json
    {
      "code": 400,
      "message": "只能恢复进行中的考试",
      "data": null
    }
    ```
  - **400 Bad Request** - 恢复超时
    ```json
    {
      "code": 400,
      "message": "恢复时间已超时，考试已自动交卷",
      "data": null
    }
    ```
  - **403 Forbidden** - 无权限恢复
    ```json
    {
      "code": 403,
      "message": "您没有权限恢复此考试",
      "data": null
    }
    ```
  - **404 Not Found** - 考试记录不存在
    ```json
    {
      "code": 404,
      "message": "考试记录不存在",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "恢复考试失败: [具体错误信息]",
      "data": null
    }
    ```

#### 17. 提交答案
- **接口路径**: `POST /api/exam-attempts/{attemptId}/answers`
- **完整URL**: `http://localhost:8081/api/exam-attempts/{attemptId}/answers`
- **功能说明**: 提交答案，实时保存用户答案
- **路径参数**:
  - `attemptId`: 考试记录ID
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-User-Id`: 用户ID（可选，当前实现方式，建议从token中解析）
- **请求参数**:
  ```json
  {
    "1": "A",              // questionId: answer（单选题）
    "2": ["A", "B"],       // questionId: answers（多选题）
    "3": "正确",           // questionId: answer（判断题）
    "4": ["答案1", "答案2"] // questionId: answers（填空题）
  }
  ```
- **请求示例**:
  - **URL**: `POST http://localhost:8081/api/exam-attempts/1/answers`
  - **请求体**:
    ```json
    {
      "1": "A",
      "2": ["A", "B"],
      "3": "正确",
      "4": ["答案1", "答案2"]
    }
    ```
- **Controller**: `ExamAttemptController.submitAnswer()`
- **业务逻辑**:
  - 实时保存用户答案到 `user_answers` 字段（JSON格式）
  - 支持单选、多选、判断、填空、简答题等题型
- **错误响应示例**:
  - **401 Unauthorized** - 未认证或token无效
    ```json
    {
      "code": 401,
      "message": "未登录或token已过期",
      "loginUrl": "https://dev.ai-plus.corporate-advisory.cn?appId=...",
      "needLogin": true
    }
    ```
  - **400 Bad Request** - 请求参数验证失败
    ```json
    {
      "code": 400,
      "message": "请求参数验证失败: 答案格式不正确",
      "data": null
    }
    ```
  - **400 Bad Request** - 考试记录不存在
    ```json
    {
      "code": 400,
      "message": "考试记录不存在",
      "data": null
    }
    ```
  - **400 Bad Request** - 不是进行中状态
    ```json
    {
      "code": 400,
      "message": "只能提交进行中考试的答案",
      "data": null
    }
    ```
  - **400 Bad Request** - 题目不存在
    ```json
    {
      "code": 400,
      "message": "题目不存在于此考试中",
      "data": null
    }
    ```
  - **403 Forbidden** - 无权限提交
    ```json
    {
      "code": 403,
      "message": "您没有权限提交此考试的答案",
      "data": null
    }
    ```
  - **404 Not Found** - 考试记录不存在
    ```json
    {
      "code": 404,
      "message": "考试记录不存在",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "提交答案失败: [具体错误信息]",
      "data": null
    }
    ```

#### 18. 交卷（自动评分）
- **接口路径**: `POST /api/exam-attempts/{attemptId}/submit`
- **完整URL**: `http://localhost:8081/api/exam-attempts/{attemptId}/submit`
- **功能说明**: 交卷，自动评分并计算总分
- **路径参数**:
  - `attemptId`: 考试记录ID
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-User-Id`: 用户ID（可选，当前实现方式，建议从token中解析）
- **请求示例**:
  - **URL**: `POST http://localhost:8081/api/exam-attempts/1/submit`
  - **说明**: 此接口为POST请求，无请求体，无查询参数
- **响应示例**:
  ```json
  {
    "code": 200,
    "message": "success",
    "data": {
      "id": 1,
      "totalScore": 85.5,
      "isPassed": true,
      "status": 1,
      "finishedAt": "2025-01-01 11:00:00",
      "explanationAvailableAt": "2025-01-01 12:00:00"
    }
  }
  ```
- **Controller**: `ExamAttemptController.submitExam()`
- **业务逻辑**:
  - 即时出分：交卷后自动评分
  - 根据 `questionsSnapshot` 和 `userAnswers` 进行对比
  - 按题型计算分值（单选/多选/判断/填空/简答题）
  - 计算总分并判断是否通过（`totalScore >= passingScore`）
  - 1小时开放错题解析：考试完成后1小时开放答案解析（`explanationAvailableAt`）
  - 记录答题历史到 `wcu_exam_question_history` 表（用于重复题率控制）
- **错误响应示例**:
  - **400 Bad Request** - 考试记录不存在
    ```json
    {
      "code": 400,
      "message": "考试记录不存在",
      "data": null
    }
    ```
  - **400 Bad Request** - 不是进行中状态
    ```json
    {
      "code": 400,
      "message": "只能交卷进行中的考试",
      "data": null
    }
    ```
  - **400 Bad Request** - 考试已交卷
    ```json
    {
      "code": 400,
      "message": "考试已交卷，无法重复提交",
      "data": null
    }
    ```
  - **403 Forbidden** - 无权限交卷
    ```json
    {
      "code": 403,
      "message": "您没有权限交卷此考试",
      "data": null
    }
    ```
  - **404 Not Found** - 考试记录不存在
    ```json
    {
      "code": 404,
      "message": "考试记录不存在",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "交卷失败: [具体错误信息]",
      "data": null
    }
    ```

#### 19. 记录切屏行为
- **接口路径**: `POST /api/exam-attempts/{attemptId}/screen-switch`
- **完整URL**: `http://localhost:8081/api/exam-attempts/{attemptId}/screen-switch?durationSeconds=5`
- **功能说明**: 记录切屏行为，用于防作弊监控
- **路径参数**:
  - `attemptId`: 考试记录ID
- **请求参数**:
  ```json
  {
    "durationSeconds": 5  // 必填：切屏时长（秒）
  }
  ```
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `Content-Type`: `application/json`
- **请求示例**:
  - **URL**: `POST http://localhost:8081/api/exam-attempts/1/screen-switch`
  - **请求体**:
    ```json
    {
      "durationSeconds": 5
    }
    ```
- **Controller**: `ExamAttemptController.recordScreenSwitch()`
- **业务逻辑**:
  - 单次限3次切屏，累计超时1分钟视为作弊（自动交卷，成绩无效）
  - 检查切屏次数和累计时长
  - 超过限制自动标记为作弊，状态改为4，成绩无效
- **错误响应示例**:
  - **401 Unauthorized** - 未认证或token无效
    ```json
    {
      "code": 401,
      "message": "未登录或token已过期",
      "loginUrl": "https://dev.ai-plus.corporate-advisory.cn?appId=...",
      "needLogin": true
    }
    ```
  - **400 Bad Request** - 请求参数验证失败
    ```json
    {
      "code": 400,
      "message": "请求参数验证失败: durationSeconds不能为空",
      "data": null
    }
    ```
  - **400 Bad Request** - 考试记录不存在
    ```json
    {
      "code": 400,
      "message": "考试记录不存在",
      "data": null
    }
    ```
  - **400 Bad Request** - 不是进行中状态
    ```json
    {
      "code": 400,
      "message": "只能记录进行中考试的切屏行为",
      "data": null
    }
    ```
  - **404 Not Found** - 考试记录不存在
    ```json
    {
      "code": 404,
      "message": "考试记录不存在",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "记录切屏失败: [具体错误信息]",
      "data": null
    }
    ```

#### 20. 记录摄像头抓拍
- **接口路径**: `POST /api/exam-attempts/{attemptId}/camera-snapshot`
- **完整URL**: `http://localhost:8081/api/exam-attempts/{attemptId}/camera-snapshot?imageUrl=xxx`
- **功能说明**: 记录摄像头抓拍，用于防作弊监控
- **路径参数**:
  - `attemptId`: 考试记录ID
- **请求参数**:
  ```json
  {
    "imageUrl": "https://example.com/snapshot.jpg"  // 必填：抓拍图片URL
  }
  ```
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `Content-Type`: `application/json`
- **请求示例**:
  - **URL**: `POST http://localhost:8081/api/exam-attempts/1/camera-snapshot`
  - **请求体**:
    ```json
    {
      "imageUrl": "https://example.com/snapshot.jpg"
    }
    ```
- **Controller**: `ExamAttemptController.recordCameraSnapshot()`
- **业务逻辑**:
  - 支持摄像头抓拍
  - 抓拍记录保存到 `camera_snapshots` 字段（JSON数组，存储抓拍时间戳和图片URL）
- **错误响应示例**:
  - **401 Unauthorized** - 未认证或token无效
    ```json
    {
      "code": 401,
      "message": "未登录或token已过期",
      "loginUrl": "https://dev.ai-plus.corporate-advisory.cn?appId=...",
      "needLogin": true
    }
    ```
  - **400 Bad Request** - 请求参数验证失败
    ```json
    {
      "code": 400,
      "message": "请求参数验证失败: imageUrl不能为空",
      "data": null
    }
    ```
  - **400 Bad Request** - 考试记录不存在
    ```json
    {
      "code": 400,
      "message": "考试记录不存在",
      "data": null
    }
    ```
  - **400 Bad Request** - 不是进行中状态
    ```json
    {
      "code": 400,
      "message": "只能记录进行中考试的抓拍",
      "data": null
    }
    ```
  - **404 Not Found** - 考试记录不存在
    ```json
    {
      "code": 404,
      "message": "考试记录不存在",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "记录抓拍失败: [具体错误信息]",
      "data": null
    }
    ```

#### 21. 查询用户考试记录
- **接口路径**: `GET /api/exam-attempts`
- **完整URL**: `http://localhost:8081/api/exam-attempts?examId=xxx`
- **功能说明**: 查询用户考试记录列表
- **请求参数**:
  - `examId`（可选）: 试卷ID（不提供则查询所有）
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-User-Id`: 用户ID（可选，当前实现方式，建议从token中解析）
- **请求示例**:
  - **URL**: `GET http://localhost:8081/api/exam-attempts?examId=1`
  - **说明**: 此接口为GET请求，无请求体，参数通过URL查询参数传递
- **Controller**: `ExamAttemptController.getUserAttempts()`
- **错误响应示例**:
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "查询考试记录失败: [具体错误信息]",
      "data": null
    }
    ```

#### 22. 查询考试记录详情（含错题解析）
- **接口路径**: `GET /api/exam-attempts/{attemptId}`
- **完整URL**: `http://localhost:8081/api/exam-attempts/{attemptId}`
- **功能说明**: 查询考试记录详情，包含错题解析（1小时后开放）
- **路径参数**:
  - `attemptId`: 考试记录ID
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-User-Id`: 用户ID（可选，当前实现方式，建议从token中解析）
- **请求示例**:
  - **URL**: `GET http://localhost:8081/api/exam-attempts/1`
  - **说明**: 此接口为GET请求，无请求体，无查询参数
- **Controller**: `ExamAttemptController.getAttempt()`
- **业务逻辑**:
  - 1小时开放错题解析：考试完成后1小时开放答案解析
  - 检查 `explanationAvailableAt` 时间，未到时间不返回解析
- **错误响应示例**:
  - **404 Not Found** - 考试记录不存在
    ```json
    {
      "code": 404,
      "message": "考试记录不存在",
      "data": null
    }
    ```
  - **403 Forbidden** - 无权限查看
    ```json
    {
      "code": 403,
      "message": "您没有权限查看此考试记录",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "查询考试记录失败: [具体错误信息]",
      "data": null
    }
    ```

#### 23. 申诉
- **接口路径**: `POST /api/exam-attempts/{attemptId}/appeal`
- **完整URL**: `http://localhost:8081/api/exam-attempts/{attemptId}/appeal?reason=申诉原因`
- **功能说明**: 申诉，考生可对成绩进行申诉
- **路径参数**:
  - `attemptId`: 考试记录ID
- **请求参数**:
  ```json
  {
    "reason": "成绩有误，请重新审核"  // 必填：申诉原因
  }
  ```
- **请求头**:
  - `Authorization`: Bearer token（必填，用于身份认证）
  - `X-User-Id`: 用户ID（可选，当前实现方式，建议从token中解析）
  - `Content-Type`: `application/json`
- **请求示例**:
  - **URL**: `POST http://localhost:8081/api/exam-attempts/1/appeal`
  - **请求体**:
    ```json
    {
      "reason": "成绩有误，请重新审核"
    }
    ```
- **Controller**: `ExamAttemptController.appeal()`
- **业务逻辑**:
  - 支持申诉：考生可对成绩进行申诉
  - 申诉状态：0=无申诉, 1=申诉中, 2=申诉通过, 3=申诉驳回
- **错误响应示例**:
  - **401 Unauthorized** - 未认证或token无效
    ```json
    {
      "code": 401,
      "message": "未登录或token已过期",
      "loginUrl": "https://dev.ai-plus.corporate-advisory.cn?appId=...",
      "needLogin": true
    }
    ```
  - **400 Bad Request** - 请求参数验证失败
    ```json
    {
      "code": 400,
      "message": "请求参数验证失败: reason不能为空",
      "data": null
    }
    ```
  - **400 Bad Request** - 考试记录不存在
    ```json
    {
      "code": 400,
      "message": "考试记录不存在",
      "data": null
    }
    ```
  - **400 Bad Request** - 考试未完成
    ```json
    {
      "code": 400,
      "message": "只能对已完成的考试进行申诉",
      "data": null
    }
    ```
  - **400 Bad Request** - 已申诉
    ```json
    {
      "code": 400,
      "message": "您已提交申诉，请勿重复提交",
      "data": null
    }
    ```
  - **403 Forbidden** - 无权限申诉
    ```json
    {
      "code": 403,
      "message": "您没有权限申诉此考试",
      "data": null
    }
    ```
  - **404 Not Found** - 考试记录不存在
    ```json
    {
      "code": 404,
      "message": "考试记录不存在",
      "data": null
    }
    ```
  - **500 Internal Server Error** - 服务器内部错误
    ```json
    {
      "code": 500,
      "message": "申诉失败: [具体错误信息]",
      "data": null
    }
    ```

---

### 接口汇总表

| 序号 | 接口路径（相对路径） | 完整URL | 方法 | 功能说明 | Controller方法 | 类型 |
|-----|---------|---------|------|---------|---------------|------|
| 1 | `/exams/save` | `http://localhost:8081/api/exams/save` | POST | 创建或更新试卷（第一步：基础信息配置） | `ExamController.saveExam()` | 管理员端 |
| 2 | `/exams/{id}/question-banks` | `http://localhost:8081/api/exams/{id}/question-banks` | POST | 配置试卷题库（第二步：题库选择） | `ExamController.configureQuestionBanks()` | 管理员端 |
| 3 | `/exams/{id}/selected-questions` | `http://localhost:8081/api/exams/{id}/selected-questions` | POST | 保存选中题目（固定题模式：临时保存选中的题目） | `ExamController.saveSelectedQuestions()` | 管理员端 |
| 4 | `/exams/{id}/selected-questions` | `http://localhost:8081/api/exams/{id}/selected-questions` | GET | 查询选中题目列表（固定题模式：获取已保存的选中题目） | `ExamController.getSelectedQuestions()` | 管理员端 |
| 5 | `/exams/{id}/sections` | `http://localhost:8081/api/exams/{id}/sections` | POST | 配置试卷模块和规则（第三步：题目与考试规则细化） | `ExamController.configureSections()` | 管理员端 |
| 6 | `/exams/{id}/publish` | `http://localhost:8081/api/exams/{id}/publish` | POST | 发布试卷（第四步：生命周期状态管理） | `ExamController.publishExam()` | 管理员端 |
| 7 | `/exams/{id}/take-down` | `http://localhost:8081/api/exams/{id}/take-down` | POST | 下架试卷 | `ExamController.takeDownExam()` | 管理员端 |
| 8 | `/exams/{id}/expire` | `http://localhost:8081/api/exams/{id}/expire` | POST | 设置试卷过期 | `ExamController.expireExam()` | 管理员端 |
| 9 | `/exams/{id}` | `http://localhost:8081/api/exams/{id}` | GET | 查询试卷详情 | `ExamController.getExam()` | 管理员端 |
| 10 | `/exams` | `http://localhost:8081/api/exams` | GET | 查询试卷列表（权限过滤） | `ExamController.getExams()` | 管理员端 |
| 11 | `/exams/{id}/available-question-banks` | `http://localhost:8081/api/exams/{id}/available-question-banks` | GET | 查询可选题库范围 | `ExamController.getAvailableQuestionBanks()` | 管理员端 |
| 12 | `/exams/from-template/{templateId}` | `http://localhost:8081/api/exams/from-template/{templateId}` | POST | 使用模板创建试卷 | `ExamController.createExamFromTemplate()` | 管理员端 |
| 13 | `/exam-registrations` | `http://localhost:8081/api/exam-registrations` | POST | 报名考试（准入校验） | `ExamRegistrationController.register()` | 考生端 |
| 14 | `/exam-registrations/pay` | `http://localhost:8081/api/exam-registrations/pay` | POST | 付费报名 | `ExamRegistrationController.payAndRegister()` | 考生端 |
| 15 | `/exam-registrations/check` | `http://localhost:8081/api/exam-registrations/check` | GET | 校验用户是否可以参加考试 | `ExamRegistrationController.canTakeExam()` | 考生端 |
| 16 | `/exam-registrations` | `http://localhost:8081/api/exam-registrations` | GET | 查询用户报名记录 | `ExamRegistrationController.getUserRegistrations()` | 考生端 |
| 17 | `/exam-attempts/start` | `http://localhost:8081/api/exam-attempts/start` | POST | 开始考试（准入校验通过后） | `ExamAttemptController.startExam()` | 考生端 |
| 18 | `/exam-attempts/{attemptId}/resume` | `http://localhost:8081/api/exam-attempts/{attemptId}/resume` | POST | 恢复考试（15分钟内） | `ExamAttemptController.resumeExam()` | 考生端 |
| 19 | `/exam-attempts/{attemptId}/answers` | `http://localhost:8081/api/exam-attempts/{attemptId}/answers` | POST | 提交答案 | `ExamAttemptController.submitAnswer()` | 考生端 |
| 20 | `/exam-attempts/{attemptId}/submit` | `http://localhost:8081/api/exam-attempts/{attemptId}/submit` | POST | 交卷（自动评分） | `ExamAttemptController.submitExam()` | 考生端 |
| 21 | `/exam-attempts/{attemptId}/screen-switch` | `http://localhost:8081/api/exam-attempts/{attemptId}/screen-switch` | POST | 记录切屏行为 | `ExamAttemptController.recordScreenSwitch()` | 考生端 |
| 22 | `/exam-attempts/{attemptId}/camera-snapshot` | `http://localhost:8081/api/exam-attempts/{attemptId}/camera-snapshot` | POST | 记录摄像头抓拍 | `ExamAttemptController.recordCameraSnapshot()` | 考生端 |
| 23 | `/exam-attempts` | `http://localhost:8081/api/exam-attempts` | GET | 查询用户考试记录 | `ExamAttemptController.getUserAttempts()` | 考生端 |
| 24 | `/exam-attempts/{attemptId}` | `http://localhost:8081/api/exam-attempts/{attemptId}` | GET | 查询考试记录详情（含错题解析） | `ExamAttemptController.getAttempt()` | 考生端 |
| 25 | `/exam-attempts/{attemptId}/appeal` | `http://localhost:8081/api/exam-attempts/{attemptId}/appeal` | POST | 申诉 | `ExamAttemptController.appeal()` | 考生端 |

---

## 二、实现总结

### 已完成功能（80%）

#### 1. 数据层（100%）
- ✅ **10个Entity类**：完整映射所有数据库表
  - `Exam` - 试卷主表
  - `ExamSection` - 试卷内容模块
  - `ExamSectionRule` - 模块选题规则
  - `ExamAttempt` - 用户考试记录及答题快照
  - `ExamQuestionBank` - 试卷与题库关联表
  - `ExamStatusLog` - 试卷状态切换操作日志
  - `ExamTemplate` - 试卷配置模板
  - `ExamRegistration` - 考试报名记录
  - `ExamQuestionHistory` - 考生历史答题记录
  - `ExamCoreQuestion` - 试卷核心题目标记

- ✅ **10个Repository接口**：包含多种查询方法
  - 所有实体对应的Repository接口已创建
  - 包含常用查询方法（按ID、按状态、按用户等）

#### 2. 服务层（接口已定义，实现待完成）
- ✅ **ExamService接口**：试卷管理核心业务逻辑
  - 创建或更新试卷（saveExam方法，带id为更新，不带id为新增）
  - 配置题库和规则
  - 状态管理（发布/下架/过期）
  - 权限过滤
  - 配置完整性校验

- ✅ **ExamAttemptService接口**：考试记录业务逻辑
  - 开始/恢复考试
  - 提交答案
  - 自动评分
  - 防作弊检测
  - 申诉处理

- ✅ **ExamRegistrationService接口**：报名业务逻辑
  - 报名/付费报名
  - 准入校验（付费/次数/有效期）
  - 报名记录管理

#### 3. Controller层（100%）
- ✅ **ExamController**：管理员端试卷管理 REST API 控制器（13个接口）
  - 包含：创建/更新试卷、配置题库、保存选中题目、查询选中题目、配置模块和规则、发布/下架/过期、查询详情/列表、查询可选题库、使用模板创建
- ✅ **ExamAttemptController**：考生端考试过程 REST API 控制器（9个接口）
- ✅ **ExamRegistrationController**：考生端报名 REST API 控制器（4个接口）

### 待完成功能（20%）

#### 1. Service实现类（核心业务逻辑）
需要实现以下Service接口：

1. **ExamServiceImpl** - 试卷管理核心业务逻辑
   - 创建或更新试卷（saveExam方法，带id为更新，不带id为新增）
   - 配置题库和规则
   - 保存选中题目（固定题模式下临时保存选中的题目列表）
   - 查询选中题目列表（从规则中提取或返回临时保存的题目列表）
   - 状态管理（发布/下架/过期）
   - 权限过滤（机构管理员/总管理员）
   - 配置完整性校验
   - 题库范围筛选（根据关联形态）

2. **ExamAttemptServiceImpl** - 考试记录业务逻辑
   - 开始/恢复考试
   - 提交答案
   - 自动评分算法
   - 防作弊检测（切屏次数/时长）
   - 重复题率控制（同考生1月内≤30%，异考生核心题≤20%）
   - 申诉处理

3. **ExamRegistrationServiceImpl** - 报名业务逻辑
   - 报名/付费报名
   - 准入校验（付费/次数/有效期）
   - 报名记录管理

#### 2. 核心业务逻辑实现要点

##### 题库范围筛选逻辑
```java
// 挂靠课程：可选该课程及子章节题库
// 不挂靠课程：可选全量题库（受权限过滤）
// 机构管理员仅显示本机构所属题库，总管理员显示全量筛选后题库
```

##### 重复题率控制
```java
// 同考生1月内重复题率≤30%
// 异考生核心题重复率≤20%
// 需要查询ExamQuestionHistory表进行统计
```

##### 自动评分逻辑
```java
// 根据questionsSnapshot和userAnswers进行对比
// 按题型计算分值（单选/多选/判断/填空/简答题）
// 计算总分并判断是否通过
```

##### 防作弊检测
```java
// 检查切屏次数和累计时长
// 超过限制自动标记为作弊，状态改为4，成绩无效
```

---

## 三、文件清单

### 新建文件统计

- **Entity类**：10个
- **Repository接口**：10个
- **Service接口**：3个
- **Service实现类**：0个（待实现）
- **Controller类**：3个
- **总计**：26个新文件（3个待实现）

### 文件路径汇总

#### Entity实体类路径
```
coder-starter/src/main/java/org/office/starter/entity/
├── Exam.java
├── ExamSection.java
├── ExamSectionRule.java
├── ExamAttempt.java
├── ExamQuestionBank.java
├── ExamStatusLog.java
├── ExamTemplate.java
├── ExamRegistration.java
├── ExamQuestionHistory.java
└── ExamCoreQuestion.java
```

#### Repository接口路径
```
coder-starter/src/main/java/org/office/starter/repository/
├── ExamRepository.java
├── ExamSectionRepository.java
├── ExamSectionRuleRepository.java
├── ExamAttemptRepository.java
├── ExamQuestionBankRepository.java
├── ExamStatusLogRepository.java
├── ExamTemplateRepository.java
├── ExamRegistrationRepository.java
├── ExamQuestionHistoryRepository.java
└── ExamCoreQuestionRepository.java
```

#### Service服务层路径
```
coder-starter/src/main/java/org/office/starter/service/
├── ExamService.java
├── ExamAttemptService.java
└── ExamRegistrationService.java

coder-starter/src/main/java/org/office/starter/service/impl/
├── ExamServiceImpl.java（待实现）
├── ExamAttemptServiceImpl.java（待实现）
└── ExamRegistrationServiceImpl.java（待实现）
```

#### Controller控制器路径
```
coder-starter/src/main/java/org/office/starter/controller/
├── ExamController.java（管理员端，包含saveExam统一接口）
├── ExamAttemptController.java（考生端）
└── ExamRegistrationController.java（考生端）
```

---

## 四、数据模型说明

### Exam（试卷）

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| `id` | Integer | 主键ID | 自增 |
| `enterpriseId` | Long | 机构ID | 必填，0=总平台，>0=机构 |
| `courseChapterId` | Integer | 所属课程章节ID | 必填，0=不挂靠课程，>0=挂靠课程 |
| `title` | String | 考试名称 | 必填，最大长度255 |
| `description` | String | 考试说明 | 可选，TEXT类型 |
| `durationMinutes` | Integer | 考试时长（分钟） | 必填，默认60 |
| `totalScore` | Integer | 总分 | 必填，默认100 |
| `passingScore` | Integer | 及格分数 | 必填，默认60 |
| `examMode` | Integer | 考试模式 | 必填，0=固定题, 1=随机题目, 2=随机选项 |
| `status` | Integer | 状态 | 必填，0=草稿, 1=已发布, 2=已下架, 3=已过期 |
| `isPaid` | Boolean | 是否付费 | 必填，默认false |
| `feeAmount` | BigDecimal | 费用金额 | 可选，付费时必填 |
| `validDays` | Integer | 付费后有效天数 | 必填，默认7 |
| `expiresAt` | LocalDateTime | 过期时间 | 可选 |
| `publishedAt` | LocalDateTime | 发布时间 | 可选 |
| `publishedBy` | Long | 发布人ID | 可选 |
| `createdBy` | Long | 创建人ID | 可选 |
| `selectedQuestionsDraft` | String | 临时保存的选中题目（JSON格式） | 可选，仅在固定题模式下临时保存时使用 |
| `createdAt` | LocalDateTime | 创建时间 | 自动生成 |
| `updatedAt` | LocalDateTime | 更新时间 | 自动更新 |

**注意**：`selectedQuestionsDraft` 字段说明：
- **字段类型**：JSON格式字符串
- **存储内容**：`{"questionIds": [1,2,3], "questionScores": {"1": 2, "2": 3}}`
- **使用场景**：固定题模式下，在配置模块之前临时保存选中的题目列表
- **生命周期**：当调用"配置试卷模块和规则"接口后，数据会转换为规则存储在 `wcu_exam_section_rules` 表中，此字段可以保留（用于编辑时恢复）或清除

### ExamSection（试卷模块）

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| `id` | Integer | 主键ID | 自增 |
| `examId` | Integer | 所属试卷ID | 必填 |
| `title` | String | 模块标题 | 必填，最大长度255 |
| `description` | String | 模块说明 | 可选，TEXT类型 |
| `sortOrder` | Integer | 模块排序（升序） | 必填，默认0 |

### ExamSectionRule（模块选题规则）

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| `id` | Integer | 主键ID | 自增 |
| `sectionId` | Integer | 所属模块ID | 必填 |
| `questionBankId` | Integer | 题库ID | 可选，随机题必填 |
| `questionId` | Integer | 题目ID | 可选，固定题必填 |
| `ruleType` | Integer | 规则类型 | 必填，0=固定题, 1=随机题 |
| `questionType` | Integer | 题型 | 可选，0=单选, 1=多选, 2=判断, 3=填空, 4=简答题 |
| `quantity` | Integer | 题目数量 | 必填，固定题应为1 |
| `scorePerQuestion` | Integer | 每题分值 | 必填，默认1 |
| `sortOrder` | Integer | 规则排序（升序） | 必填，默认0 |

### ExamAttempt（用户考试记录）

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| `id` | Long | 主键ID | 自增 |
| `userId` | Integer | 用户ID | 必填 |
| `examId` | Integer | 试卷ID | 必填 |
| `status` | Integer | 状态 | 必填，0=进行中, 1=已完成, 2=超时, 3=放弃, 4=作弊 |
| `totalScore` | BigDecimal | 最终得分 | 可选 |
| `isPassed` | Boolean | 是否通过 | 可选 |
| `attemptNumber` | Integer | 考试次数 | 必填，默认1 |
| `questionsSnapshot` | String | 题目快照（JSON） | 必填 |
| `userAnswers` | String | 用户答案（JSON） | 可选 |
| `screenSwitchCount` | Integer | 切屏次数 | 必填，默认0 |
| `screenSwitchDuration` | Integer | 切屏累计时长（秒） | 必填，默认0 |
| `isCheating` | Boolean | 是否作弊 | 必填，默认false |
| `cameraSnapshots` | String | 摄像头抓拍记录（JSON） | 可选 |
| `appealStatus` | Integer | 申诉状态 | 必填，0=无申诉, 1=申诉中, 2=申诉通过, 3=申诉驳回 |
| `explanationAvailableAt` | LocalDateTime | 错题解析开放时间 | 可选 |

### ExamRegistration（考试报名记录）

| 字段名 | 类型 | 说明 | 约束 |
|--------|------|------|------|
| `id` | Long | 主键ID | 自增 |
| `userId` | Integer | 用户ID | 必填 |
| `examId` | Integer | 试卷ID | 必填 |
| `isPaid` | Boolean | 是否已付费 | 必填，默认false |
| `paidAt` | LocalDateTime | 付费时间 | 可选 |
| `expiresAt` | LocalDateTime | 报名有效期 | 可选 |
| `status` | Integer | 状态 | 必填，0=已报名, 1=已过期, 2=已取消 |

---

## 五、业务逻辑说明

### 5.1 管理员端配置流程

#### 第一步：基础信息配置（前置无依赖，决定后续核心范围）
- **核心操作**：先选择"关联形态"（挂靠课程/不挂靠课程），再配置其他基础信息
- **关联形态配置规则**：
  - 选择"挂靠课程"时，需从课程列表中选择具体章节（`courseChapterId`赋值），系统自动锁定该课程及子章节的题库
  - 选择"不挂靠课程"时，`courseChapterId`设为0，系统解锁全量题库（受权限过滤）
- **其他信息配置要求**：
  - 分数规则需保证"各题型分值×题目数量"总和等于总分
  - 考试模式需根据防作弊需求选择（固定题适合正式认证，随机选项适合高防作弊场景）
  - 付费规则开启时，必须同步设置费用金额，且需勾选"考生支付后7日内有效"的告知条款

#### 第二步：题库选择（依赖第一步关联形态，受权限约束）
- **范围筛选逻辑**：系统根据第一步的"关联形态"自动筛选可选题库列表，再叠加账号权限二次过滤（机构管理员仅显示本机构所属题库，总管理员显示全量筛选后题库）
- **操作规则**：支持单题勾选、全选/反选、批量删除；可同时选择多个题库，每个题库需单独设置"抽取题目数量"（需为正整数，且不超过该题库实际题目数，系统实时校验）
- **效率优化**：可直接调用预设模板（含基础信息+题库配置），调用后可微调，减少重复操作

#### 第三步：题目与考试规则细化（依赖第二步题库选择完成）
- **分模式配置**：
  - **固定题模式**：
    - 需从所选题库中手动勾选具体题目，确定题目顺序
    - 选中题目后，可调用"保存选中题目"接口临时保存，防止刷新页面后丢失选中状态
    - 支持自定义每题分值，如果不设置则使用题目的默认分值
    - 编辑试卷时，可调用"查询选中题目列表"接口恢复之前保存的选中状态
    - 最后调用"配置试卷模块和规则"接口，将选中的题目转换为规则
  - **随机题目/选项模式**：
    - 无需选具体题目，仅需确认各题库抽取数量，系统后续自动随机生成
    - 直接调用"配置试卷模块和规则"接口，设置随机题规则
- **分值校准**：按题型差异化设置单题分值后，系统自动核算"各题库题目数量×对应题型分值"的总和，若与预设总分不一致，弹窗提示调整（可手动微调单题分值，系统同步更新总分）
- **防作弊规则关联**：选择"随机选项"模式时，自动启用"选项随机打乱"规则；所有随机模式均默认启用"重复题率控制"规则，无需额外配置

#### 第四步：生命周期状态管理（依赖前三步配置完成，最终发布）
- **状态流转触发**：配置完成后，试卷默认进入"草稿"状态；管理员确认无误后，手动点击"发布"按钮，流转至"已发布"状态（对考生可见）
- **状态切换约束**：
  - 草稿→已发布：无前置条件，仅需确认配置完整（系统校验：总分、合格分、考试时长、题库及题目数量均已设置）
  - 已发布→已下架：管理员手动触发，触发后暂停新考生报名，已报名考生可继续考试
  - 已下架→过期：系统按预设有效期自动触发，或管理员手动设置过期时间，过期后禁止所有考生进入
- **操作留痕**：所有状态切换均记录操作人ID、操作时间，支持后续回溯查询

### 5.2 考生端考试流程

#### 准入校验
- **验证付费**：如需付费，检查是否已付费
- **验证考试次数**：检查是否超过最大重考次数（`maxRetakes`，-1=无限）
- **验证有效期**：检查报名是否过期（付费后7天内有效）

#### 考试过程
- **中途退出**：15分钟内可恢复考试，超时自动交卷（根据试卷的 `resumeTimeoutMinutes` 配置）
- **过程提醒**：倒计时10/5/1分钟弹窗；切屏风险提示
- **防作弊监控**：
  - 单次限3次切屏，累计超时1分钟视为作弊（自动交卷，成绩无效）
  - 支持摄像头抓拍

#### 成绩管理
- **即时出分**：交卷后自动评分
- **1小时开放错题解析**：考试完成后1小时开放答案解析（`explanationAvailableAt`）
- **支持申诉**：考生可对成绩进行申诉

### 5.3 防作弊体系

#### 行为管控
- 单次限3次切屏，累计超时1分钟视为作弊（自动交卷，成绩无效）
- 支持摄像头抓拍

#### 随机逻辑
- 同考生1月内重复题率≤30%
- 异考生核心题重复率≤20%

### 5.4 权限边界

#### 管理员
- 总管理员可查看所有试卷、编辑系统级试卷
- 机构管理员限本机构

#### 考生
- 挂靠课程试卷仅对应学员可见
- 未挂靠试卷支持精准推送/公开报名

---

## 六、注意事项

1. **权限控制**：所有接口需要根据操作人ID进行权限过滤
   - 管理员端接口需要 `X-Operator-Id` 请求头
   - 考生端接口需要 `X-User-Id` 请求头

2. **事务管理**：配置试卷、交卷等操作需要使用 `@Transactional`

3. **异常处理**：统一使用 `ApiResponse` 包装返回结果

4. **数据校验**：创建/更新时需要校验数据完整性
   - 付费试卷必须设置费用金额
   - 总分必须大于及格分
   - 题库抽取数量不能超过实际题目数

5. **状态流转**：状态切换需要记录日志到 `ExamStatusLog` 表

6. **防作弊**：考试过程中需要实时监控切屏和摄像头行为
   - 切屏次数和累计时长超过限制自动标记为作弊
   - 作弊后状态改为4，成绩无效

7. **重复题率**：随机选题时需要查询历史记录，控制重复率
   - 同考生1月内重复题率≤30%
   - 异考生核心题重复率≤20%

8. **题目快照**：开始考试时需要保存题目快照（含题干、选项、分值、原始选项顺序和随机后顺序），用于后续评分和解析

9. **错题解析**：考试完成后1小时开放答案解析，需要检查 `explanationAvailableAt` 时间

10. **自动交卷**：超时或切屏超限时自动交卷，需要调用评分逻辑

---

## 七、接口调用流程示例

### 完整考试流程（管理员端）

1. **创建或更新试卷（第一步：基础信息配置）**
   - **请求URL**: `POST http://localhost:8081/api/exams/save`
   - **请求头**:
     - `Authorization`: `Bearer your_token_here`
     - `X-Operator-Id`: `123`
     - `Content-Type`: `application/json`
   - **请求参数**:
     ```json
     {
       "enterpriseId": 0,
       "courseChapterId": 0,
       "title": "Java基础考试",
       "durationMinutes": 60,
       "totalScore": 100,
       "passingScore": 60,
       "examMode": 0
     }
     ```
   - **新增**：不传 `id`，系统自动创建
   - **更新**：传 `id`，系统更新对应记录

2. **配置试卷题库（第二步：题库选择）**
   - **请求URL**: `POST http://localhost:8081/api/exams/1/question-banks`
   - **请求头**:
     - `Authorization`: `Bearer your_token_here`
     - `X-Operator-Id`: `123`
     - `Content-Type`: `application/json`
   - **请求参数**:
     ```json
     [
       {
         "questionBankId": 1,
         "quantity": 10,
         "sortOrder": 0
       }
     ]
     ```

3. **保存选中题目（固定题模式：临时保存选中的题目）**（可选，仅在固定题模式下需要）
   - **请求URL**: `POST http://localhost:8081/api/exams/1/selected-questions`
   - **请求头**:
     - `Authorization`: `Bearer your_token_here`
     - `X-Operator-Id`: `123`
     - `Content-Type`: `application/json`
   - **请求参数**:
     ```json
     {
       "questionIds": [1, 2, 3, 4, 5],
       "questionScores": {
         "1": 2,
         "2": 3,
         "3": 2
       }
     }
     ```
   - **说明**: 
     - 此接口用于在固定题模式下，临时保存用户从题库中选中的题目
     - 防止刷新页面后丢失选中状态
     - 如果不需要临时保存，可以跳过此步骤，直接在步骤4中一次性提交选中的题目

4. **查询选中题目列表（编辑时恢复选中状态）**（可选）
   - **请求URL**: `GET http://localhost:8081/api/exams/1/selected-questions`
   - **请求头**:
     - `Authorization`: `Bearer your_token_here`
     - `X-Operator-Id`: `123`
   - **说明**: 编辑试卷时，调用此接口恢复之前保存的选中题目列表

5. **配置试卷模块和规则（第三步：题目与考试规则细化）**
   - **请求URL**: `POST http://localhost:8081/api/exams/1/sections`
   - **请求头**:
     - `Authorization`: `Bearer your_token_here`
     - `X-Operator-Id`: `123`
     - `Content-Type`: `application/json`
   - **请求参数**:
     ```json
     [
       {
         "title": "单选题模块",
         "sortOrder": 0,
         "rules": [
           {
             "ruleType": 0,
             "questionId": 1,
             "scorePerQuestion": 2,
             "sortOrder": 0
           }
         ]
       }
     ]
     ```

6. **发布试卷（第四步：生命周期状态管理）**
   - **请求URL**: `POST http://localhost:8081/api/exams/1/publish`
   - **请求头**:
     - `Authorization`: `Bearer your_token_here`
     - `X-Operator-Id`: `123`
     - `Content-Type`: `application/json`
   - **请求参数**:
     ```json
     {
       "reason": "配置完成"
     }
     ```

### 完整考试流程（考生端）

1. **报名考试（准入校验）**
   - **请求URL**: `POST http://localhost:8081/api/exam-registrations`
   - **请求头**:
     - `Authorization`: `Bearer your_token_here`
     - `X-User-Id`: `456`
     - `Content-Type`: `application/json`
   - **请求参数**:
     ```json
     {
       "examId": 1
     }
     ```

2. **开始考试（准入校验通过后）**
   - **请求URL**: `POST http://localhost:8081/api/exam-attempts/start`
   - **请求头**:
     - `Authorization`: `Bearer your_token_here`
     - `X-User-Id`: `456`
     - `Content-Type`: `application/json`
   - **请求参数**:
     ```json
     {
       "examId": 1
     }
     ```

3. **提交答案（实时保存）**
   - **请求URL**: `POST http://localhost:8081/api/exam-attempts/1/answers`
   - **请求头**:
     - `Authorization`: `Bearer your_token_here`
     - `X-User-Id`: `456`
     - `Content-Type`: `application/json`
   - **请求参数**:
     ```json
     {
       "1": "A",
       "2": ["A", "B"]
     }
     ```

4. **交卷（自动评分）**
   - **请求URL**: `POST http://localhost:8081/api/exam-attempts/1/submit`
   - **请求头**:
     - `Authorization`: `Bearer your_token_here`
     - `X-User-Id`: `456`

5. **查询考试记录详情（含错题解析，1小时后）**
   - **请求URL**: `GET http://localhost:8081/api/exam-attempts/1`
   - **请求头**:
     - `Authorization`: `Bearer your_token_here`
     - `X-User-Id`: `456`

---

## 八、数据库表映射

| Entity类 | 数据库表 | 状态 |
|---------|---------|------|
| `Exam` | `wcu_exams` | ✅ |
| `ExamSection` | `wcu_exam_sections` | ✅ |
| `ExamSectionRule` | `wcu_exam_section_rules` | ✅ |
| `ExamAttempt` | `wcu_exam_attempts` | ✅ |
| `ExamQuestionBank` | `wcu_exam_question_banks` | ✅ |
| `ExamStatusLog` | `wcu_exam_status_logs` | ✅ |
| `ExamTemplate` | `wcu_exam_templates` | ✅ |
| `ExamRegistration` | `wcu_exam_registrations` | ✅ |
| `ExamQuestionHistory` | `wcu_exam_question_history` | ✅ |
| `ExamCoreQuestion` | `wcu_exam_core_questions` | ✅ |

---

**文档版本**: v1.0  
**最后更新**: 2025年1月

### 更新日志

#### v1.0 (2025-01)
- ✅ 新增：考试配置系统完整API文档
- ✅ 新增：管理员端试卷配置接口（10个）
- ✅ 新增：考生端考试报名接口（4个）
- ✅ 新增：考生端考试过程接口（9个）
- ✅ 新增：完整的数据模型说明
- ✅ 新增：业务逻辑说明和接口调用流程示例
- ✅ 更新：创建和更新接口合并为统一的save接口（`POST /api/exams/save`），带id为更新，不带id为新增
