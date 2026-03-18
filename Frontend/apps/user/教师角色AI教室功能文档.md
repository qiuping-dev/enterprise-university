# 教师角色AI教室功能文档

## 1. 文档概述

本文档详细说明教师角色在AI教室中的功能设计、实现方案和与普通用户（学生）角色的区别。

**版本**: v1.0  
**创建日期**: 2024年  
**适用范围**: 教师用户角色（user_type = 'teacher'）

---

## 2. 功能定位与区别

### 2.1 角色定位

**教师角色（Teacher）**：
- 角色标识：`user_type = 'teacher'`
- 主要职责：查看和管理关联企业的学生学习情况
- 数据视角：以企业为单位，查看该企业下所有学生的学习数据

**学生角色（Scholar）**：
- 角色标识：`user_type = 'scholar'`
- 主要职责：个人学习、查看自己的学习进度和统计数据
- 数据视角：仅查看自己的学习数据

### 2.2 核心区别

| 功能模块 | 学生角色 | 教师角色 |
|---------|---------|---------|
| **数据范围** | 仅自己的学习数据 | 关联企业下所有学生的学习数据 |
| **学时统计** | 个人累计学时 | 查看学生的学时分布和统计 |
| **数据分析** | 个人学习分析 | 学生整体学习情况分析 |
| **AI助手** | 个人AI对话 | 可选：查看学生的AI对话记录 |
| **考试认证** | 个人考试成绩 | 查看学生的考试情况 |
| **学生管理** | 无此功能 | 查看学生列表、学生详情 |

---

## 3. 教师角色AI教室功能模块

### 3.1 功能架构

```
教师角色AI教室功能体系
├── 1. 学生管理（Student Management）
│   ├── 1.1 学生列表查看
│   ├── 1.2 学生详情查看
│   └── 1.3 学生筛选与搜索
├── 2. 学时统计（Dashboard）
│   ├── 2.1 企业整体学时统计
│   ├── 2.2 学生学时分布
│   └── 2.3 学时趋势分析
├── 3. 数据分析（Analytics）
│   ├── 3.1 学生学习活跃度分析
│   ├── 3.2 课程完成情况统计
│   ├── 3.3 成绩分布分析
│   └── 3.4 学习建议生成
├── 4. AI助手（AIAssistant）
│   ├── 4.1 个人AI对话（可选）
│   └── 4.2 学生AI对话记录查看（可选）
└── 5. 考试认证（Assessment）
    ├── 5.1 学生考试情况查看
    ├── 5.2 考试成绩统计
    └── 5.3 证书颁发情况
```

---

## 4. 详细功能说明

### 4.1 学生管理模块

#### 4.1.1 功能描述

教师可以查看关联企业下的所有学生列表，查看学生的基本信息、学习进度、成绩等数据。

#### 4.1.2 数据来源

**关联关系**：
1. 教师通过 `wcu_teacher_enterprise` 表关联企业
   - `teacher_info_id` → `wcu_teacher_info.id`
   - `enterprise_application_id` → `wcu_enterprise_applications.id`

2. 学生通过 `wcu_user` 表的 `enterprise_id` 字段关联企业
   - `wcu_user.enterprise_id` → `wcu_enterprise_applications.id`
   - `wcu_user.user_type = 'scholar'`（学生角色）

**查询逻辑**：
```sql
-- 获取教师关联的企业ID列表
SELECT enterprise_application_id 
FROM wcu_teacher_enterprise 
WHERE teacher_info_id = ?;

-- 获取这些企业下的所有学生
SELECT * 
FROM wcu_user 
WHERE enterprise_id IN (企业ID列表) 
  AND user_type = 'scholar';
```

#### 4.1.3 功能列表

**1. 学生列表展示**
- 显示学生基本信息：姓名、手机号、邮箱、注册时间
- 显示学习统计：累计学时、已完成课程数、进行中课程数
- 显示最近活动：最后学习时间、最后登录时间
- 支持分页显示

**2. 学生筛选功能**
- 按企业筛选（如果教师关联多个企业）
- 按学习状态筛选：活跃学生、不活跃学生
- 按课程完成情况筛选：已完成、进行中、未开始
- 按注册时间筛选：最近7天、最近30天、最近90天

