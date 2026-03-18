/**
 * 考试相关 API
 * 使用统一请求工具，自动携带 token
 */

import { request, get, post, API_BASE_URL } from './request';

export interface ExamAttempt {
  id: number;
  examId: number;
  userId: number;
  status: number; // 0=进行中, 1=已完成, 2=超时, 3=放弃, 4=作弊
  totalScore?: number;
  isPassed?: boolean;
  attemptNumber: number;
  questionsSnapshot: string; // JSON字符串
  userAnswers?: string; // JSON字符串
  startedAt?: string;
  finishedAt?: string;
  explanationAvailableAt?: string;
}

export interface ExamRegistration {
  id: number;
  examId: number;
  userId: number;
  isPaid: boolean;
  paidAt?: string;
  expiresAt?: string;
  status: number; // 0=已报名, 1=已过期, 2=已取消
}

// 试卷详情
export interface Exam {
  id: number;
  title: string;
  description?: string;
  durationMinutes: number;
  totalScore: number;
  passingScore: number;
  examMode: number; // 0=固定题, 1=随机题目, 2=随机选项
  allowRetake?: boolean; // 是否允许多次考试
  maxRetakes?: number; // 最大重考次数（-1=无限）
  sections?: ExamSection[];
}

// 试卷模块
export interface ExamSection {
  id: number;
  examId: number;
  title: string;
  description?: string;
  sortOrder: number;
  rules?: ExamSectionRule[];
}

// 模块规则
export interface ExamSectionRule {
  id: number;
  sectionId: number;
  ruleType: number; // 0=固定题, 1=随机题
  questionId?: number; // 固定题时有值
  questionBankId?: number; // 随机题时有值
  questionType?: number; // 题型：0=单选, 1=多选, 2=判断, 3=填空, 4=简答
  quantity: number; // 题目数量
  scorePerQuestion: number; // 每题分值
  sortOrder: number;
}

// 题目详情
export interface Question {
  id: number;
  bankId: number;
  type: number; // 0=单选, 1=多选, 2=判断, 3=填空, 4=简答
  stem: string; // 题干
  options?: any; // 选项（JSON格式，可能是数组或对象）
  answerExplanation?: string; // 答案解析
  difficulty: number; // 0=简单, 1=中等, 2=困难
  scoreDefault: number; // 默认分值
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface QuestionsSnapshot {
  questions: Question[];
  originalOrder: number[];
  randomizedOrder: number[];
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  success?: boolean;
}

/**
 * 报名考试（准入校验，需要认证）
 * @param examId 考试ID
 */
export async function registerExam(examId: number): Promise<ExamRegistration> {
  const result = await post<ExamRegistration>(
    `/exam-registrations?examId=${examId}`,
    undefined,
    { requireAuth: true }
  );
  
  if (result.code === 200 && result.data) {
    return result.data;
  }
  
  throw new Error(result.message || '报名失败');
}

/**
 * 开始考试（准入校验通过后，需要认证）
 * @param examId 考试ID
 */
export async function startExam(examId: number): Promise<ExamAttempt> {
  const result = await post<ExamAttempt>(
    `/exam-attempts/start?examId=${examId}`,
    undefined,
    { requireAuth: true }
  );
  
  if (result.code === 200 && result.data) {
    return result.data;
  }
  
  throw new Error(result.message || '开始考试失败');
}

/**
 * 恢复考试（15分钟内，需要认证）
 * @param attemptId 考试记录ID
 */
export async function resumeExam(attemptId: number): Promise<ExamAttempt> {
  const result = await post<ExamAttempt>(
    `/exam-attempts/${attemptId}/resume`,
    undefined,
    { requireAuth: true }
  );
  
  if (result.code === 200 && result.data) {
    return result.data;
  }
  
  throw new Error(result.message || '恢复考试失败');
}

/**
 * 提交答案（实时保存，需要认证）
 * @param attemptId 考试记录ID
 * @param answers 答案对象
 */
export async function submitAnswer(
  attemptId: number,
  answers: Record<number, string | string[]>
): Promise<void> {
  const result = await post<void>(
    `/exam-attempts/${attemptId}/answers`,
    answers,
    { requireAuth: true }
  );
  
  if (result.code !== 200) {
    throw new Error(result.message || '提交答案失败');
  }
}

/**
 * 交卷（自动评分，需要认证）
 * @param attemptId 考试记录ID
 */
export async function submitExam(attemptId: number): Promise<ExamAttempt> {
  const result = await post<ExamAttempt>(
    `/exam-attempts/${attemptId}/submit`,
    undefined,
    { requireAuth: true }
  );
  
  if (result.code === 200 && result.data) {
    return result.data;
  }
  
  throw new Error(result.message || '交卷失败');
}

/**
 * 查询考试记录详情（含错题解析，需要认证）
 * @param attemptId 考试记录ID
 */
export async function getExamAttempt(attemptId: number): Promise<ExamAttempt> {
  const result = await get<ExamAttempt>(
    `/exam-attempts/${attemptId}`,
    { requireAuth: true }
  );
  
  if (result.code === 200 && result.data) {
    return result.data;
  }
  
  throw new Error(result.message || '获取考试记录失败');
}

/**
 * 查询用户考试记录（需要认证）
 * @param examId 考试ID（可选）
 */
export async function getUserAttempts(examId?: number): Promise<ExamAttempt[]> {
  const params = examId ? `?examId=${examId}` : '';
  const result = await get<ExamAttempt[]>(
    `/exam-attempts${params}`,
    { requireAuth: true }
  );
  
  if (result.code === 200 && result.data) {
    return result.data;
  }
  
  return [];
}

/**
 * 校验用户是否可以参加考试（需要认证）
 * @param examId 考试ID
 */
export async function checkCanTakeExam(examId: number): Promise<boolean> {
  try {
    const result = await get<boolean>(
      `/exam-registrations/check?examId=${examId}`,
      { requireAuth: true }
    );
    
    return result.code === 200 && result.data === true;
  } catch {
    return false;
  }
}

/**
 * 获取试卷详情（需要认证）
 * @param examId 试卷ID
 */
export async function getExam(examId: number): Promise<Exam> {
  const result = await get<Exam>(
    `/exams/${examId}`,
    { requireAuth: true }
  );
  
  if (result.code === 200 && result.data) {
    return result.data;
  }
  
  throw new Error(result.message || '获取试卷详情失败');
}

/**
 * 获取题目详情（需要认证）
 * @param questionId 题目ID
 */
export async function getQuestion(questionId: number): Promise<Question> {
  const result = await get<Question>(
    `/questions/${questionId}`,
    { requireAuth: true }
  );
  
  if (result.code === 200 && result.data) {
    return result.data;
  }
  
  throw new Error(result.message || '获取题目详情失败');
}
