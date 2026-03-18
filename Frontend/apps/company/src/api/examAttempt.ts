/**
 * 考试记录相关接口（管理员端）
 */

import request from '../services/request';
import type { ApiResponse } from '../services/request';

/**
 * 考试记录
 */
export interface ExamAttempt {
  id: number;
  userId: number;
  examId: number;
  status: 0 | 1 | 2 | 3 | 4; // 0=进行中, 1=已完成, 2=超时, 3=放弃, 4=作弊
  totalScore?: number;
  isPassed?: boolean;
  attemptNumber: number;
  questionsSnapshot?: string;
  userAnswers?: string;
  screenSwitchCount?: number;
  screenSwitchDuration?: number;
  isCheating?: boolean;
  cheatingReason?: string;
  cameraSnapshots?: string;
  appealStatus: 0 | 1 | 2 | 3; // 0=无申诉, 1=申诉中, 2=申诉通过, 3=申诉驳回
  appealReason?: string;
  appealAt?: string;
  explanationAvailableAt?: string;
  startedAt?: string;
  finishedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  // 关联数据（查询时可能包含）
  examTitle?: string;
  userName?: string;
}

/**
 * 分页响应
 */
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

/**
 * 查询考试记录列表参数
 */
export interface GetExamAttemptsParams {
  examId?: number;
  userId?: number;
  status?: number;
  appealStatus?: number;
  startDate?: string;
  endDate?: string;
  page?: number;
  size?: number;
}

/**
 * 调整分数请求
 */
export interface AdjustScoreRequest {
  newScore: number;
  reason?: string;
}

/**
 * 处理申诉请求
 */
export interface HandleAppealRequest {
  action: 'approve' | 'reject';
  comment?: string;
}

/**
 * 评分统计
 */
export interface ExamStatistics {
  totalAttempts: number;
  passedCount: number;
  passRate: number;
  averageScore: number;
  maxScore: number;
  minScore: number;
  scoreDistribution: {
    '0-60': number;
    '60-70': number;
    '70-80': number;
    '80-90': number;
    '90-100': number;
  };
}

/**
 * 管理员查询考试记录列表
 */
export const getAdminExamAttempts = (
  params: GetExamAttemptsParams
): Promise<ApiResponse<PageResponse<ExamAttempt>>> => {
  return request.get<PageResponse<ExamAttempt>>('/admin/exam-attempts', { params });
};

/**
 * 管理员查看考试记录详情
 */
export const getAdminExamAttemptDetail = (
  attemptId: number
): Promise<ApiResponse<ExamAttempt>> => {
  return request.get<ExamAttempt>(`/admin/exam-attempts/${attemptId}`);
};

/**
 * 管理员手动调整分数
 */
export const adjustScore = (
  attemptId: number,
  data: AdjustScoreRequest
): Promise<ApiResponse<ExamAttempt>> => {
  return request.post<ExamAttempt>(`/admin/exam-attempts/${attemptId}/adjust-score`, data);
};

/**
 * 管理员处理申诉
 */
export const handleAppeal = (
  attemptId: number,
  data: HandleAppealRequest
): Promise<ApiResponse<ExamAttempt>> => {
  return request.post<ExamAttempt>(`/admin/exam-attempts/${attemptId}/handle-appeal`, data);
};

/**
 * 管理员查询申诉列表
 */
export const getAppeals = (
  status?: number,
  page?: number,
  size?: number
): Promise<ApiResponse<PageResponse<ExamAttempt>>> => {
  return request.get<PageResponse<ExamAttempt>>('/admin/exam-attempts/appeals', {
    params: { status, page, size },
  });
};

/**
 * 评分统计
 */
export const getExamStatistics = (
  examId: number
): Promise<ApiResponse<ExamStatistics>> => {
  return request.get<ExamStatistics>(`/admin/exam-attempts/statistics/${examId}`);
};