**3. 学生搜索功能**
- 按姓名搜索
- 按手机号搜索
- 按邮箱搜索

**4. 学生详情查看**
- 基本信息：姓名、联系方式、注册信息
- 学习进度：各课程的学习进度、完成情况
- 学时统计：累计学时、每日学习时长分布
- 成绩统计：各科成绩、平均分、排名
- 考试记录：参加的考试、成绩、证书
- AI对话记录（可选）：与AI助手的对话历史

#### 4.1.4 前端页面设计

**页面路径**: `/ai-classroom/students`

**页面布局**：
```
┌─────────────────────────────────────────┐
│  学生管理                                │
├─────────────────────────────────────────┤
│  [企业筛选] [搜索框] [筛选条件]          │
├─────────────────────────────────────────┤
│  学生列表（表格）                        │
│  ┌─────┬─────┬─────┬─────┬─────┐      │
│  │姓名 │学时 │课程 │状态 │操作 │      │
│  ├─────┼─────┼─────┼─────┼─────┤      │
│  │学生1│120h│5/10 │活跃 │详情 │      │
│  └─────┴─────┴─────┴─────┴─────┘      │
└─────────────────────────────────────────┘
```

---

### 4.2 学时统计模块（Dashboard）

#### 4.2.1 功能描述

教师可以查看关联企业下所有学生的学时统计情况，包括整体统计、学生分布、趋势分析等。

#### 4.2.2 数据统计维度

**1. 企业整体统计**
- 总学生数：关联企业下的学生总数
- 总学时：所有学生的累计学时总和
- 平均学时：总学时 / 学生数
- 活跃学生数：最近7天有学习记录的学生数
- 活跃率：活跃学生数 / 总学生数

**2. 学生学时分布**
- 学时区间分布：0-10h、10-50h、50-100h、100h+
- 各区间学生数量统计
- 可视化展示（柱状图、饼图）

**3. 学时趋势分析**
- 按时间段统计：本周、本月、本年
- 每日/每周/每月学时变化趋势
- 对比分析：与上一周期对比

**4. 课程学时分布**
- 各课程的学时统计
- 最受欢迎的课程（按学时排序）
- 课程完成率统计

#### 4.2.3 数据查询逻辑

**后端实现思路**：
```java
// 1. 获取教师关联的企业ID列表
List<Long> enterpriseIds = teacherEnterpriseService.getEnterpriseIdsByTeacherId(teacherId);

// 2. 获取这些企业下的所有学生ID
List<Long> studentIds = userService.getStudentIdsByEnterpriseIds(enterpriseIds);

// 3. 统计学生的学习记录
// 从 wcu_course_learning_record 或相关学习记录表统计
StudyStats stats = learningRecordService.getStudyStatsByStudentIds(studentIds, timePeriod);

// 4. 返回统计数据
return stats;
```

**数据表关联**：
- `wcu_user`：学生基本信息
- `wcu_course_learning_record`：课程学习记录（假设表名）
- `wcu_teacher_enterprise`：教师-企业关联
- `wcu_enterprise_applications`：企业信息

#### 4.2.4 前端展示

**页面路径**: `/ai-classroom/dashboard`（教师视角）

**展示内容**：
1. **统计卡片**（4个）
   - 总学生数
   - 总学时
   - 平均学时
   - 活跃率

2. **学时分布图表**
   - 柱状图：学时区间分布
   - 趋势图：学时变化趋势

3. **课程学时统计**
   - 表格：各课程的学时统计
   - 进度条：课程完成情况

---

### 4.3 数据分析模块（Analytics）

#### 4.3.1 功能描述

教师可以查看关联企业下学生的学习数据分析，包括活跃度、完成率、成绩分布等。

#### 4.3.2 分析维度

**1. 学习活跃度分析**
- 活跃学生占比
- 活跃度趋势（按时间段）
- 活跃度分布（高、中、低）
- 不活跃学生列表（可导出）

**2. 课程完成情况统计**
- 各课程完成率
- 完成率趋势
- 未完成课程的学生列表
- 完成率排名（按课程）

