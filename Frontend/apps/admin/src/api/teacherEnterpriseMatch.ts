/**
 * 讲师企业匹配相关接口
 */

import request from '../services/request';
import type { ApiResponse, PageResponse } from './types/common';

/**
 * 匹配状态常量
 */
export const MatchStatus = {
  PENDING: 0,      // 待讲师确认
  AGREED: 1,       // 讲师已同意
  REJECTED: 2,     // 讲师已拒绝
  CANCELLED: 3,    // 管理员已取消
} as const;

export type MatchStatusType = typeof MatchStatus[keyof typeof MatchStatus];

/**
 * 匹配状态文本映射
 */
export const MatchStatusMap: Record<number, string> = {
  [MatchStatus.PENDING]: '待讲师确认',
  [MatchStatus.AGREED]: '讲师已同意',
  [MatchStatus.REJECTED]: '讲师已拒绝',
  [MatchStatus.CANCELLED]: '管理员已取消',
};

/**
 * 讲师信息DTO
 */
export interface TeacherInfoDTO {
  id: number;
  fullName: string;
  email: string;
  subject: string;
}

/**
 * 企业申请信息DTO
 */
export interface EnterpriseApplicationDTO {
  id: number;
  companyName: string;
  courseField: string;
  companyIntro: string;
  universityGoals: string;
}

/**
 * 匹配详情DTO
 */
export interface MatchDetailDTO {
  id: number;
  teacherInfo: TeacherInfoDTO;
  enterprise: EnterpriseApplicationDTO;
  matchStatus: number;
  matchReason?: string;
  matchedBy?: string;
  matchSource?: 'admin' | 'teacher'; // 匹配来源：admin-管理员匹配，teacher-教师自主关联
  matchedAt?: string;
  teacherResponseAt?: string;
  teacherResponseComment?: string;
}

/**
 * 创建匹配请求
 */
export interface CreateMatchRequest {
  teacherInfoId: number;
  enterpriseApplicationId: number;
  matchReason?: string;
  matchSource?: 'admin' | 'teacher'; // 匹配来源：admin-管理员匹配（需要确认），teacher-教师自主关联（自动生效）
}

/**
 * 获取匹配列表请求参数
 */
export interface GetMatchListParams {
  page?: number;
  pageSize?: number;
  teacherInfoId?: number;
  enterpriseApplicationId?: number;
  matchStatus?: number;
  teacherNameOrEmail?: string;
  companyName?: string;
}

/**
 * 创建匹配
 */
export const createMatch = (
  data: CreateMatchRequest
): Promise<ApiResponse<any>> => {
  return request.post<any>('/v1/admin/teacher-enterprise/match', data);
};

/**
 * 获取匹配列表
 */
export const getMatchList = (
  params?: GetMatchListParams
): Promise<ApiResponse<PageResponse<MatchDetailDTO>>> => {
  return request.get<PageResponse<MatchDetailDTO>>(
    '/v1/admin/teacher-enterprise/match/matches',
    params
  );
};

/**
 * 获取匹配详情
 */
export const getMatchDetail = (
  matchId: number
): Promise<ApiResponse<MatchDetailDTO>> => {
  return request.get<MatchDetailDTO>(
    `/v1/admin/teacher-enterprise/match/${matchId}`
  );
};

/**
 * 取消匹配
 */
export const cancelMatch = (
  matchId: number
): Promise<ApiResponse<void>> => {
  return request.delete<void>(
    `/v1/admin/teacher-enterprise/match/${matchId}`
  );
};
