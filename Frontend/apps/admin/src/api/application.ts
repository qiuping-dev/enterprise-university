/**
 * 申请相关接口
 */

import request from '../services/request';
import type {
  ApplicationListParams,
  ApplicationListResponse,
  ReviewApplicationParams,
  ApiResponse,
  ApplicationRaw,
} from './types';

/**
 * 获取申请列表（管理员接口）
 */
export const getApplicationList = (
  params?: ApplicationListParams
): Promise<ApiResponse<ApplicationListResponse | ApplicationRaw[]>> => {
  return request.get<ApplicationListResponse | ApplicationRaw[]>('/v1/admin/enterprise-applications', params);
};

/**
 * 获取申请详情（管理员接口）
 */
export const getApplicationDetail = (
  id: string
): Promise<ApiResponse<ApplicationRaw>> => {
  return request.get<ApplicationRaw>(`/v1/admin/enterprise-applications/${id}`);
};

/**
 * 审核申请（管理员接口）
 */
export const reviewApplication = (
  params: ReviewApplicationParams
): Promise<ApiResponse<ApplicationRaw>> => {
  const { id, action, comment } = params;
  // 将 action 映射为 status: approve=1(通过), reject=2(驳回), supplement=0(待审核，但实际应该还是待审核状态)
  const statusMap: Record<string, number> = {
    approve: 1,
    reject: 2,
    supplement: 0, // 补充材料时保持待审核状态
  };
  const status = statusMap[action] ?? 0;
  
  // 构建请求体，reason 字段可选
  const requestBody: { status: number; reason?: string } = { status };
  if (comment && comment.trim()) {
    requestBody.reason = comment.trim();
  }
  
  return request.post<ApplicationRaw>(`/v1/admin/enterprise-applications/${id}/review`, requestBody);
};