**3. 成绩分布分析**
- 平均分统计
- 成绩分布（优秀、良好、及格、不及格）
- 各科成绩对比
- 成绩趋势分析

**4. 学习建议生成**
- 基于整体数据生成教学建议
- 识别需要关注的学生
- 推荐改进措施

#### 4.3.3 数据查询逻辑

**后端实现思路**：
```java
// 1. 获取学生列表
List<Long> studentIds = getStudentIdsByTeacherId(teacherId);

// 2. 分析学习活跃度
ActivityAnalysis activity = analyzeActivity(studentIds, timePeriod);

// 3. 分析课程完成情况
CompletionAnalysis completion = analyzeCompletion(studentIds);

// 4. 分析成绩分布
GradeAnalysis grades = analyzeGrades(studentIds);

// 5. 生成学习建议
List<Suggestion> suggestions = generateSuggestions(activity, completion, grades);

// 6. 返回分析结果
return AnalyticsResult.builder()
    .activity(activity)
    .completion(completion)
    .grades(grades)
    .suggestions(suggestions)
    .build();
```

#### 4.3.4 前端展示

**页面路径**: `/ai-classroom/analytics`（教师视角）

**展示内容**：
1. **分析概览卡片**（4个）
   - 学习活跃度
   - 平均完成率
   - 平均成绩
   - 知识掌握度

2. **活跃度分析图表**
   - 活跃度趋势图
   - 活跃度分布饼图

3. **课程完成情况**
   - 完成率柱状图
   - 课程完成情况表格

4. **成绩分析**
   - 成绩分布图
   - 各科成绩对比

5. **学习建议**
   - 建议卡片列表
   - 重点关注学生列表

---

### 4.4 AI助手模块（AIAssistant）

#### 4.4.1 功能描述

教师可以使用AI助手进行个人对话，也可以选择查看学生的AI对话记录（用于了解学生的学习问题）。

#### 4.4.2 功能选项

**选项A：个人AI对话**（推荐）
- 教师自己使用AI助手
- 功能与学生角色相同
- 用于教学辅助、问题解答等

**选项B：查看学生AI对话记录**（可选）
- 查看学生的AI对话历史
- 了解学生常问的问题
- 识别学习难点
- 用于改进教学

#### 4.4.3 实现方案

**方案1：仅个人AI对话**（简单实现）
- 教师使用与学生相同的AI助手功能
- 不查看学生对话记录
- 实现简单，无需额外开发

**方案2：支持查看学生对话**（完整实现）
- 教师可以查看关联企业下学生的AI对话记录
- 需要权限控制：只能查看关联企业的学生对话
- 需要额外的查询接口和前端页面

**推荐方案**：方案1（初期实现），方案2（后续扩展）

#### 4.4.4 数据查询逻辑（方案2）

```java
// 获取学生的AI对话记录
List<ChatSession> studentSessions = chatSessionRepository
    .findByUserIdInAndEnterpriseIdIn(studentIds, enterpriseIds)
    .orderByCreatedAtDesc();

// 按学生分组显示
Map<Long, List<ChatSession>> sessionsByStudent = 
    studentSessions.stream()
        .collect(Collectors.groupingBy(ChatSession::getUserId));
```

---

### 4.5 考试认证模块（Assessment）

#### 4.5.1 功能描述

教师可以查看关联企业下学生的考试情况、成绩统计和证书颁发情况。

#### 4.5.2 功能列表

**1. 学生考试情况查看**
- 学生参加的考试列表
- 考试时间、成绩、状态
- 考试详情查看

**2. 考试成绩统计**
- 平均分统计
- 及格率统计
- 成绩分布（优秀、良好、及格、不及格）
- 各科成绩对比

**3. 证书颁发情况**
- 已颁发证书数量
- 证书类型分布
- 证书颁发时间统计

#### 4.5.3 数据查询逻辑

