/**
 * 地区信息 API
 */

import { appendLocaleParam } from './request';

// 根据环境自动选择 API 地址
const API_BASE_URL = import.meta.env.DEV 
  ? 'http://localhost:59999/api'  // 本地开发环境
  : 'https://api.wcu.corporate-advisory.cn/api';  // 生产环境

export interface Region {
  id: number;
  name: string;
  nameEn?: string;
  pid?: number;
  level?: number;
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  success?: boolean;
}

/**
 * 获取地区列表
 * @param pid 父级ID，不传则获取国家列表
 * @param keyword 关键词搜索
 */
export async function getRegions(pid?: number, keyword?: string): Promise<Region[]> {
  const params = new URLSearchParams();
  if (pid !== undefined) {
    params.append('pid', pid.toString());
  }
  if (keyword) {
    params.append('keyword', keyword);
  }
  
  // 修复：使用正确的路径 /regions 而不是 /v1/region/list
  const url = appendLocaleParam(`${API_BASE_URL}/regions?${params.toString()}`);
  
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  const result: ApiResponse<Region[]> = await response.json();
  
  if (result.code === 200 && result.data) {
    return result.data;
  }
  
  return [];
}

/**
 * 获取地区详情
 * @param id 地区ID
 */
export async function getRegionInfo(id: number): Promise<ApiResponse<Region>> {
  // 修复：使用正确的路径 /regions/info/{id} 而不是 /v1/region/{id}
  const url = appendLocaleParam(`${API_BASE_URL}/regions/info/${id}`);
  
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  const result: ApiResponse<Region> = await response.json();
  
  return result;
}

