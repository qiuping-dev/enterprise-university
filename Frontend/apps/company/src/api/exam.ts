/**
 * 试卷相关接口
 */

import request from '../services/request';
import type { ApiResponse } from '../services/request';

/**
 * 试卷基础信息
 */
export interface Exam {
  id?: number;
  enterpriseId: number;
  courseChapterId: number;
  title: string;
  description?: string;
  durationMinutes?: number;
  totalScore?: number;
  passingScore?: number;
  allowRetake?: boolean;
  maxRetakes?: number;
  examMode?: 0 | 1 | 2;
  isPaid?: boolean;
  feeAmount?: number | null;
  validDays?: number;
  status?: 0 | 1 | 2 | 3;
  createdAt?: string;
  updatedAt?: string;
  publishedAt?: string;
  publishedBy?: number;
  // 关联数据（查询详情时可能包含）
  sections?: ExamSection[];
  questionBanks?: ExamQuestionBank[];
}

/**
 * 试卷题库配置
 */
export interface ExamQuestionBank {
  questionBankId: number;
  quantity: number;
  sortOrder?: number;
}

/**
 * 试卷模块规则
 */
export interface ExamSectionRule {
  id?: number;
  sectionId?: number;
  ruleType: 0 | 1; // 0=固定题, 1=随机题
  questionId?: number; // 固定题必填
  questionBankId?: number; // 随机题必填
  questionType?: 0 | 1 | 2 | 3 | 4; // 题型
  quantity: number;
  scorePerQuestion: number;
  sortOrder?: number;
}

/**
 * 试卷模块
 */
export interface ExamSection {
  id?: number;
  examId?: number;
  title: string;
  description?: string;
  sortOrder?: number;
  rules?: ExamSectionRule[];
}

/**
 * 创建或更新试卷（基础信息配置）
 * @param data 试卷数据
 * @returns Promise<ApiResponse<Exam>>
 */
export const saveExam = (data: Exam): Promise<ApiResponse<Exam>> => {
  return request.post<Exam>('/exams/save', data);
};

/**
 * 配置试卷题库
 * @param examId 试卷ID
 * @param banks 题库配置列表
 * @returns Promise<ApiResponse<void>>
 */
export const configureQuestionBanks = (
  examId: number,
  banks: ExamQuestionBank[]
): Promise<ApiResponse<void>> => {
  return request.post<void>(`/exams/${examId}/question-banks`, banks);
};

/**
 * 配置试卷模块和规则
 * @param examId 试卷ID
 * @param sections 模块配置列表
 * @returns Promise<ApiResponse<void>>
 */
export const configureSections = (
  examId: number,
  sections: ExamSection[]
): Promise<ApiResponse<void>> => {
  return request.post<void>(`/exams/${examId}/sections`, sections);
};

/**
 * 发布试卷
 * @param examId 试卷ID
 * @param reason 发布原因（可选）
 * @returns Promise<ApiResponse<Exam>>
 */
export const publishExam = (
  examId: number,
  reason?: string
): Promise<ApiResponse<Exam>> => {
  return request.post<Exam>(`/exams/${examId}/publish`, { reason });
};

/**
 * 下架试卷
 * @param examId 试卷ID
 * @param reason 下架原因（可选）
 * @returns Promise<ApiResponse<Exam>>
 */
export const takeDownExam = (
  examId: number,
  reason?: string
): Promise<ApiResponse<Exam>> => {
  return request.post<Exam>(`/exams/${examId}/take-down`, { reason });
};

/**
 * 设置试卷过期
 * @param examId 试卷ID
 * @param reason 过期原因（可选）
 * @param expiresAt 过期时间（可选，格式：YYYY-MM-DD HH:mm:ss）
 * @returns Promise<ApiResponse<Exam>>
 */
export const expireExam = (
  examId: number,
  reason?: string,
  expiresAt?: string
): Promise<ApiResponse<Exam>> => {
  return request.post<Exam>(`/exams/${examId}/expire`, { reason, expiresAt });
};

/**
 * 查询试卷详情
 * @param examId 试卷ID
 * @returns Promise<ApiResponse<Exam>>
 */
export const getExam = (examId: number): Promise<ApiResponse<Exam>> => {
  return request.get<Exam>(`/exams/${examId}`);
};

/**
 * 查询试卷列表（根据企业ID）
 * @param enterpriseId 机构ID（必填）
 * @returns Promise<ApiResponse<Exam[]>>
 */
export const getExams = (enterpriseId: number): Promise<ApiResponse<Exam[]>> => {
  return request.get<Exam[]>('/exams', { params: { enterpriseId } });
};

/**
 * 查询可选题库范围
 * @param examId 试卷ID
 * @returns Promise<ApiResponse<number[]>>
 */
export const getAvailableQuestionBanks = (
  examId: number
): Promise<ApiResponse<number[]>> => {
  return request.get<number[]>(`/exams/${examId}/available-question-banks`);
};

/**
 * 使用模板创建试卷
 * @param templateId 模板ID
 * @returns Promise<ApiResponse<Exam>>
 */
export const createExamFromTemplate = (
  templateId: number
): Promise<ApiResponse<Exam>> => {
  return request.post<Exam>(`/exams/from-template/${templateId}`);
};

/**
 * 保存选中题目（固定题模式：临时保存选中的题目）
 */
export interface SaveSelectedQuestionsRequest {
  questionIds: number[]; // 必填：选中的题目ID列表
  questionScores?: Record<string, number>; // 可选：题目自定义分值（key为题目ID字符串，value为分值）
}

export interface SaveSelectedQuestionsResponse {
  examId: number;
  savedCount: number;
  savedAt: string;
}

/**
 * 保存选中题目
 * @param examId 试卷ID
 * @param data 选中题目数据
 * @returns Promise<ApiResponse<SaveSelectedQuestionsResponse>>
 */
export const saveSelectedQuestions = (
  examId: number,
  data: SaveSelectedQuestionsRequest
): Promise<ApiResponse<SaveSelectedQuestionsResponse>> => {
  return request.post<SaveSelectedQuestionsResponse>(`/exams/${examId}/selected-questions`, data);
};

/**
 * 查询选中题目列表响应
 */
export interface GetSelectedQuestionsResponse {
  examId: number;
  questionIds: number[];
  questionScores?: Record<string, number>;
  savedAt?: string;
}

/**
 * 查询选中题目列表（固定题模式：获取已保存的选中题目）
 * @param examId 试卷ID
 * @returns Promise<ApiResponse<GetSelectedQuestionsResponse>>
 */
export const getSelectedQuestions = (
  examId: number
): Promise<ApiResponse<GetSelectedQuestionsResponse>> => {
  return request.get<GetSelectedQuestionsResponse>(`/exams/${examId}/selected-questions`);
};









