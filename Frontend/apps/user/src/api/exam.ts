import request from '../services/request';

// 考试相关类型定义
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

// 题目详情（对应后端的QuestionResponse）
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

// 报名考试（准入校验）
export const registerExam = async (examId: number): Promise<ExamRegistration> => {
  const response = await request.post<ExamRegistration>(`/exam-registrations?examId=${examId}`);
  return response.data;
};

// 开始考试（准入校验通过后）
export const startExam = async (examId: number): Promise<ExamAttempt> => {
  const response = await request.post<ExamAttempt>(`/exam-attempts/start?examId=${examId}`);
  return response.data;
};

// 恢复考试（15分钟内）
export const resumeExam = async (attemptId: number): Promise<ExamAttempt> => {
  const response = await request.post<ExamAttempt>(`/exam-attempts/${attemptId}/resume`);
  return response.data;
};

// 提交答案（实时保存）
export const submitAnswer = async (
  attemptId: number,
  answers: Record<number, string | string[]>
): Promise<void> => {
  await request.post(`/exam-attempts/${attemptId}/answers`, answers);
};

// 交卷（自动评分）
export const submitExam = async (attemptId: number): Promise<ExamAttempt> => {
  const response = await request.post<ExamAttempt>(`/exam-attempts/${attemptId}/submit`);
  return response.data;
};

// 查询考试记录详情（含错题解析）
export const getExamAttempt = async (attemptId: number): Promise<ExamAttempt> => {
  const response = await request.get<ExamAttempt>(`/exam-attempts/${attemptId}`);
  return response.data;
};

// 查询用户考试记录
export const getUserAttempts = async (examId?: number): Promise<ExamAttempt[]> => {
  const params = examId ? { examId } : undefined;
  const response = await request.get<ExamAttempt[]>('/exam-attempts', { params });
  return response.data;
};

// 校验用户是否可以参加考试
export const checkCanTakeExam = async (examId: number): Promise<boolean> => {
  const response = await request.get<boolean>('/exam-registrations/check', {
    params: { examId }
  });
  return response.data;
};

// 获取试卷详情
export const getExam = async (examId: number): Promise<Exam> => {
  const response = await request.get<Exam>(`/exams/${examId}`);
  return response.data;
};

// 获取题目详情
export const getQuestion = async (questionId: number): Promise<Question> => {
  const response = await request.get<Question>(`/questions/${questionId}`);
  return response.data;
};

// 根据邮箱获取用户ID（用于考试系统）
export const getUserIdByEmail = async (email: string): Promise<number> => {
  const response = await request.get<number>(`/users/email/${encodeURIComponent(email)}`);
  return response.data;
};

