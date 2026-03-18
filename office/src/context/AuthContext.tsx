/**
 * 认证上下文 - 管理用户登录状态和信息
 * 
 * 功能：
 * 1. 登录后自动获取并缓存用户信息
 * 2. 提供统一的用户信息访问接口
 * 3. 支持登出和刷新用户信息
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { getCurrentUser, toUserInfo, type UserInfo } from '../api/user';
import { getToken, saveUserInfo, getUserInfo as getCachedUserInfo, clearAuth, redirectToLogin } from '../utils/auth';

const LOGOUT_IN_PROGRESS_KEY = 'office_logout_in_progress';

interface AuthContextType {
  /** 是否已认证 */
  isAuthenticated: boolean;
  /** 用户信息 */
  userInfo: UserInfo | null;
  /** 是否正在加载 */
  loading: boolean;
  /** 刷新用户信息（从服务器获取最新数据） */
  refreshUserInfo: () => Promise<void>;
  /** 登出 */
  logout: () => void;
}

interface LogoutContextResponse {
  frontLogoutUrl?: string;
  nextLoginUrl?: string;
}

const AuthContext = createContext<AuthContextType | null>(null);

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);
  
  // 防止重复请求
  const fetchingRef = useRef(false);
  const initializedRef = useRef(false);

  // 刷新用户信息（从服务器获取）
  const refreshUserInfo = useCallback(async () => {
    // 防止重复请求
    if (fetchingRef.current) {
      return;
    }

    const token = getToken();
    if (!token) {
      setUserInfo(null);
      setLoading(false);
      return;
    }

    try {
      fetchingRef.current = true;
      
      const response = await getCurrentUser();
      const info = toUserInfo(response);
      
      // 如果后端返回了 systemToken，更新到 localStorage
      // 这样可以确保后续请求使用系统 token 而不是 AiPlus token
      if (response.systemToken) {
        localStorage.setItem('user_token', response.systemToken);
        sessionStorage.removeItem(LOGOUT_IN_PROGRESS_KEY);
      }
      
      // 保存到 localStorage
      saveUserInfo(info);
      setUserInfo(info);
    } catch (error: any) {
      // 获取失败时清除可能过期的 token 和缓存
      // 如果是 401 错误或 token 相关错误，清除 token 避免死循环
      if (error?.message?.includes('过期') || error?.message?.includes('未登录') || 
          error?.message?.includes('401') || error?.message?.includes('Unauthorized')) {
        clearAuth();
      }
      setUserInfo(null);
    } finally {
      fetchingRef.current = false;
      setLoading(false);
    }
  }, []);

  // 初始化：检查 token 并验证登录状态
  useEffect(() => {
    if (initializedRef.current) {
      return;
    }
    initializedRef.current = true;

    // 检查 token（getToken 从 localStorage 获取）
    // 注意：token 已在 main.tsx 中处理（从 URL 保存到 localStorage 并清除 URL 参数）
    const token = getToken();
    if (token) {
      // 有 token，验证登录状态（refreshUserInfo 会保持 loading = true 直到验证完成）
      refreshUserInfo();
    } else {
      // 没有 token，设置为未认证状态
      setLoading(false);
      setUserInfo(null);
    }
  }, [refreshUserInfo]);

  // 登出
  const logout = useCallback(() => {
    const token = getToken();
    sessionStorage.setItem(LOGOUT_IN_PROGRESS_KEY, '1');
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (token) {
      headers.Authorization = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
    }
    const redirectUrl = `${window.location.origin}${window.location.pathname}${window.location.search}${window.location.hash}`;
    void fetch(`${import.meta.env.DEV ? 'http://localhost:59999/api' : 'https://api.wcu.corporate-advisory.cn/api'}/auth/logout?app=office&redirect_url=${encodeURIComponent(redirectUrl)}`, {
      method: 'GET',
      credentials: 'include',
      headers,
    })
      .then(async (response) => {
        if (!response.ok) {
          return null;
        }
        const payload = await response.json().catch(() => null);
        return (payload?.data || null) as LogoutContextResponse | null;
      })
      .then((context) => {
        if (context?.frontLogoutUrl) {
          const frontLogoutUrl = new URL(context.frontLogoutUrl);
          if (context.nextLoginUrl) {
            frontLogoutUrl.searchParams.set('redirect_uri', context.nextLoginUrl);
          }
          window.location.href = frontLogoutUrl.toString();
          return;
        }
        if (context?.nextLoginUrl) {
          window.location.href = context.nextLoginUrl;
          return;
        }
        sessionStorage.removeItem(LOGOUT_IN_PROGRESS_KEY);
        redirectToLogin();
      });
    clearAuth();
    setUserInfo(null);
  }, []);

  const value: AuthContextType = {
    isAuthenticated: !!userInfo,
    userInfo,
    loading,
    refreshUserInfo,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * 使用认证上下文的 Hook
 * 
 * 用法：
 * ```tsx
 * const { userInfo, isAuthenticated, loading } = useAuth();
 * 
 * if (loading) return <Loading />;
 * if (!isAuthenticated) return <LoginPrompt />;
 * 
 * return <div>欢迎，{userInfo.username}</div>;
 * ```
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth 必须在 AuthProvider 内部使用');
  }
  return context;
};

export default AuthContext;

