/**
 * 通用类型定义
 */

// 通用响应结构
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
  success?: boolean;
}

// 分页请求参数
export interface PaginationParams {
  page?: number;
  pageSize?: number;
  current?: number; // 某些后端使用 current 而不是 page
}

// 分页响应数据
export interface PaginationResponse<T = any> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages?: number;
}

// 分页响应结构（与 PaginationResponse 相同，用于兼容）
export interface PageResponse<T> {
  total: number;
  page: number;
  pageSize: number;
  list: T[];
}

// 通用列表响应
export interface ListResponse<T = any> extends ApiResponse<PaginationResponse<T>> {}

// 通用ID参数
export interface IdParams {
  id: string | number;
}

// 通用查询参数
export interface QueryParams extends PaginationParams {
  keyword?: string;
  [key: string]: any;
}

// 状态枚举
export type Status = 'pending' | 'processing' | 'approved' | 'rejected' | 'supplement';

// 状态中文映射
export const StatusMap: Record<Status, string> = {
  pending: '待审核',
  processing: '审核中',
  approved: '已通过',
  rejected: '已驳回',
  supplement: '补充材料',
};


