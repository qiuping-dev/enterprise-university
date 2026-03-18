import axios from 'axios';
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { STORAGE_KEYS } from '../constants/storage';

// 定义通用响应结构
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
  success?: boolean;
}

// 请求配置
// 根据环境选择baseURL
// 开发环境：使用 /api（通过 vite 代理到本地后端）
// 生产环境：使用完整的生产环境 URL
// 注意：后端context-path是/api，所以baseURL需要包含/api
const baseURL = import.meta.env.VITE_API_BASE_URL || 
  (import.meta.env.DEV ? '/api' : 'https://api.wcu.corporate-advisory.cn/api');

const config: AxiosRequestConfig = {
  baseURL,
  timeout: 10000,
  withCredentials: true, // 必须设置，用于携带session
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json', // 确保后端识别为API请求
  },
};

// 缓存项接口
interface CacheItem<T> {
  data: ApiResponse<T>;
  timestamp: number;
  expireTime: number; // 过期时间（毫秒）
}

class Request {
  private instance: AxiosInstance;
  // GET 请求缓存：key -> CacheItem
  private cacheMap = new Map<string, CacheItem<any>>();
  // 进行中的请求：key -> Promise（用于请求去重）
  private pendingRequests = new Map<string, Promise<any>>();
  // 默认缓存时间：5分钟
  private readonly DEFAULT_CACHE_TIME = 5 * 60 * 1000;

