/**
 * 认证相关接口
 */

import request from '../services/request';
import type { ApiResponse } from './types';

/**
 * 登录请求参数
 */
export interface LoginRequest {
  username: string;
  password: string;
}

/**
 * 用户信息
 */
export interface UserInfo {
  id: number;
  username: string;
  nickname: string;
}

/**
 * 登录响应
 */
export interface LoginResponse {
  login_token: string;
  user: UserInfo;
}

/**
 * 管理员登录
 */
export const adminLogin = (params: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
  return request.post<LoginResponse>('/auth/admin/login', params);
};

/**
 * 获取当前用户信息
 */
export const getCurrentUser = (): Promise<ApiResponse<UserInfo>> => {
  return request.get<UserInfo>('/auth/current-user');
};