**后端实现思路**：
```java
// 1. 获取学生ID列表
List<Long> studentIds = getStudentIdsByTeacherId(teacherId);

// 2. 查询考试记录
List<ExamAttempt> examAttempts = examAttemptRepository
    .findByUserIdIn(studentIds);

// 3. 统计成绩
ExamStatistics stats = calculateExamStatistics(examAttempts);

// 4. 查询证书
List<Certificate> certificates = certificateRepository
    .findByUserIdIn(studentIds);

// 5. 返回数据
return AssessmentResult.builder()
    .examAttempts(examAttempts)
    .statistics(stats)
    .certificates(certificates)
    .build();
```

**数据表关联**：
- `wcu_exam_attempts`：考试记录表
- `wcu_certificates`：证书表（假设）
- `wcu_user`：学生信息

---

## 5. 实现方案

### 5.1 角色判断

#### 5.1.1 前端角色判断

**位置**: `src/auth/AuthContext.tsx`

**判断逻辑**：
```typescript
// 从用户信息中获取 userType
const userType = user?.userType; // 'teacher' | 'scholar' | 'enterprise'

// 判断是否为教师
const isTeacher = userType === 'teacher';

// 在AI教室页面中根据角色显示不同内容
if (isTeacher) {
  // 显示教师视角的AI教室
  return <TeacherAIClassroom />;
} else {
  // 显示学生视角的AI教室
  return <StudentAIClassroom />;
}
```

#### 5.1.2 后端角色判断

**位置**: Controller层

**判断逻辑**：
```java
// 从Token中获取用户信息
Long userId = TokenUtil.getUserId(httpRequest);
User user = userService.getUserById(userId);

// 判断是否为教师
if (!"teacher".equals(user.getUserType())) {
    return ApiResponse.error(403, "无权限访问教师功能");
}

// 获取教师信息
TeacherInfo teacherInfo = teacherInfoService.getTeacherInfoByUserId(userId.toString());
```

### 5.2 数据权限控制

#### 5.2.1 企业关联验证

**后端实现**：
```java
// 1. 获取教师关联的企业ID列表
List<Long> teacherEnterpriseIds = teacherEnterpriseService
    .getEnterpriseIdsByTeacherId(teacherInfo.getId());

// 2. 验证请求的企业ID是否在关联列表中
if (!teacherEnterpriseIds.contains(requestEnterpriseId)) {
    throw new BusinessException("无权访问该企业的数据");
}

// 3. 只查询关联企业下的学生数据
List<Long> studentIds = userService.getStudentIdsByEnterpriseIds(teacherEnterpriseIds);
```

#### 5.2.2 数据隔离

**原则**：
- 教师只能查看关联企业下的学生数据
- 教师不能查看其他企业的学生数据
- 所有查询都需要添加企业ID过滤条件

### 5.3 后端API设计

#### 5.3.1 学生管理接口

**获取学生列表**
```
GET /api/ai-classroom/teacher/students
Query Parameters:
  - page: 页码（默认1）
  - pageSize: 每页数量（默认10）
  - enterpriseId: 企业ID（可选，筛选特定企业）
  - keyword: 搜索关键词（可选，姓名/手机号/邮箱）
  - status: 学习状态（可选，active/inactive）

Response:
{
  "code": 200,
  "data": {
    "total": 100,
    "page": 1,
    "pageSize": 10,
    "list": [
      {
        "id": 1,
        "name": "学生姓名",
        "phone": "13800138000",
        "email": "student@example.com",
        "totalHours": 120.5,
        "coursesCompleted": 5,
        "coursesInProgress": 3,
        "lastStudyTime": "2024-01-15T10:00:00",
        "enterpriseId": 1,
        "enterpriseName": "企业名称"
      }
    ]
  }
}
```

**获取学生详情**
```
GET /api/ai-classroom/teacher/students/{studentId}

Response:
{
  "code": 200,
  "data": {
    "id": 1,
    "name": "学生姓名",
    "phone": "13800138000",
    "email": "student@example.com",
    "totalHours": 120.5,
    "coursesCompleted": 5,
    "coursesInProgress": 3,
    "courseProgress": [
      {
        "courseId": 1,
        "courseName": "课程名称",
        "progress": 80,
        "hours": 20.5,
        "status": "in-progress"
      }
    ],
    "examRecords": [...],
    "certificates": [...]
  }
}
```

#### 5.3.2 学时统计接口（教师视角）

