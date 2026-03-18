import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { getEnterpriseInfo } from '../api/company';
import {
  clearCompanyAuthStorage,
  COMPANY_ENTERPRISE_INFO_KEY,
  getCompanyToken,
  getCurrentCompanyUser,
  loginCompanyAccount,
  logoutCompanyAccount,
  persistCompanySession,
  type CompanyAuthUser,
  type CompanyLoginPayload,
} from './companyAuth';

interface AuthState {
  isAuthenticated: boolean;
  user: CompanyAuthUser | null;
  loading: boolean;
}

interface AuthContextType extends AuthState {
  login: (payload: CompanyLoginPayload) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    loading: true,
  });

  // 防重复请求标志
  const fetchingCurrentUserRef = React.useRef(false);
  const initializedRef = React.useRef(false);

  const resetAuthState = useCallback(() => {
    clearCompanyAuthStorage();
    setAuthState({
      isAuthenticated: false,
      user: null,
      loading: false,
    });
  }, []);

  // 合并保存企业信息：避免接口字段不完整时覆盖已有完整数据
  const mergeAndSaveEnterpriseInfo = useCallback((incomingInfo: Record<string, any> | null | undefined) => {
    if (!incomingInfo || typeof incomingInfo !== 'object') {
      return;
    }

    let cachedInfo: Record<string, any> = {};
    try {
      const raw = localStorage.getItem(COMPANY_ENTERPRISE_INFO_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          cachedInfo = parsed as Record<string, any>;
        }
      }
    } catch {
      cachedInfo = {};
    }

    const mergedData = {
      ...(cachedInfo.data && typeof cachedInfo.data === 'object' ? cachedInfo.data : {}),
      ...(incomingInfo.data && typeof incomingInfo.data === 'object' ? incomingInfo.data : {}),
    };

    const merged = {
      ...cachedInfo,
      ...incomingInfo,
      // 关键字段优先使用新值，缺失时回退旧值
      id: incomingInfo.id ?? cachedInfo.id,
      name: incomingInfo.name ?? cachedInfo.name,
      code: incomingInfo.code ?? incomingInfo.creditCode ?? cachedInfo.code ?? cachedInfo.creditCode,
      creditCode:
        incomingInfo.creditCode ?? incomingInfo.code ?? cachedInfo.creditCode ?? cachedInfo.code,
      address: incomingInfo.address ?? cachedInfo.address,
      phone: incomingInfo.phone ?? cachedInfo.phone,
      email: incomingInfo.email ?? cachedInfo.email,
      data: mergedData,
    };

    localStorage.setItem(COMPANY_ENTERPRISE_INFO_KEY, JSON.stringify(merged));
  }, []);

  // 仅用于补全企业信息，失败不影响主登录流程
  const refreshEnterpriseInfo = useCallback(async () => {
    try {
      const enterpriseInfo = await getEnterpriseInfo();
      mergeAndSaveEnterpriseInfo(enterpriseInfo as Record<string, any>);
    } catch {
      // 忽略企业信息刷新失败
    }
  }, [mergeAndSaveEnterpriseInfo]);

  const checkAuth = useCallback(async () => {
    if (fetchingCurrentUserRef.current) {
      return;
    }

    try {
      const token = getCompanyToken();
      if (!token) {
        resetAuthState();
        return;
      }

      fetchingCurrentUserRef.current = true;
      const result = await getCurrentCompanyUser();
      fetchingCurrentUserRef.current = false;

      persistCompanySession(result);

      if (!result.user.isLocalAccount) {
        await refreshEnterpriseInfo();
      }

      setAuthState({
        isAuthenticated: true,
        user: result.user,
        loading: false,
      });
    } catch {
      fetchingCurrentUserRef.current = false;
      resetAuthState();
    }
  }, [refreshEnterpriseInfo, resetAuthState]);

  const login = useCallback(async (payload: CompanyLoginPayload) => {
    if (fetchingCurrentUserRef.current) {
      return;
    }

    const result = await loginCompanyAccount(payload);
    persistCompanySession(result);

    if (!result.user.isLocalAccount) {
      await refreshEnterpriseInfo();
    }

    setAuthState({
      isAuthenticated: true,
      user: result.user,
      loading: false,
    });
  }, [refreshEnterpriseInfo]);

  const logout = useCallback(async () => {
    await logoutCompanyAccount();
    resetAuthState();
    window.location.href = '/login';
  }, [resetAuthState]);

  useEffect(() => {
    if (initializedRef.current) {
      return;
    }
    initializedRef.current = true;
    checkAuth();
  }, [checkAuth]);

  const value: AuthContextType = {
    ...authState,
    login,
    logout,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