  constructor(config: AxiosRequestConfig) {
    this.instance = axios.create(config);

    // 请求拦截器
    this.instance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        // 登录接口不使用token，其他请求都需要token
        const url = config.url || '';
        const isLoginRequest = url.includes('/admin/login') || url.includes('/auth/admin/login');
        
        if (!isLoginRequest) {
          const token = localStorage.getItem(STORAGE_KEYS.ADMIN_TOKEN);
          if (token) {
            // 如果 token 已经包含 Bearer 前缀，则不再添加
            config.headers.Authorization = token.startsWith('Bearer ') 
              ? token 
              : `Bearer ${token}`;
          }
        }

        // 检测是否为 FormData，如果是则设置 multipart/form-data
        if (config.data instanceof FormData) {
          // FormData 会自动设置正确的 Content-Type 和 boundary
          // 删除手动设置的 Content-Type，让浏览器自动处理
          if (config.headers?.['Content-Type']) {
            delete config.headers['Content-Type'];
          }
        }

        return config;
      },
      (error: any) => {
        // 对请求错误做些什么
        return Promise.reject(error);
      }
    );

    // 响应拦截器
    this.instance.interceptors.response.use(
      (response: AxiosResponse) => {
        // 2xx 范围内的状态码都会触发该函数
        const res = response.data as ApiResponse;
        
        // 检查业务状态码401（后端可能返回业务层面的401）
        if (res.code === 401 || Number(res.code) === 401) {
          const error = new Error(res.message || '未登录') as any;
          error.response = {
            status: 401,
            data: res
          };
          return Promise.reject(error);
        }
        
        // 这里的 res.code 是后端返回的业务状态码
        // 根据实际后端约定调整状态码判断
        if (res.code !== undefined && res.code !== 200 && res.code !== 0) {
          const message = res.message || '请求失败';
          return Promise.reject(new Error(message));
        }
        
        // 修改 response.data 为 ApiResponse，然后返回整个 response
        // 这样既满足 axios 的类型要求，又能保持 ApiResponse 的结构
        response.data = res as any;
        return response;
      },
      (error: any) => {
        // 超出 2xx 范围的状态码都会触发该函数
        // 统一错误处理
        if (error.response) {
          const status = error.response.status;
          
          switch (status) {
            case 401:
              // 清除token并跳转到登录页
              localStorage.removeItem(STORAGE_KEYS.ADMIN_TOKEN);
              localStorage.removeItem(STORAGE_KEYS.ADMIN_USER);
              // 如果是浏览器环境，跳转到登录页
              if (typeof window !== 'undefined') {
                window.location.href = '/login';
              }
              break;
            case 403:
            case 404:
            case 500:
            default:
              break;
          }
        } else if (error.request) {
          // 请求已发出，但没有收到响应
        } else {
          // 发送请求时出了点问题
        }
        
        return Promise.reject(error);
      }
    );
  }

  /**
   * 生成请求的唯一 key
   * @param method 请求方法
   * @param url 请求URL
   * @param params 请求参数（GET 的 params 或 POST/PUT 的 data）
   * @returns 唯一 key
   */
  private generateCacheKey(method: string, url: string, params?: any): string {
    try {
      let paramsStr = '';
      if (params) {
        // 如果是字符串，直接使用
        if (typeof params === 'string') {
          paramsStr = params;
        }
        // 如果是对象，尝试序列化
        else if (typeof params === 'object') {
          // 对于 FormData 或 File 对象，使用特殊处理
          if (params instanceof FormData || params instanceof File) {
            paramsStr = String(params);
          } else {
            // 对普通对象进行序列化，确保相同参数生成相同 key
            const sortedKeys = Object.keys(params).sort();
            paramsStr = JSON.stringify(params, sortedKeys);
          }
        } else {
          paramsStr = String(params);
        }
      }
      return `${method}:${url}:${paramsStr}`;
    } catch (error) {
      // 如果序列化失败，使用字符串拼接
      return `${method}:${url}:${String(params)}`;
    }
  }

  /**
   * 检查缓存是否有效
   * @param cacheItem 缓存项
   * @returns 是否有效
   */
  private isCacheValid<T>(cacheItem: CacheItem<T> | undefined): boolean {
    if (!cacheItem) return false;
    return Date.now() < cacheItem.timestamp + cacheItem.expireTime;
  }

  /**
   * 清理过期缓存
   */
  private cleanExpiredCache(): void {
    const now = Date.now();
    for (const [key, cacheItem] of this.cacheMap.entries()) {
      if (now >= cacheItem.timestamp + cacheItem.expireTime) {
        this.cacheMap.delete(key);
      }
    }
  }

  /**
   * 清除指定 URL 的缓存（支持通配符）
   * @param urlPattern URL 模式，如 '/questions' 或 '/questions/*'
   */
  clearCache(urlPattern?: string): void {
    if (!urlPattern) {
      // 清除所有缓存
      this.cacheMap.clear();
      return;
    }

    // 清除匹配的缓存（匹配 GET 请求中包含该 URL 模式的缓存）
    for (const key of this.cacheMap.keys()) {
      // key 格式: "GET:/questions:{}" 或 "GET:/questions/123:{}"
      if (key.startsWith('GET:') && key.includes(urlPattern)) {
        this.cacheMap.delete(key);
      }
    }
  }

  // 封装常用方法
  request<T = any>(config: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.instance.request<any, AxiosResponse<ApiResponse<T>>>(config).then(res => res.data);
  }

  get<T = any>(url: string, params?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    // 生成缓存 key
    const cacheKey = this.generateCacheKey('GET', url, params);
    
    // 定期清理过期缓存（每100次请求清理一次）
    if (Math.random() < 0.01) {
      this.cleanExpiredCache();
    }

    // 检查缓存
    const cached = this.cacheMap.get(cacheKey);
    if (this.isCacheValid(cached)) {
      // 返回缓存数据
      return Promise.resolve(cached!.data);
    }

    // 检查是否有进行中的相同请求
    const pendingRequest = this.pendingRequests.get(cacheKey);
    if (pendingRequest) {
      // 返回进行中的请求 Promise
      return pendingRequest;
    }

    // 创建新请求
    const requestPromise = this.instance
      .get<any, AxiosResponse<ApiResponse<T>>>(url, { ...config, params })
      .then(res => {
        const response = res.data;
        // 缓存响应结果
        this.cacheMap.set(cacheKey, {
          data: response,
          timestamp: Date.now(),
          expireTime: this.DEFAULT_CACHE_TIME,
        });
        // 从进行中的请求中移除
        this.pendingRequests.delete(cacheKey);
        return response;
      })
      .catch(error => {
        // 请求失败，从进行中的请求中移除
        this.pendingRequests.delete(cacheKey);
        throw error;
      });

    // 保存进行中的请求
    this.pendingRequests.set(cacheKey, requestPromise);

    return requestPromise;
  }

  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    // 生成请求 key（用于去重）
    const requestKey = this.generateCacheKey('POST', url, data);
    
    // 检查是否有进行中的相同请求
    const pendingRequest = this.pendingRequests.get(requestKey);
    if (pendingRequest) {
      // 返回进行中的请求 Promise（请求去重）
      return pendingRequest;
    }

    // 创建新请求
    const requestPromise = this.instance
      .post<any, AxiosResponse<ApiResponse<T>>>(url, data, config)
      .then(res => {
        const response = res.data;
        // POST 请求成功后，清除相关 GET 缓存
        // 例如：POST /questions/save -> 清除 GET /questions 相关缓存
        // POST /questions -> 清除 GET /questions 相关缓存
        if (url.includes('/save') || url.includes('/create') || url.includes('/update')) {
          // 清除相关列表缓存
          const relatedUrl = url.replace(/\/save$/, '').replace(/\/create$/, '').replace(/\/update$/, '');
          this.clearCache(relatedUrl);
        } else {
          // 其他 POST 请求，清除该路径的 GET 缓存
          this.clearCache(url);
        }
        // 从进行中的请求中移除
        this.pendingRequests.delete(requestKey);
        return response;
      })
      .catch(error => {
        // 请求失败，从进行中的请求中移除
        this.pendingRequests.delete(requestKey);
        throw error;
      });

    // 保存进行中的请求
    this.pendingRequests.set(requestKey, requestPromise);

    return requestPromise;
  }

  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    // 生成请求 key（用于去重）
    const requestKey = this.generateCacheKey('PUT', url, data);
    
    // 检查是否有进行中的相同请求
    const pendingRequest = this.pendingRequests.get(requestKey);
    if (pendingRequest) {
      // 返回进行中的请求 Promise（请求去重）
      return pendingRequest;
    }

    // 创建新请求
    const requestPromise = this.instance
      .put<any, AxiosResponse<ApiResponse<T>>>(url, data, config)
      .then(res => {
        const response = res.data;
        // PUT 请求成功后，清除相关 GET 缓存
        // 例如：PUT /questions/123 -> 清除 GET /questions 和 GET /questions/123 相关缓存
        if (url.includes('/save') || url.includes('/update')) {
          const relatedUrl = url.replace(/\/save$/, '').replace(/\/update$/, '');
          this.clearCache(relatedUrl);
        } else {
          // 其他 PUT 请求，清除该路径及其父路径的 GET 缓存
          this.clearCache(url);
          // 如果是资源更新（如 /questions/123），也清除列表缓存
          const parts = url.split('/');
          if (parts.length > 2) {
            const listUrl = parts.slice(0, -1).join('/');
            this.clearCache(listUrl);
          }
        }
        // 从进行中的请求中移除
        this.pendingRequests.delete(requestKey);
        return response;
      })
      .catch(error => {
        // 请求失败，从进行中的请求中移除
        this.pendingRequests.delete(requestKey);
        throw error;
      });

    // 保存进行中的请求
    this.pendingRequests.set(requestKey, requestPromise);

    return requestPromise;
  }

  patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    // 生成请求 key（用于去重）
    const requestKey = this.generateCacheKey('PATCH', url, data);
    
    // 检查是否有进行中的相同请求
    const pendingRequest = this.pendingRequests.get(requestKey);
    if (pendingRequest) {
      // 返回进行中的请求 Promise（请求去重）
      return pendingRequest;
    }

    // 创建新请求
    const requestPromise = this.instance
      .patch<any, AxiosResponse<ApiResponse<T>>>(url, data, config)
      .then(res => {
        const response = res.data;
        // PATCH 请求成功后，清除相关 GET 缓存
        // 例如：PATCH /questions/123 -> 清除 GET /questions 和 GET /questions/123 相关缓存
        this.clearCache(url);
        // 如果是资源更新，也清除列表缓存
        const parts = url.split('/');
        if (parts.length > 2) {
          const listUrl = parts.slice(0, -1).join('/');
          this.clearCache(listUrl);
        }
        // 从进行中的请求中移除
        this.pendingRequests.delete(requestKey);
        return response;
      })
      .catch(error => {
        // 请求失败，从进行中的请求中移除
        this.pendingRequests.delete(requestKey);
        throw error;
      });

    // 保存进行中的请求
    this.pendingRequests.set(requestKey, requestPromise);

    return requestPromise;
  }

  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    // 生成请求 key（用于去重）
    const requestKey = this.generateCacheKey('DELETE', url, config?.params);
    
    // 检查是否有进行中的相同请求
    const pendingRequest = this.pendingRequests.get(requestKey);
    if (pendingRequest) {
      // 返回进行中的请求 Promise（请求去重）
      return pendingRequest;
    }

    // 创建新请求
    const requestPromise = this.instance
      .delete<any, AxiosResponse<ApiResponse<T>>>(url, config)
      .then(res => {
        const response = res.data;
        // DELETE 请求成功后，清除相关 GET 缓存
        // 例如：DELETE /questions/123 -> 清除 GET /questions 相关缓存
        const parts = url.split('/');
        if (parts.length > 2) {
          // 删除资源时，清除列表缓存
          const listUrl = parts.slice(0, -1).join('/');
          this.clearCache(listUrl);
        } else {
          // 删除列表时，清除该路径缓存
          this.clearCache(url);
        }
        // 从进行中的请求中移除
        this.pendingRequests.delete(requestKey);
        return response;
      })
      .catch(error => {
        // 请求失败，从进行中的请求中移除
        this.pendingRequests.delete(requestKey);
        throw error;
      });

    // 保存进行中的请求
    this.pendingRequests.set(requestKey, requestPromise);

    return requestPromise;
  }

  // 文件上传辅助方法
  upload<T = any>(
    url: string, 
    file: File, 
    fieldName = 'file', 
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    // 生成请求 key（用于去重）- 基于文件名称和大小
    const fileInfo = `${file.name}:${file.size}:${file.lastModified}`;
    const requestKey = this.generateCacheKey('UPLOAD', url, fileInfo);
    
    // 检查是否有进行中的相同请求
    const pendingRequest = this.pendingRequests.get(requestKey);
    if (pendingRequest) {
      // 返回进行中的请求 Promise（请求去重）
      return pendingRequest;
    }

    const formData = new FormData();
    formData.append(fieldName, file);
    
    // 创建新请求
    const requestPromise = this.instance
      .post<any, AxiosResponse<ApiResponse<T>>>(url, formData, {
        ...config,
        headers: {
          'Content-Type': 'multipart/form-data',
          ...config?.headers,
        },
      })
      .then(res => {
        const response = res.data;
        // 上传成功后，清除相关 GET 缓存
        const relatedUrl = url.split('/').slice(0, -1).join('/');
        this.clearCache(relatedUrl);
        // 从进行中的请求中移除
        this.pendingRequests.delete(requestKey);
        return response;
      })
      .catch(error => {
        // 请求失败，从进行中的请求中移除
        this.pendingRequests.delete(requestKey);
        throw error;
      });

    // 保存进行中的请求
    this.pendingRequests.set(requestKey, requestPromise);

    return requestPromise;
  }

  // 多文件上传
  uploadMultiple<T = any>(
    url: string,
    files: File[],
    fieldName = 'files',
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    // 生成请求 key（用于去重）- 基于文件列表信息
    const filesInfo = files.map(f => `${f.name}:${f.size}:${f.lastModified}`).join(',');
    const requestKey = this.generateCacheKey('UPLOAD_MULTIPLE', url, filesInfo);
    
    // 检查是否有进行中的相同请求
    const pendingRequest = this.pendingRequests.get(requestKey);
    if (pendingRequest) {
      // 返回进行中的请求 Promise（请求去重）
      return pendingRequest;
    }

    const formData = new FormData();
    files.forEach((file) => {
      formData.append(fieldName, file);
    });
    
    // 创建新请求
    const requestPromise = this.instance
      .post<any, AxiosResponse<ApiResponse<T>>>(url, formData, {
        ...config,
        headers: {
          'Content-Type': 'multipart/form-data',
          ...config?.headers,
        },
      })
      .then(res => {
        const response = res.data;
        // 上传成功后，清除相关 GET 缓存
        const relatedUrl = url.split('/').slice(0, -1).join('/');
        this.clearCache(relatedUrl);
        // 从进行中的请求中移除
        this.pendingRequests.delete(requestKey);
        return response;
      })
      .catch(error => {
        // 请求失败，从进行中的请求中移除
        this.pendingRequests.delete(requestKey);
        throw error;
      });

    // 保存进行中的请求
    this.pendingRequests.set(requestKey, requestPromise);

    return requestPromise;
  }
}

export default new Request(config);