**获取企业学时统计**
```
GET /api/ai-classroom/teacher/dashboard/stats
Query Parameters:
  - enterpriseId: 企业ID（可选，筛选特定企业）
  - timePeriod: 时间段（week/month/year，默认week）

Response:
{
  "code": 200,
  "data": {
    "totalStudents": 50,
    "totalHours": 5000.5,
    "averageHours": 100.01,
    "activeStudents": 35,
    "activityRate": 0.7,
    "hourDistribution": [
      {
        "range": "0-10h",
        "count": 5
      },
      {
        "range": "10-50h",
        "count": 20
      },
      {
        "range": "50-100h",
        "count": 15
      },
      {
        "range": "100h+",
        "count": 10
      }
    ],
    "trendData": [
      {
        "date": "2024-01-01",
        "hours": 120.5
      }
    ]
  }
}
```

#### 5.3.3 数据分析接口（教师视角）

**获取学习分析数据**
```
GET /api/ai-classroom/teacher/analytics/overview
Query Parameters:
  - enterpriseId: 企业ID（可选）
  - timePeriod: 时间段（可选）

Response:
{
  "code": 200,
  "data": {
    "activityRate": 70.5,
    "averageCompletionRate": 65.3,
    "averageScore": 85.2,
    "knowledgeMastery": 78.5,
    "activityTrend": [...],
    "completionAnalysis": [...],
    "gradeDistribution": [...],
    "suggestions": [
      {
        "type": "improvement",
        "title": "关注不活跃学生",
        "content": "有15名学生最近7天未学习，建议主动联系"
      }
    ]
  }
}
```

#### 5.3.4 考试认证接口（教师视角）

**获取学生考试情况**
```
GET /api/ai-classroom/teacher/assessment/students
Query Parameters:
  - enterpriseId: 企业ID（可选）
  - page: 页码
  - pageSize: 每页数量

Response:
{
  "code": 200,
  "data": {
    "total": 100,
    "list": [
      {
        "studentId": 1,
        "studentName": "学生姓名",
        "examAttempts": [
          {
            "examId": 1,
            "examName": "考试名称",
            "score": 85,
            "status": "passed",
            "completedAt": "2024-01-15T10:00:00"
          }
        ],
        "certificates": [...]
      }
    ],
    "statistics": {
      "averageScore": 85.2,
      "passRate": 0.9,
      "gradeDistribution": {
        "excellent": 20,
        "good": 30,
        "pass": 30,
        "fail": 10
      }
    }
  }
}
```

### 5.4 前端实现方案

#### 5.4.1 路由配置

**位置**: `src/router/index.tsx`

**配置逻辑**：
```typescript
// 在AI教室路由中添加角色判断
{
  path: '/ai-classroom',
  element: <RouteGuard><AIClassroom /></RouteGuard>,
}

// 在AIClassroom组件中根据角色显示不同内容
const AIClassroom = () => {
  const { user } = useAuth();
  const isTeacher = user?.userType === 'teacher';
  
  if (isTeacher) {
    return <TeacherAIClassroom />;
  } else {
    return <StudentAIClassroom />;
  }
};
```

#### 5.4.2 组件结构

**教师视角组件**：
```
src/pages/AIClassroom/
├── index.tsx (主入口，角色判断)
├── TeacherAIClassroom/ (教师视角)
│   ├── index.tsx
│   ├── components/
│   │   ├── StudentList.tsx (学生列表)
│   │   ├── StudentDetail.tsx (学生详情)
│   │   ├── TeacherDashboard.tsx (学时统计)
│   │   ├── TeacherAnalytics.tsx (数据分析)
│   │   └── TeacherAssessment.tsx (考试认证)
│   └── AIClassroomLayout.tsx (布局组件)
└── StudentAIClassroom/ (学生视角，现有组件)
    ├── index.tsx
    └── components/
        ├── Dashboard.tsx
        ├── Analytics.tsx
        ├── AIAssistant.tsx
        └── Assessment.tsx
```

#### 5.4.3 API调用

**位置**: `src/api/aiClassroom.ts`

