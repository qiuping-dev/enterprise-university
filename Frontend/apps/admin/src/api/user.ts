/**
 * 用户管理相关接口
 */

import request from '../services/request';
import type { ApiResponse, PageResponse } from './types';

// 用户类型定义
export interface User {
  id: number;
  userId?: number | null;
  username?: string | null;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  userType: 'scholar' | 'enterprise' | 'teacher' | 'admin';
  enterpriseId?: string | null;
  password?: string | null;
  createdAt: string;
  updatedAt: string;
}

// 分页查询参数
export interface GetUsersParams {
  page?: number;
  pageSize?: number;
}

// API方法（仅查询功能）
export const userApi = {
  // 分页查询用户列表
  getUsers: (params?: GetUsersParams): Promise<ApiResponse<PageResponse<User>>> => {
    return request.get<PageResponse<User>>('/users', params);
  },

  // 根据ID查询用户详情
  getUserById: (userId: number): Promise<ApiResponse<User>> => {
    return request.get<User>(`/users/user-id/${userId}`);
  },

  // 根据用户名查询
  getUserByUsername: (username: string): Promise<ApiResponse<User>> => {
    return request.get<User>(`/users/username/${username}`);
  },
};

