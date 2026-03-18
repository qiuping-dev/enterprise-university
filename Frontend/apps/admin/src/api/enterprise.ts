/**
 * 企业管理相关接口
 */

import request from '../services/request';
import type { ApiResponse, PageResponse } from './types';

// 企业类型定义
export interface Enterprise {
  id: number;
  enterpriseId: string;
  name: string;
  phone?: string | null;
  contactPerson?: string | null;
  email?: string | null;
  address?: string | null;
  requireRegistration: number;
  createdAt: string;
  updatedAt: string;
}

// 分页查询参数
export interface GetEnterprisesParams {
  page?: number;
  pageSize?: number;
}

// API方法（仅查询功能）
export const enterpriseApi = {
  // 分页查询企业列表
  getEnterprises: (params?: GetEnterprisesParams): Promise<ApiResponse<PageResponse<Enterprise>>> => {
    return request.get<PageResponse<Enterprise>>('/enterprises', params);
  },

  // 根据ID查询企业详情
  getEnterpriseById: (id: number): Promise<ApiResponse<Enterprise>> => {
    return request.get<Enterprise>(`/enterprises/${id}`);
  },
};