**添加教师相关接口**：
```typescript
// 获取学生列表（教师）
export const getTeacherStudents = async (
  page: number = 1,
  pageSize: number = 10,
  enterpriseId?: number,
  keyword?: string,
  status?: string
): Promise<PageResponse<Student>> => {
  const response = await request.get<PageResponse<Student>>(
    '/ai-classroom/teacher/students',
    {
      params: {
        page,
        pageSize,
        enterpriseId,
        keyword,
        status,
      },
    }
  );
  return response.data;
};

// 获取学生详情（教师）
export const getTeacherStudentDetail = async (
  studentId: number
): Promise<StudentDetail> => {
  const response = await request.get<StudentDetail>(
    `/ai-classroom/teacher/students/${studentId}`
  );
  return response.data;
};

// 获取教师视角的学时统计
export const getTeacherDashboardStats = async (
  enterpriseId?: number,
  timePeriod: 'week' | 'month' | 'year' = 'week'
): Promise<TeacherDashboardStats> => {
  const response = await request.get<TeacherDashboardStats>(
    '/ai-classroom/teacher/dashboard/stats',
    {
      params: {
        enterpriseId,
        timePeriod,
      },
    }
  );
  return response.data;
};

// 获取教师视角的数据分析
export const getTeacherAnalytics = async (
  enterpriseId?: number,
  timePeriod?: string
): Promise<TeacherAnalytics> => {
  const response = await request.get<TeacherAnalytics>(
    '/ai-classroom/teacher/analytics/overview',
    {
      params: {
        enterpriseId,
        timePeriod,
      },
    }
  );
  return response.data;
};
```

### 5.5 数据库设计

#### 5.5.1 现有表结构

**教师-企业关联表**（已存在）：
```sql
CREATE TABLE wcu_teacher_enterprise (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  teacher_info_id INT NOT NULL COMMENT '教师信息ID',
  enterprise_application_id BIGINT NOT NULL COMMENT '企业入驻申请ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_teacher_info_id (teacher_info_id),
  INDEX idx_enterprise_application_id (enterprise_application_id),
  FOREIGN KEY (teacher_info_id) REFERENCES wcu_teacher_info(id),
  FOREIGN KEY (enterprise_application_id) REFERENCES wcu_enterprise_applications(id)
);
```

**用户表**（已存在）：
```sql
-- wcu_user 表包含以下字段：
-- id: 用户ID
-- user_type: 用户类型（'scholar', 'teacher', 'enterprise', 'admin'）
-- enterprise_id: 企业ID（学生关联的企业）
-- username, phone, email 等基本信息
```

#### 5.5.2 查询示例

**获取教师关联的企业下的学生**：
```sql
-- 1. 获取教师关联的企业ID
SELECT enterprise_application_id 
FROM wcu_teacher_enterprise 
WHERE teacher_info_id = ?;

-- 2. 获取这些企业下的学生
SELECT u.*, 
       COUNT(DISTINCT clr.course_id) as courses_completed,
       SUM(clr.study_hours) as total_hours
FROM wcu_user u
LEFT JOIN wcu_course_learning_record clr ON u.id = clr.user_id
WHERE u.enterprise_id IN (
    SELECT enterprise_application_id 
    FROM wcu_teacher_enterprise 
    WHERE teacher_info_id = ?
)
AND u.user_type = 'scholar'
GROUP BY u.id;
```

---

## 6. 实现步骤

### 6.1 第一阶段：基础功能实现

**目标**：实现教师角色的基本数据查看功能

**任务清单**：
1. ✅ 后端API开发
   - 实现学生列表查询接口
   - 实现学生详情查询接口
   - 实现教师视角的学时统计接口
   - 实现教师视角的数据分析接口

2. ✅ 前端页面开发
   - 创建教师视角的AI教室布局
   - 实现学生列表页面
   - 实现学生详情页面
   - 实现教师视角的Dashboard
   - 实现教师视角的Analytics

3. ✅ 角色判断和权限控制
   - 前端角色判断逻辑
   - 后端权限验证
   - 数据隔离实现

### 6.2 第二阶段：功能增强

**目标**：完善功能，提升用户体验

**任务清单**：
1. 数据导出功能
   - 导出学生列表（Excel）
   - 导出学习统计报告

