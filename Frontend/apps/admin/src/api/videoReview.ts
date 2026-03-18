/**
 * 视频审核相关接口
 */

import request from '../services/request';
import type { ApiResponse, PageResponse } from './types';

/**
 * 视频信息接口（扩展了审核相关字段）
 */
export interface VideoReview {
  id: number;
  videoName: string;
  videoType: string;
  videoUrl: string;
  duration?: string;
  fileSize?: number;
  description?: string;
  enterpriseId: number;
  teacherId: number;
  videoCategory?: string; // course/independent/guest_speech
  tags?: string;
  status: 'pending' | 'published' | 'offline';
  isIndependent?: boolean;
  courseChapterId?: number;
  eventName?: string;
  eventTheme?: string;
  eventDate?: string;
  eventLocation?: string;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * 获取待审核视频列表参数
 */
export interface GetPendingVideosParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  enterpriseId?: number;
  teacherId?: number;
  videoCategory?: string;
}

/**
 * 获取所有视频列表参数
 */
export interface GetAllVideosParams {
  status?: 'pending' | 'published' | 'offline';
  page?: number;
  pageSize?: number;
  keyword?: string;
  enterpriseId?: number;
  teacherId?: number;
  videoCategory?: string;
}

/**
 * 审核视频参数
 */
export interface ReviewVideoParams {
  action: 'approve' | 'reject' | 'offline';
  reason?: string;
}

/**
 * 批量审核视频参数
 */
export interface BatchReviewVideosParams {
  videoIds: number[];
  action: 'approve' | 'reject' | 'offline';
  reason?: string;
}

/**
 * 批量审核结果
 */
export interface BatchReviewResult {
  successCount: number;
  failCount: number;
  totalCount: number;
  errors?: string[];
}

/**
 * 获取待审核视频列表（管理员接口）
 */
export const getPendingVideos = (
  params?: GetPendingVideosParams
): Promise<ApiResponse<PageResponse<VideoReview>>> => {
  return request.get<PageResponse<VideoReview>>('/v1/admin/videos/pending', params);
};

/**
 * 获取所有视频列表（管理员接口，支持状态筛选）
 */
export const getAllVideos = (
  params?: GetAllVideosParams
): Promise<ApiResponse<PageResponse<VideoReview>>> => {
  return request.get<PageResponse<VideoReview>>('/v1/admin/videos', params);
};

/**
 * 获取视频详情（管理员接口）
 */
export const getVideoDetail = (
  id: number
): Promise<ApiResponse<VideoReview>> => {
  return request.get<VideoReview>(`/v1/admin/videos/${id}`);
};

/**
 * 审核视频（管理员接口）
 */
export const reviewVideo = (
  id: number,
  params: ReviewVideoParams
): Promise<ApiResponse<VideoReview>> => {
  return request.post<VideoReview>(`/v1/admin/videos/${id}/review`, params);
};

/**
 * 批量审核视频（管理员接口）
 */
export const batchReviewVideos = (
  params: BatchReviewVideosParams
): Promise<ApiResponse<BatchReviewResult>> => {
  return request.post<BatchReviewResult>('/v1/admin/videos/batch-review', params);
};
