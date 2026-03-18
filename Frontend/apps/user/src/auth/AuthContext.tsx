import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import request from '../services/request';
import { redirectToAiPlusLogin } from '../utils/aiplus';

const LOGOUT_IN_PROGRESS_KEY = 'user_logout_in_progress';

interface User {
  id?: number;
  userId?: string | number;
  username?: string;
  role?: 'scholar' | 'teacher';
  userType?: string;
  [key: string]: any;
}

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
}

interface AuthContextType extends AuthState {
  login: (token: string, user: User) => void;
  logout: () => void;
  checkAuth: () => Promise<void>;
  setRole: (role: 'scholar' | 'teacher') => void;
  getRole: () => 'scholar' | 'teacher' | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const TOKEN_KEY = 'user_token';

interface LogoutContextResponse {
  frontLogoutUrl?: string;
  nextLoginUrl?: string;
}

function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
  sessionStorage.removeItem('user_auth_error');
  sessionStorage.removeItem(LOGOUT_IN_PROGRESS_KEY);
}

function clearAuthStorage() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem('user_user');
  localStorage.removeItem('user_userId');
  localStorage.removeItem('user_type_db');
}

function normalizeUser(raw: any): User | null {
  if (!raw) {
    return null;
  }
  const user = { ...raw } as User;
  if (user.userType === 'teacher') {
    user.role = 'teacher';
  } else if (user.userType === 'scholar' || user.userType === 'enterprise') {
    user.role = 'scholar';
  }
  return user;
}

async function logoutFromAiPlusBackend(token: string): Promise<LogoutContextResponse | null> {
  const baseURL = import.meta.env.VITE_API_BASE_URL
    || (import.meta.env.DEV ? '/api' : 'https://api.wcu.corporate-advisory.cn/api');
  const authHeader = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
  const redirectUrl = window.location.href;
  const response = await fetch(
    `${baseURL}/auth/logout?app=user&redirect_url=${encodeURIComponent(redirectUrl)}`,
    {
      method: 'GET',
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        Authorization: authHeader,
      },
    },
  );
  if (!response.ok) {
    throw new Error(`Logout request failed with status ${response.status}`);
  }
  const payload = await response.json().catch(() => null);
  return (payload?.data || null) as LogoutContextResponse | null;
}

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
  const fetchingRef = useRef(false);
  const initializedRef = useRef(false);

  const persistUser = useCallback((user: User | null) => {
    if (!user) {
      localStorage.removeItem('user_user');
      localStorage.removeItem('user_userId');
      localStorage.removeItem('user_type_db');
      return;
    }
    localStorage.setItem('user_user', JSON.stringify(user));
    if (user.userId !== undefined && user.userId !== null) {
      localStorage.setItem('user_userId', String(user.userId));
    }
    if (user.userType) {
      localStorage.setItem('user_type_db', user.userType);
    }
  }, []);

  const checkAuth = useCallback(async () => {
    if (fetchingRef.current) {
      return;
    }
    const token = getToken();
    if (!token) {
      setAuthState({ isAuthenticated: false, user: null, loading: false });
      return;
    }

    try {
      fetchingRef.current = true;
      const response = await request.get('/auth/current-user');
      const payload = response.data?.data || response.data;
      if (payload?.systemToken) {
        setToken(payload.systemToken);
      }
      const userToken = normalizeUser({
        ...(payload?.userToken || payload || {}),
        userType: payload?.userType,
        userId: payload?.userId ?? payload?.userToken?.userId,
      });
      persistUser(userToken);
      sessionStorage.removeItem('user_auth_error');
      sessionStorage.removeItem(LOGOUT_IN_PROGRESS_KEY);
      setAuthState({
        isAuthenticated: true,
        user: userToken,
        loading: false,
      });
    } catch {
      clearAuthStorage();
      setAuthState({ isAuthenticated: false, user: null, loading: false });
    } finally {
      fetchingRef.current = false;
    }
  }, [persistUser]);

  const login = useCallback((token: string, user: User) => {
    setToken(token);
    const normalizedUser = normalizeUser(user);
    persistUser(normalizedUser);
    setAuthState({
      isAuthenticated: true,
      user: normalizedUser,
      loading: false,
    });
    void checkAuth();
  }, [checkAuth, persistUser]);

  const logout = useCallback(() => {
    const token = getToken();
    sessionStorage.setItem(LOGOUT_IN_PROGRESS_KEY, '1');
    clearAuthStorage();
    setAuthState({ isAuthenticated: false, user: null, loading: false });

    const redirectUrl = window.location.href;
    const redirectToLogin = () => {
      sessionStorage.removeItem(LOGOUT_IN_PROGRESS_KEY);
      redirectToAiPlusLogin({
        app: 'user',
        redirectUrl,
      });
    };

    const redirectByLogoutContext = (context: LogoutContextResponse | null) => {
      if (context?.frontLogoutUrl) {
        const frontLogoutUrl = new URL(context.frontLogoutUrl);
        if (context.nextLoginUrl) {
          frontLogoutUrl.searchParams.set('redirect_uri', context.nextLoginUrl);
        }
        window.location.href = frontLogoutUrl.toString();
        return true;
      }
      if (context?.nextLoginUrl) {
        window.location.href = context.nextLoginUrl;
        return true;
      }
      return false;
    };

    if (!token) {
      redirectToLogin();
      return;
    }

    void logoutFromAiPlusBackend(token)
      .then((context) => {
        if (redirectByLogoutContext(context)) {
          return;
        }
        redirectToLogin();
      })
      .catch((error) => {
        // 退出接口失败时不阻塞登录跳转，避免用户停留在半退出状态。
        console.error('User logout request failed', error);
        redirectToLogin();
      })
      .finally(() => {
        sessionStorage.removeItem(LOGOUT_IN_PROGRESS_KEY);
      });
  }, []);

  const setRole = useCallback((role: 'scholar' | 'teacher') => {
    setAuthState(prev => {
      if (!prev.user) {
        return prev;
      }
      const updatedUser = { ...prev.user, role };
      persistUser(updatedUser);
      return { ...prev, user: updatedUser };
    });
  }, [persistUser]);

  const getRole = useCallback((): 'scholar' | 'teacher' | null => {
    const user = authState.user;
    if (user?.role) {
      return user.role;
    }
    if (user?.userType === 'teacher') {
      return 'teacher';
    }
    if (user?.userType === 'scholar' || user?.userType === 'enterprise') {
      return 'scholar';
    }
    return null;
  }, [authState.user]);

  useEffect(() => {
    if (initializedRef.current) {
      return;
    }
    initializedRef.current = true;

    const storedUser = localStorage.getItem('user_user');
    const token = getToken();
    if (storedUser && token) {
      try {
        const user = normalizeUser(JSON.parse(storedUser));
        setAuthState({ isAuthenticated: true, user, loading: false });
      } catch {
        clearAuthStorage();
        setAuthState({ isAuthenticated: false, user: null, loading: false });
      }
    } else if (!token) {
      setAuthState(prev => ({ ...prev, loading: false }));
    }

    if (token) {
      // 回跳后通常只有 token、没有 user 缓存；此时必须保持 loading，
      // 等 current-user 校验完成后再决定是否跳登录，避免在回调页立刻再次重定向。
      void checkAuth();
    }
  }, [checkAuth]);

  return (
    <AuthContext.Provider value={{ ...authState, login, logout, checkAuth, setRole, getRole }}>
      {children}
    </AuthContext.Provider>
  );
};


