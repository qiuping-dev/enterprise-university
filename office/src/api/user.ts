/**
 * 用户信息相关 API
 * 
 * 注意：此模块使用原生 fetch，不使用 request.ts 的封装
 * 原因：获取用户信息失败时不应自动跳转登录页，避免循环跳转
 */

import { API_BASE_URL } from './request';
import { getToken } from '../utils/auth';

/**
 * 用户 Token 信息（从后端返回）
 */
export interface UserToken {
  username: string;       // 姓名
  phoneNumber: string;    // 手机号
  email: string;          // 邮箱
  loginType: string;      // 登录类型：personal/enterprise
  enterpriseId?: string;  // 企业ID（企业登录时）
  enterpriseName?: string; // 企业名称（企业登录时）
  uuid?: number;          // AiPlus 用户 ID
}

/**
 * 当前用户响应（从后端返回）
 */
export interface CurrentUserResponse {
  systemToken: string;    // 系统 token
  userToken: UserToken;   // 用户信息
  userType: string;       // 用户类型
  userId: number;         // 系统用户 ID
}

/**
 * 用户信息（前端使用的简化版本）
 */
export interface UserInfo {
  userId: number;
  username: string;      // 姓名
  phoneNumber: string;   // 手机号
  email: string;         // 邮箱
  loginType: string;     // 登录类型
  userType?: string;     // 用户类型
}

/**
 * 获取当前登录用户信息
 * 
 * 注意：此函数使用原生 fetch，不会在 401 时自动跳转登录页
 * 调用方需要自行处理错误情况
 * 
 * @returns 用户信息
 */
export async function getCurrentUser(): Promise<CurrentUserResponse> {
  const token = getToken();
  
  if (!token) {
    throw new Error('未登录');
  }
  
  const response = await fetch(`${API_BASE_URL}/auth/current-user`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  });
  
  // 处理非 200 响应，但不自动跳转
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('登录已过期');
    }
    throw new Error(`请求失败: ${response.status}`);
  }
  
  const result = await response.json();
  
  if (result.code === 200 && result.data) {
    return result.data;
  }
  
  throw new Error(result.message || '获取用户信息失败');
}

/**
 * 将后端返回的用户数据转换为前端使用的 UserInfo 格式
 */
export function toUserInfo(response: CurrentUserResponse): UserInfo {
  return {
    userId: response.userId,
    username: response.userToken.username || '',
    phoneNumber: response.userToken.phoneNumber || '',
    email: response.userToken.email || '',
    loginType: response.userToken.loginType || 'personal',
    userType: response.userType,
  };
}

