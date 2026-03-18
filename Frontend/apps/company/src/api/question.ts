import request from '../services/request';
import type { ApiResponse } from '../services/request';

/**
 * 题目选项（单选/多选/判断题）
 */
export interface QuestionOption {
  content: string; // 选项内容
  is_answer: number; // 0=错误，1=正确
}

/**
 * 填空题选项
 */
export interface FillBlankOptions {
  blanks: string[]; // 填空位置
}

/**
 * 题目实体
 */
export interface Question {
  id: number;
  bankId: number;
  type: number; // 0=单选, 1=多选, 2=判断, 3=填空, 4=简答题
  stem: string; // 题干
  options?: QuestionOption[] | FillBlankOptions | string[] | null; // 选项（响应时已转换为数组或对象）
  answerExplanation?: string | null; // 答案解析
  difficulty: number; // 0=简单, 1=中等, 2=困难
  scoreDefault: number; // 默认分值
  tags?: string[] | null; // 标签列表（响应时已转换为数组）
  createdAt: string;
  updatedAt: string;
}

/**
 * 创建或更新题目请求参数
 */
export interface SaveQuestionRequest {
  id?: number; // 可选：题目ID（更新时必填）
  bankId: number; // 必填：所属题库ID
  type: number; // 必填：题型（0=单选, 1=多选, 2=判断, 3=填空, 4=简答题）
  stem: string; // 必填：题干
  options?: string; // 可选：选项（JSON格式字符串）
  answerExplanation?: string; // 可选：答案解析
  difficulty?: number; // 可选：难度（0=简单, 1=中等, 2=困难），默认1
  scoreDefault?: number; // 可选：默认分值，默认1
  tags?: string; // 可选：标签列表（JSON格式字符串）
}

/**
 * 查询题目列表参数
 */
export interface GetQuestionsParams {
  bankId: number; // 必填：题库ID
  type?: number; // 可选：题型筛选（0=单选, 1=多选, 2=判断, 3=填空, 4=简答题）
  difficulty?: number; // 可选：难度筛选（0=简单, 1=中等, 2=困难）
  keyword?: string; // 可选：搜索关键词
}

/**
 * 创建或更新题目
 * @param data 题目数据
 * @returns Promise<ApiResponse<Question>>
 */
export const saveQuestion = (data: SaveQuestionRequest): Promise<ApiResponse<Question>> => {
  return request.post<Question>('/questions/save', data);
};

/**
 * 根据ID查询题目
 * @param id 题目ID
 * @returns Promise<ApiResponse<Question>>
 */
export const getQuestion = (id: number): Promise<ApiResponse<Question>> => {
  return request.get<Question>(`/questions/${id}`);
};

/**
 * 查询题目列表
 * @param params 查询参数
 * @returns Promise<ApiResponse<Question[]>>
 */
export const getQuestions = (params: GetQuestionsParams): Promise<ApiResponse<Question[]>> => {
  return request.get<Question[]>('/questions', { params });
};

/**
 * 删除题目（软删除）
 * @param id 题目ID
 * @returns Promise<ApiResponse<void>>
 */
export const deleteQuestion = (id: number): Promise<ApiResponse<void>> => {
  return request.delete<void>(`/questions/${id}`);
};