2. 筛选和搜索优化
   - 高级筛选功能
   - 多条件组合搜索

3. 数据可视化增强
   - 更丰富的图表展示
   - 交互式数据探索

### 6.3 第三阶段：扩展功能

**目标**：添加高级功能

**任务清单**：
1. 学生AI对话记录查看（可选）
2. 学习预警功能
3. 教学建议生成
4. 批量操作功能

---

## 7. 关键技术点

### 7.1 角色判断

**前端**：
- 从 `AuthContext` 获取用户信息
- 检查 `user.userType === 'teacher'`
- 根据角色渲染不同组件

**后端**：
- 从Token中解析用户ID
- 查询用户表获取 `user_type`
- 验证是否为教师角色
- 获取教师信息（`wcu_teacher_info`）

### 7.2 数据权限控制

**原则**：
- 教师只能查看关联企业下的学生数据
- 所有查询都需要添加企业ID过滤
- 后端必须验证企业关联关系

**实现**：
```java
// 1. 获取教师关联的企业ID列表
List<Long> enterpriseIds = getTeacherEnterpriseIds(teacherId);

// 2. 验证请求参数中的企业ID
if (requestEnterpriseId != null && !enterpriseIds.contains(requestEnterpriseId)) {
    throw new BusinessException("无权访问该企业数据");
}

// 3. 查询时添加企业ID过滤
List<Long> studentIds = userRepository.findByEnterpriseIdIn(enterpriseIds);
```

### 7.3 性能优化

**数据库优化**：
- 为常用查询字段添加索引
- 使用分页查询，避免一次性加载大量数据
- 使用缓存减少数据库查询

**前端优化**：
- 使用虚拟滚动处理大量数据
- 实现数据懒加载
- 使用缓存减少API调用

---

## 8. 注意事项

### 8.1 数据安全

1. **权限验证**：所有接口都需要验证教师身份
2. **数据隔离**：确保教师只能查看关联企业的数据
3. **敏感信息**：学生手机号、邮箱等敏感信息需要脱敏处理（可选）

### 8.2 用户体验

1. **加载状态**：数据加载时显示加载动画
2. **错误处理**：友好的错误提示
3. **空状态**：无数据时显示友好的空状态提示

### 8.3 兼容性

1. **向后兼容**：不影响现有学生角色的功能
2. **数据一致性**：确保统计数据准确
3. **性能考虑**：大量数据时的性能优化

---

## 9. 测试建议

### 9.1 功能测试

1. **角色判断测试**
   - 教师角色能正确显示教师视角
   - 学生角色能正确显示学生视角
   - 未登录用户无法访问

2. **权限测试**
   - 教师只能查看关联企业的学生
   - 教师无法查看其他企业的学生
   - 数据隔离正确

3. **功能测试**
   - 学生列表正确显示
   - 学生详情正确显示
   - 统计数据准确
   - 筛选和搜索功能正常

### 9.2 性能测试

1. **大量数据测试**
   - 100+学生时的列表加载性能
   - 大量学习记录时的统计性能

2. **并发测试**
   - 多个教师同时访问的性能

---

## 10. 总结

### 10.1 核心功能

教师角色的AI教室功能主要包括：
1. **学生管理**：查看关联企业下的学生列表和详情
2. **学时统计**：查看学生的学时分布和趋势
3. **数据分析**：分析学生的学习情况和成绩
4. **考试认证**：查看学生的考试和证书情况
5. **AI助手**：个人AI对话（可选：查看学生对话记录）

### 10.2 与学生的区别

| 维度 | 学生角色 | 教师角色 |
|-----|---------|---------|
| 数据范围 | 个人数据 | 关联企业的所有学生数据 |
| 功能重点 | 个人学习 | 学生管理和数据分析 |
| 视角 | 学习者 | 教学管理者 |

### 10.3 实现要点

1. **角色判断**：前后端都需要进行角色判断
2. **权限控制**：确保数据隔离和访问安全
3. **数据查询**：基于企业关联关系查询学生数据
4. **用户体验**：提供清晰的数据展示和操作界面

---

**文档结束**
