/**
 * 课件相关接口
 */

import request from '../services/request';
import type { ApiResponse } from './types';

// 目录DTO
export interface DirectoryDTO {
  id: number;
  directoryName: string;
}

// 课件实体
export interface Courseware {
  id: number;
  enterpriseId: number;
  directoryId: number | null;
  chapterTitle: string;
  fileTitle: string;
  description: string | null;
  filePath: string;
  fileType: string;
  createdAt: string;
  updatedAt: string;
  directoryName?: string; // 非持久化字段，用于返回数据
}

/**
 * 获取目录列表
 * @param enterpriseId 企业ID
 * @param enablePagination 是否启用分页，默认true
 */
export const getDirectories = (
  enterpriseId: number,
  enablePagination?: boolean
): Promise<ApiResponse<DirectoryDTO[]>> => {
  const params: Record<string, any> = { enterpriseId };
  if (enablePagination !== undefined) {
    params.enablePagination = enablePagination;
  }
  return request.get<DirectoryDTO[]>('/coursewares/directories', params);
};

/**
 * 获取课件列表
 * @param enterpriseId 企业ID（可选）
 * @param directoryId 目录ID（可选）
 * @param enablePagination 是否启用分页，默认true
 */
export const getCoursewares = (
  enterpriseId?: number,
  directoryId?: number,
  enablePagination?: boolean
): Promise<ApiResponse<Courseware[]>> => {
  const params: Record<string, any> = {};
  if (enterpriseId) {
    params.enterpriseId = enterpriseId;
  }
  if (directoryId) {
    params.directoryId = directoryId;
  }
  if (enablePagination !== undefined) {
    params.enablePagination = enablePagination;
  }
  return request.get<Courseware[]>('/coursewares', params);
};

/**
 * 搜索课件
 * @param enterpriseId 企业ID
 * @param search 搜索关键词
 * @param enablePagination 是否启用分页，默认true
 */
export const searchCoursewares = (
  enterpriseId: number,
  search: string,
  enablePagination?: boolean
): Promise<ApiResponse<Courseware[]>> => {
  const params: Record<string, any> = { enterpriseId, search };
  if (enablePagination !== undefined) {
    params.enablePagination = enablePagination;
  }
  return request.get<Courseware[]>('/coursewares/search', params);
};

/**
 * 根据企业名称搜索课件
 * @param enterpriseName 企业名称
 * @param enablePagination 是否启用分页，默认true
 */
export const searchCoursewaresByEnterpriseName = (
  enterpriseName: string,
  enablePagination?: boolean
): Promise<ApiResponse<Courseware[]>> => {
  const params: Record<string, any> = { enterpriseName };
  if (enablePagination !== undefined) {
    params.enablePagination = enablePagination;
  }
  return request.get<Courseware[]>('/coursewares/search-by-enterprise-name', params);
};

