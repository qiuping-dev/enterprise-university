/**
 * 统一请求工具
 * 自动从 localStorage 获取 token 并添加到 Authorization 请求头
 */

import { getToken, redirectToLogin, clearAuth } from '../utils/auth';
import { getLocale } from '../i18n/shared-locale';

// 根据环境自动选择 API 地址
const API_BASE_URL = import.meta.env.DEV 
  ? 'http://localhost:59999/api'  // 本地开发环境
  : 'https://api.wcu.corporate-advisory.cn/api';  // 生产环境

export { API_BASE_URL };

function isLogoutInProgress(): boolean {
  return sessionStorage.getItem('office_logout_in_progress') === '1';
}

export function appendLocaleParam(url: string, locale: string = getLocale()): string {
  try {
    const parsedUrl = new URL(url);
    parsedUrl.searchParams.set('lang', locale);
    return parsedUrl.toString();
  } catch {
    const base =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'http://localhost';
    const parsedUrl = new URL(url, base);
    parsedUrl.searchParams.set('lang', locale);
    return url.startsWith('http')
      ? parsedUrl.toString()
      : `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
  }
}

export interface RequestOptions extends Omit<RequestInit, 'headers'> {
  requireAuth?: boolean; // 是否需要认证，默认 true
  headers?: Record<string, string>;
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  success?: boolean;
}

/**
 * 统一请求函数
 * 自动从 localStorage 获取 token 并添加到 Authorization 请求头
 * @param endpoint API 路径（如 /v1/registration-record/create）
 * @param options 请求配置
 * @returns Promise<ApiResponse<T>>
 */
export async function request<T>(
  endpoint: string, 
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const { requireAuth = true, headers = {}, ...restOptions } = options;
  
  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...headers,
  };
  
  // 如果需要认证，自动添加 token
  if (requireAuth) {
    const token = getToken();
    if (token) {
      requestHeaders['Authorization'] = `Bearer ${token}`;
    } else {
      if (isLogoutInProgress()) {
        throw new Error('退出登录中');
      }
      // 未登录，跳转到登录页
      redirectToLogin();
      throw new Error('未登录，请先登录');
    }
  }
  
  // 添加X-User-Id头（从localStorage获取userId）
  let userId = localStorage.getItem('user_userId');
  if (!userId) {
    // 如果localStorage中没有userId，尝试从user对象中获取
    const userStr = localStorage.getItem('user_user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user?.userId) {
          userId = String(user.userId);
          // 同时保存到localStorage，方便下次使用
          localStorage.setItem('user_userId', userId);
        }
      } catch (e) {
        // 解析user对象失败
      }
    }
  }
  if (userId) {
    requestHeaders['X-User-Id'] = userId;
  }
  
  // 构建完整 URL
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;
  
  const response = await fetch(url, {
    ...restOptions,
    headers: requestHeaders,
  });
  
  // 处理 401 未授权
  if (response.status === 401) {
    clearAuth();
    if (isLogoutInProgress()) {
      throw new Error('退出登录中');
    }
    redirectToLogin();
    throw new Error('登录已过期，请重新登录');
  }
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: '请求失败' }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }
  
  return response.json();
}

/**
 * GET 请求
 */
export function get<T>(endpoint: string, options?: RequestOptions): Promise<ApiResponse<T>> {
  return request<T>(endpoint, { ...options, method: 'GET' });
}

/**
 * POST 请求
 */
export function post<T>(endpoint: string, data?: any, options?: RequestOptions): Promise<ApiResponse<T>> {
  return request<T>(endpoint, { 
    ...options, 
    method: 'POST',
    body: data ? JSON.stringify(data) : undefined,
  });
}

/**
 * PUT 请求
 */
export function put<T>(endpoint: string, data?: any, options?: RequestOptions): Promise<ApiResponse<T>> {
  return request<T>(endpoint, { 
    ...options, 
    method: 'PUT',
    body: data ? JSON.stringify(data) : undefined,
  });
}

/**
 * DELETE 请求
 */
export function del<T>(endpoint: string, options?: RequestOptions): Promise<ApiResponse<T>> {
  return request<T>(endpoint, { ...options, method: 'DELETE' });
}

