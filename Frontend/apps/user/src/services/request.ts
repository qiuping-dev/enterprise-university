import axios from 'axios';
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { Notifications } from '@mantine/notifications';
import { redirectToAiPlusLogin } from '../utils/aiplus';

// 定义通用响应结构
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
  success?: boolean;
}

// 根据环境选择baseURL
// 开发环境：使用 /api（通过 vite 代理到本地后端）
// 生产环境：使用完整的生产环境 URL
// 注意：后端context-path是/api，所以baseURL需要包含/api
const baseURL = import.meta.env.VITE_API_BASE_URL || 
  (import.meta.env.DEV ? '/api' : 'https://api.wcu.corporate-advisory.cn/api');

let isRedirecting = false;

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

// 错误通知函数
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

function clearUserAuthStorage() {
  localStorage.removeItem('user_token');
  localStorage.removeItem('user_user');
  localStorage.removeItem('user_userId');
  localStorage.removeItem('user_type_db');
}

function isLogoutInProgress(): boolean {
  return sessionStorage.getItem('user_logout_in_progress') === '1';
}

class Request {
  private instance: AxiosInstance;

  constructor(config: AxiosRequestConfig) {
    this.instance = axios.create(config);

    // 请求拦截器
    this.instance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('user_token');
        if (token && config.headers) {
          config.headers.Authorization = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
        }

        if (config.headers) {
          const userId = localStorage.getItem('user_userId');
          if (userId) {
            config.headers['X-User-Id'] = userId;
          }
        }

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
        if (res.code === 401 || Number(res.code) === 401) {
          if (isLogoutInProgress()) {
            const error = new Error(res.message || '退出中') as any;
            error.response = {
              status: 401,
              data: res
            };
            return Promise.reject(error);
          }
          const requestUrl = response.config?.url || '';
          if (requestUrl && requestUrl.includes('/auth/current-user')) {
            const error = new Error(res.message || '未登录') as any;
            error.response = {
              status: 401,
              data: res
            };
            return Promise.reject(error);
          }

          if (isRedirecting) {
            const error = new Error(res.message || '未登录') as any;
            error.response = {
              status: 401,
              data: res
            };
            return Promise.reject(error);
          }

          isRedirecting = true;
          clearUserAuthStorage();
          showUniqueErrorNotification(
            'auth',
            '认证失败',
            '登录已过期，正在跳转...',
            { autoClose: 2000 }
          );
          setTimeout(() => {
            redirectToAiPlusLogin({
              app: 'user',
              redirectUrl: window.location.href,
            });
          }, 500);

          const error = new Error(res.message || '未登录') as any;
          error.response = {
            status: 401,
            data: res
          };
          return Promise.reject(error);
        }
        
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
      async (error: any) => {
        if (error.response) {
          const status = error.response.status;
          if (status === 401) {
            if (isLogoutInProgress()) {
              return Promise.reject(error);
            }
            if (error.config?.url && error.config.url.includes('/auth/current-user')) {
              return Promise.reject(error);
            }
            if (isRedirecting) {
              return Promise.reject(error);
            }
            isRedirecting = true;
            clearUserAuthStorage();
            showUniqueErrorNotification(
              'auth',
              '认证失败',
              '登录已过期，正在跳转...',
              { autoClose: 2000 }
            );
            setTimeout(() => {
              redirectToAiPlusLogin({
                app: 'user',
                redirectUrl: window.location.href,
              });
            }, 500);
          }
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

  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.instance.delete<any, ApiResponse<T>>(url, config);
  }

  patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.instance.patch<any, ApiResponse<T>>(url, data, config);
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


