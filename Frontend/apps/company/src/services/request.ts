import axios from 'axios';
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { Notifications } from '@mantine/notifications';
import { clearCompanyAuthStorage } from '../auth/companyAuth';

const PUBLIC_ENDPOINT_PATTERNS = [
  '/sms/sendCode',
  '/sms/verifyCode',
  '/email/sendCode',
  '/email/verifyCode',
  '/auth/company/register',
  '/auth/company/login',
  '/auth/company/code-login',
  '/auth/company/reset-password',
  '/auth/company/ocr/',
  '/auth/company/verify/',
];

function isPublicEndpoint(url?: string) {
  if (!url) {
    return false;
  }
  return PUBLIC_ENDPOINT_PATTERNS.some(pattern => url.includes(pattern));
}

// 定义通用响应结构
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
  success?: boolean;
}

// 请求配置
// 根据环境选择baseURL
// 开发环境：使用 /api（通过 vite 代理到本地后端 59999）
// 生产环境：使用完整的生产环境 URL
// 注意：后端context-path是/api，所以baseURL需要包含/api
 const baseURL = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? '/api' : 'https://api.wcu.corporate-advisory.cn/api');
//const baseURL = 'http://localhost:59999/api';

// 防止重复跳转的标志
let isRedirecting = false;

function buildLoginRedirectUrl() {
  const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (window.location.pathname === '/login') {
    return '/login';
  }
  return `/login?redirect=${encodeURIComponent(currentPath)}`;
}

// 处理401错误并跳转到系统登录页
const handle401Error = () => {
  if (isRedirecting) {
    return;
  }

  isRedirecting = true;

  clearCompanyAuthStorage();

  showUniqueErrorNotification(
    'auth',
    '认证失败',
    '登录已过期，正在跳转到企业登录页...',
    { autoClose: 2000 }
  );

  setTimeout(() => {
    window.location.href = buildLoginRedirectUrl();
  }, 500);
};

const config: AxiosRequestConfig = {
  baseURL,
  timeout: 10000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
};

// 错误去重机制
const errorNotificationCache = new Set<string>();
const ERROR_CACHE_DURATION = 5000; // 5秒内相同错误只显示一次

const showUniqueErrorNotification = (
  context: string,
  title: string,
  message: string,
  options?: any,
) => {
  const errorKey = `${context}-${title}-${message}`;

  if (errorNotificationCache.has(errorKey)) {
    return;
  }

  errorNotificationCache.add(errorKey);

  Notifications.show({
    title,
    message,
    color: 'red',
    position: 'top-center',
    ...options,
  });

  setTimeout(() => {
    errorNotificationCache.delete(errorKey);
  }, ERROR_CACHE_DURATION);
};

class Request {
  private instance: AxiosInstance;

  constructor(config: AxiosRequestConfig) {
    this.instance = axios.create(config);

    // 请求拦截器
    this.instance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const publicEndpoint = isPublicEndpoint(config.url);
        let token: string | null = null;
        
        // 企业端只使用本地 company_token
        if (!publicEndpoint) {
          token = localStorage.getItem('company_token');
        }
        
        if (token && config.headers) {
          // 确保 token 格式正确（Bearer token）
          const bearerToken = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
          config.headers.Authorization = bearerToken;
        } else if (publicEndpoint && config.headers?.Authorization) {
          delete config.headers.Authorization;
        }
        
        // 处理 FormData 请求，移除手动设置的 Content-Type，让浏览器自动处理
        if (config.data instanceof FormData && config.headers?.['Content-Type']) {
          delete config.headers['Content-Type'];
        }
        
        return config;
      },
      (error: any) => {
        return Promise.reject(error);
      }
    );

    // 响应拦截器
    this.instance.interceptors.response.use(
      (response: AxiosResponse) => {
        const res = response.data as ApiResponse;
        
        // 处理业务状态码 401
        if ((res.code === 401 || Number(res.code) === 401) && !isPublicEndpoint(response.config?.url)) {
          // 处理401错误并跳转到登出接口（与退出登录逻辑一致）
          handle401Error();
          
          const error = new Error(res.message || '未登录') as any;
          error.response = {
            status: 401,
            data: res
          };
          return Promise.reject(error);
        }
        
        // 处理 HTTP 状态码 401（即使业务状态码不是401）
        if (response.status === 401 && !isPublicEndpoint(response.config?.url)) {
          // 处理401错误并跳转到登出接口（与退出登录逻辑一致）
          handle401Error();
          
          const error = new Error(res.message || '未登录') as any;
          error.response = {
            status: 401,
            data: res
          };
          return Promise.reject(error);
        }
        
        // 其他状态码不跳转，只返回错误
        if (res.code !== 200) {
          const message = res.message || '请求失败';
          const error = new Error(message) as any;
          error.response = {
            status: response.status,
            data: res
          };
          return Promise.reject(error);
        }
        
        return res as any;
      },
      (error: any) => {
        // 处理 HTTP 错误
        if (error.response) {
          const status = error.response.status;
          
          // 只有401状态码才跳转登录
          if (status === 401 && !isPublicEndpoint(error.config?.url)) {
            // 处理401错误并跳转到登出接口（与退出登录逻辑一致）
            handle401Error();
          }
        } else if (error.request) {
          // 请求已发出但没有收到响应（可能是网络问题）
        } else {
          // 请求配置错误
        }
        
        return Promise.reject(error);
      }
    );
  }

  request<T = any>(config: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.instance.request<any, ApiResponse<T>>(config);
  }

  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.instance.get<any, ApiResponse<T>>(url, config);
  }

  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.instance.post<any, ApiResponse<T>>(url, data, config);
  }

  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.instance.put<any, ApiResponse<T>>(url, data, config);
  }

  patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.instance.patch<any, ApiResponse<T>>(url, data, config);
  }

  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.instance.delete<any, ApiResponse<T>>(url, config);
  }

  upload<T = any>(url: string, file: File, fieldName = 'file', config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const formData = new FormData();
    formData.append(fieldName, file);
    return this.instance.post(url, formData, {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config?.headers,
      }
    });
  }
}

export default new Request(config);
