import request from '../services/request';
import type { ApiResponse } from '../services/request';

/**
 * 题库实体
 */
export interface QuestionBank {
  id: number;
  courseChapterId: number;
  name: string;
  description?: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * 创建或更新题库请求参数
 */
export interface SaveQuestionBankRequest {
  id?: number; // 可选：题库ID（更新时必填）
  courseChapterId: number; // 必填：课程章节ID
  name: string; // 必填：题库名称
  description?: string; // 可选：题库描述
}

/**
 * 查询题库列表参数
 */
export interface GetQuestionBanksParams {
  courseChapterId: number; // 必填：课程章节ID
  keyword?: string; // 可选：搜索关键词
}

/**
 * 创建或更新题库
 * @param data 题库数据
 * @returns Promise<ApiResponse<QuestionBank>>
 */
export const saveQuestionBank = (
  data: SaveQuestionBankRequest
): Promise<ApiResponse<QuestionBank>> => {
  return request.post<QuestionBank>('/question-banks/save', data);
};

/**
 * 根据ID查询题库
 * @param id 题库ID
 * @returns Promise<ApiResponse<QuestionBank>>
 */
export const getQuestionBank = (id: number): Promise<ApiResponse<QuestionBank>> => {
  return request.get<QuestionBank>(`/question-banks/${id}`);
};

/**
 * 查询题库列表
 * @param params 查询参数
 * @returns Promise<ApiResponse<QuestionBank[]>>
 */
export const getQuestionBanks = (
  params: GetQuestionBanksParams
): Promise<ApiResponse<QuestionBank[]>> => {
  return request.get<QuestionBank[]>('/question-banks', { params });
};

/**
 * 删除题库（软删除）
 * @param id 题库ID
 * @returns Promise<ApiResponse<void>>
 */
export const deleteQuestionBank = (id: number): Promise<ApiResponse<void>> => {
  return request.delete<void>(`/question-banks/${id}`);
};









