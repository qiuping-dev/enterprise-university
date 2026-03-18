/**
 * 教师申请信息相关接口
 */

import request from '../services/request';
import type { ApiResponse } from './types/common';
import type { PaginationResponse } from './types/common';

/**
 * 教师申请信息
 */
export interface TeacherInfo {
  id: number;
  userId?: string;
  fullName: string;
  gender: number; // 0-未知，1-男，2-女
  age: number;
  phone: string;
  email: string;
  teachingYears: string; // 从业年限：0-1、1-3、3-5、5-10、10+
  subject: string; // 授课方向
  education: string; // 最高学历
  school: string; // 毕业院校
  introduction: string; // 个人简介
  teacherCertUrl: string; // 教师资格证文件路径
  eduCertUrl: string; // 学历证书文件路径
  profCertUrl?: string; // 行业职业资格证书文件路径（可选）
  achievementCertUrl?: string; // 教学成果证明文件路径（可选）
  status: number; // 0-待审核，1-通过，2-驳回
  reviewComments?: string; // 审核意见
  exemption?: number; // 豁免状态：0-未审核，1-豁免，2-不豁免
  createdAt: string; // 创建时间
  updatedAt: string; // 更新时间
}

/**
 * 获取教师申请列表的请求参数
 */
export interface GetTeacherInfoListParams {
  page?: number;
  pageSize?: number;
  status?: number; // 0-待审核，1-通过，2-驳回
  phone?: string; // 手机号搜索
  email?: string; // 邮箱搜索
  enablePagination?: boolean; // 是否启用分页，默认true
}

/**
 * 获取教师申请列表
 */
export const getTeacherInfoList = (
  params?: GetTeacherInfoListParams
): Promise<ApiResponse<PaginationResponse<TeacherInfo> | TeacherInfo[]>> => {
  return request.get<PaginationResponse<TeacherInfo> | TeacherInfo[]>('/teacher/info', params);
};

/**
 * 根据ID获取教师申请详情
 */
export const getTeacherInfoById = (
  id: number
): Promise<ApiResponse<TeacherInfo>> => {
  return request.get<TeacherInfo>(`/teacher/info/${id}`);
};

/**
 * 审核教师申请
 */
export const reviewTeacherInfo = (
  id: number,
  status: number,
  reviewComments?: string,
  exemption?: number
): Promise<ApiResponse<TeacherInfo>> => {
  // 后端接口使用 @RequestParam，参数应该作为查询参数传递
  const params: any = { status };
  if (reviewComments && reviewComments.trim()) {
    params.reviewComments = reviewComments.trim();
  }
  if (exemption !== undefined && exemption !== null) {
    params.exemption = exemption;
  }
  
  return request.post<TeacherInfo>(`/teacher/info/${id}/review`, null, {
    params,
  });
};

