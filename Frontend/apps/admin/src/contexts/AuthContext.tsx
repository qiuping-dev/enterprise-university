import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { adminLogin, type UserInfo } from '../api/auth';
import { STORAGE_KEYS } from '../constants/storage';

interface AuthContextType {
  isAuthenticated: boolean;
  user: UserInfo | null;
  token: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = STORAGE_KEYS.ADMIN_TOKEN;
const USER_KEY = STORAGE_KEYS.ADMIN_USER;

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<UserInfo | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // 初始化：从localStorage恢复登录状态
  useEffect(() => {
    const initAuth = () => {
      const savedToken = localStorage.getItem(TOKEN_KEY);
      const savedUser = localStorage.getItem(USER_KEY);

      if (savedToken && savedUser) {
        // admin应用使用系统登录，不需要AiPlus Token验证
        // 直接使用localStorage中的token和用户信息
        // 如果token无效，后续API调用会返回401，然后自动跳转到登录页
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
        setIsAuthenticated(true);
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (username: string, password: string) => {
    try {
      const response = await adminLogin({ username, password });
      const { login_token, user: userInfo } = response.data;

      // 保存token和用户信息
      localStorage.setItem(TOKEN_KEY, login_token);
      localStorage.setItem(USER_KEY, JSON.stringify(userInfo));

      setToken(login_token);
      setUser(userInfo);
      setIsAuthenticated(true);

      // 登录成功后跳转到首页
      window.location.href = '/';
    } catch (error: any) {
      throw new Error(error.message || '登录失败，请检查用户名和密码');
    }
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        token,
        login,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

