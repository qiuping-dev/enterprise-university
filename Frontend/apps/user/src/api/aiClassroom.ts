import request from '../services/request';

// 学习统计概览
export interface DashboardStats {
  totalHours: number;
  coursesCompleted: number;
  coursesInProgress: number;
  achievements: number;
}

// 课程进度
export interface CourseProgress {
  courseId: number;
  courseName: string;
  progress: number;
  hours: number;
  status: 'completed' | 'in-progress';
}

// 每日学习数据
export interface DailyStudyData {
  date: string;
  day: string;
  hours: number;
}

// 学习时长统计
export interface StudyHours {
  totalHours: number;
  dailyData: DailyStudyData[];
}

// 分页响应
export interface PageResponse<T> {
  total: number;
  page: number;
  pageSize: number;
  list: T[];
}

/**
 * 获取学习统计概览
 */
export const getDashboardStats = async (): Promise<DashboardStats> => {
  const response = await request.get<DashboardStats>('/ai-classroom/dashboard/stats');
  return response.data;
};

/**
 * 获取课程进度列表
 */
export const getCourseProgressList = async (
  page: number = 1,
  pageSize: number = 10,
  status: 'all' | 'in-progress' | 'completed' = 'all'
): Promise<PageResponse<CourseProgress>> => {
  const response = await request.get<PageResponse<CourseProgress>>(
    '/ai-classroom/dashboard/courses',
    {
      params: {
        page,
        pageSize,
        status,
      },
    }
  );
  return response.data;
};

/**
 * 获取学习时长统计
 */
export const getStudyHours = async (
  startDate?: string,
  endDate?: string,
  period: 'week' | 'month' | 'year' | 'custom' = 'week'
): Promise<StudyHours> => {
  const response = await request.get<StudyHours>(
    '/ai-classroom/dashboard/study-hours',
    {
      params: {
        startDate,
        endDate,
        period,
      },
    }
  );
  return response.data;
};

// 学习数据分析概览
export interface AnalyticsOverview {
  activityRate: number;
  avgScore: number;
  targetCompletionRate: number;
  knowledgeMastery: number;
}

// 各科成绩
export interface Grade {
  subject: string;
  score: number;
}

// 学习建议
export interface Suggestion {
  type: 'strength' | 'improvement';
  title: string;
  content: string;
}

/**
 * 获取学习数据分析
 */
export const getAnalyticsOverview = async (): Promise<AnalyticsOverview> => {
  const response = await request.get<AnalyticsOverview>('/ai-classroom/analytics/overview');
  return response.data;
};

/**
 * 获取各科成绩
 */
export const getGrades = async (): Promise<Grade[]> => {
  const response = await request.get<Grade[]>('/ai-classroom/analytics/grades');
  return response.data;
};

/**
 * 获取学习建议
 */
export const getSuggestions = async (): Promise<Suggestion[]> => {
  const response = await request.get<Suggestion[]>('/ai-classroom/analytics/suggestions');
  return response.data;
};

// ==================== AI助手聊天相关接口 ====================

// 会话接口
export interface ChatSession {
  id: number;
  title: string;
  lastMessage: string;
  lastMessageAt: string;
  messageCount: number;
  contextType?: string;
  contextId?: number | string | null; // 兼容数字和字符串类型的contextId
  createdAt?: string;
}

// 消息接口
export interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  metadata?: any;
}

// 创建会话请求
export interface CreateSessionRequest {
  title?: string;
  contextType?: string;
  contextId?: number | null;
}

// 发送消息请求
export interface SendMessageRequest {
  content: string;
}

// 发送消息响应
export interface SendMessageResponse {
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
}

/**
 * 创建会话
 */
export const createChatSession = async (data?: CreateSessionRequest): Promise<ChatSession> => {
  const response = await request.post<ChatSession>('/ai-classroom/chat/sessions', data || {});
  return response.data;
};

/**
 * 获取会话列表
 */
export const getChatSessions = async (
  page: number = 1,
  pageSize: number = 20
): Promise<PageResponse<ChatSession>> => {
  const response = await request.get<PageResponse<ChatSession>>('/ai-classroom/chat/sessions', {
    params: { page, pageSize },
  });
  return response.data;
};

/**
 * 获取会话消息历史
 */
export const getChatMessages = async (
  sessionId: number,
  page: number = 1,
  pageSize: number = 50
): Promise<PageResponse<ChatMessage>> => {
  const response = await request.get<PageResponse<ChatMessage>>(
    `/ai-classroom/chat/sessions/${sessionId}/messages`,
    {
      params: { page, pageSize },
    }
  );
  return response.data;
};

/**
 * 发送消息（非流式）
 */
export const sendChatMessage = async (
  sessionId: number,
  content: string
): Promise<SendMessageResponse> => {
  const response = await request.post<SendMessageResponse>(
    `/ai-classroom/chat/sessions/${sessionId}/messages`,
    { content }
  );
  return response.data;
};

