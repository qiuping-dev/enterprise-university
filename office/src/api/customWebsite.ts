/**
 * 自定义网站配置 API
 */

import { appendLocaleParam } from './request';

// 根据环境自动选择 API 地址
// 开发环境：使用本地后端服务器（需要确保后端运行在 localhost:59999）
// 生产环境：使用远程 API 服务器
// 注意：后端 context-path 是 /api，所以 URL 需要包含 /api
const API_BASE_URL = import.meta.env.DEV 
  ? 'http://localhost:59999/api'  // 本地开发环境
  : 'https://api.wcu.corporate-advisory.cn/api';  // 生产环境

export interface CustomWebsiteConfig {
  id?: number;
  enterpriseId: number;
  routePath?: string;
  pageConfig: string; // JSON字符串
  version?: string;
  status: number; // 0=草稿, 1=已发布, 2=已归档
  description?: string;
  viewCount?: number;
  timestamp?: number;
  pageName?: string;
  pageType?: string; // 页面类型：'home' | 'official' | 'both'
  coverImage: string; // 封面图片URL
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  success?: boolean;
}

export interface PageResponse<T> {
  total: number;
  page: number;
  pageSize: number;
  list: T[];
}

/**
 * 获取已发布的网站配置列表
 * @param page 页码，从1开始
 * @param pageSize 每页大小
 * @returns Promise<PageResponse<CustomWebsiteConfig>>
 */
export async function getPublishedWebsiteConfigs(
  page: number = 1,
  pageSize: number = 10
): Promise<PageResponse<CustomWebsiteConfig>> {
  const url = appendLocaleParam(
    `${API_BASE_URL}/custom-website-configs?page=${page}&pageSize=${pageSize}&status=1`,
  );
  
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result: ApiResponse<PageResponse<CustomWebsiteConfig>> = await response.json();
    
    // 检查响应格式：可能 success 字段不存在，只检查 code === 200
    if (result.code === 200) {
      return result.data;
    }
    
    throw new Error(result.message || '获取网站配置失败');
  } catch (error) {
    throw error;
  }
}

/**
 * 根据路由路径获取网站配置
 * @param routePath 路由路径，如 "/home"
 * @returns Promise<CustomWebsiteConfig>
 */
export async function getWebsiteConfigByRoutePath(
  routePath: string
): Promise<CustomWebsiteConfig> {
  const url = appendLocaleParam(
    `${API_BASE_URL}/custom-website-configs/route?routePath=${encodeURIComponent(routePath)}`,
  );
  
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    const result: ApiResponse<CustomWebsiteConfig> = await response.json();
    
    // 处理 404 错误（未找到配置）
    if (response.status === 404 || result.code === 404) {
      const error = new Error(result.message || '未找到该路径对应的网站配置') as any;
      error.status = 404;
      error.code = 404;
      throw error;
    }
    
    // 处理其他 HTTP 错误
    if (!response.ok) {
      const error = new Error(result.message || `HTTP error! status: ${response.status}`) as any;
      error.status = response.status;
      error.code = result.code;
      throw error;
    }
    
    // 检查响应格式：可能 success 字段不存在，只检查 code === 200
    if (result.code === 200) {
      return result.data;
    }
    
    const error = new Error(result.message || '获取网站配置失败') as any;
    error.code = result.code;
    throw error;
  } catch (error) {
    throw error;
  }
}

