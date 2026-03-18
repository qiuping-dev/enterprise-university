/**
 * 认证相关工具函数（官网专用）
 * 
 * 登录跳转已改为前端直接构建 AiPlus 登录 URL，不依赖后端接口
 */

import { redirectToAiPlusLogin } from './aiplus';
import type { UserInfo } from '../api/user';

/**
 * 获取用户 token
 * 
 * 注意：token 已在 main.tsx 中处理（从 URL 保存到 localStorage 并清除 URL 参数）
 * 此函数仅从 localStorage 读取 token，不再处理 URL 参数
 */
export const getToken = (): string | null => {
  return localStorage.getItem('user_token');
};

/**
 * 检查是否已登录
 */
export const isAuthenticated = (): boolean => {
  const token = getToken();
  return !!token;
};

/**
 * 跳转到 AiPlus 登录页（前端直接跳转，不经过后端）
 * 登录后会跳转到 registration-form 页面
 */
export const redirectToLogin = (): void => {
  const redirectUrl = `${window.location.origin}${window.location.pathname}${window.location.search}${window.location.hash}`;
  redirectToAiPlusLogin({
    redirectUrl,
  });
};

/**
 * 清除登录信息
 */
export const clearAuth = (): void => {
  localStorage.removeItem('user_token');
  localStorage.removeItem('user_user');
  localStorage.removeItem('user_userId');
};

/**
 * 保存用户信息到 localStorage
 */
export const saveUserInfo = (userInfo: UserInfo): void => {
  localStorage.setItem('user_user', JSON.stringify(userInfo));
  localStorage.setItem('user_userId', String(userInfo.userId));
};

/**
 * 从 localStorage 获取用户信息
 */
export const getUserInfo = (): UserInfo | null => {
  const userStr = localStorage.getItem('user_user');
  if (userStr) {
    try {
      return JSON.parse(userStr) as UserInfo;
    } catch {
      return null;
    }
  }
  return null;
};

/**
 * 清除用户信息
 */
export const clearUserInfo = (): void => {
  localStorage.removeItem('user_user');
  localStorage.removeItem('user_userId');
};