/**
 * 发送消息（流式响应）
 * 返回一个ReadableStream，用于处理流式数据
 */
export const sendChatMessageStream = async (
  sessionId: number,
  content: string
): Promise<Response> => {
  const token = localStorage.getItem('user_token');
  const baseURL = import.meta.env.VITE_API_BASE_URL || 
    (import.meta.env.DEV ? '/api' : 'https://api.wcu.corporate-advisory.cn/api');
  
  const url = `${baseURL}/ai-classroom/chat/sessions/${sessionId}/messages/stream`;
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    const bearerToken = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
    headers['Authorization'] = bearerToken;
  }
  
  const userId = localStorage.getItem('user_userId');
  if (userId) {
    headers['X-User-Id'] = userId;
  }
  
  const response = await fetch(url, {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify({ content }),
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return response;
};

/**
 * 删除会话
 */
export const deleteChatSession = async (sessionId: number): Promise<void> => {
  await request.delete(`/ai-classroom/chat/sessions/${sessionId}`);
};

/**
 * 批量保存消息（用于外部AI服务场景）
 */
export interface BatchSaveMessagesRequest {
  userMessage: {
    content: string;
  };
  assistantMessage: {
    content: string;
  };
}

export interface BatchSaveMessagesResponse {
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
}

export const batchSaveMessages = async (
  sessionId: number,
  userContent: string,
  assistantContent: string
): Promise<BatchSaveMessagesResponse> => {
  const response = await request.post<BatchSaveMessagesResponse>(
    `/ai-classroom/chat/sessions/${sessionId}/messages/batch`,
    {
      userMessage: {
        content: userContent,
      },
      assistantMessage: {
        content: assistantContent,
      },
    }
  );
  return response.data;
};

// ==================== 教师视角相关接口 ====================

// 学生列表项
export interface Student {
  id: number;
  name: string;
  phone: string;
  email: string;
  userType?: string; // 用户类型：scholar-学者，teacher-教师
  totalHours: number;
  coursesCompleted: number;
  coursesInProgress: number;
  lastStudyTime: string;
  lastLoginTime: string;
  enterpriseId: number;
  enterpriseName: string;
  createdAt: string;
  status?: 'active' | 'inactive'; // 前端计算的状态
}

// 学生详情
export interface StudentDetail {
  id: number;
  name: string;
  phone: string;
  email: string;
  userType?: string; // 用户类型：scholar-学者，teacher-教师
  createdAt: string;
  enterpriseId: number;
  enterpriseName: string;
  courseProgress: any[];
  studyHours: any;
  gradeStatistics: any;
  examRecords: any[];
  certificates: any[];
}

// 学时分布
export interface HourDistribution {
  range: string; // "0-10h", "10-50h", "50-100h", "100h+"
  count: number;
}

// 趋势数据
export interface TrendData {
  date: string;
  hours: number;
}

// 教师活跃度趋势（后端返回 0-1）
export interface ActivityTrend {
  date: string;
  rate: number;
}

// 教师仪表盘统计数据
export interface TeacherDashboardStats {
  totalStudents: number;
  totalHours: number;
  averageHours: number;
  activeStudents: number;
  activityRate: number;
  hourDistribution: HourDistribution[];
  trendData: TrendData[];
}

// 完成情况分析
export interface CompletionAnalysis {
  averageCompletionRate: number;
  totalCourses: number;
  completedCourses: number;
  inProgressCourses: number;
  courses?: Array<{
    courseName: string;
    completionRate: number;
    students: number;
  }>;
}

// 成绩分布
export interface GradeDistribution {
  range: string; // "0-60", "60-80", "80-90", "90-100"
  count: number;
}

// 教师数据分析
export interface TeacherAnalytics {
  activityRate: number;
  averageCompletionRate: number;
  averageScore: number;
  knowledgeMastery: Record<string, number> | number; // 可能是对象或数字
  activityTrend: ActivityTrend[];
  completionAnalysis: CompletionAnalysis;
  gradeDistribution: GradeDistribution[];
  suggestions: Array<{
    type: string;
    title: string;
    content: string;
    priority?: string;
  }>;
}

/**
 * 获取学生列表（教师视角）
 */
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

/**
 * 获取学生详情（教师视角）
 */
export const getTeacherStudentDetail = async (
  studentId: number
): Promise<StudentDetail> => {
  const response = await request.get<StudentDetail>(
    `/ai-classroom/teacher/students/${studentId}`
  );
  return response.data;
};

/**
 * 获取教师仪表盘统计数据
 */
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

/**
 * 获取教师数据分析
 */
export const getTeacherAnalytics = async (
  enterpriseId?: number,
  timePeriod: 'week' | 'month' | 'year' = 'week'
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
