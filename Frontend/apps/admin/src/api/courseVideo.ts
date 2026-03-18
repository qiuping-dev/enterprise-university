import request from '../services/request';
import type { ApiResponse } from './types';

/**
 * 课程视频实体
 */
export interface CourseVideo {
  id?: number;
  courseChapterId: number;
  videoName: string;
  videoType: string; // MP4, AVI等
  videoUrl: string;
  duration?: string; // 格式：HH:MM:SS 或 MM:SS
  fileSize?: number; // 文件大小（字节）
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * 创建课程视频
 * @param courseVideo 视频数据
 * @returns Promise<ApiResponse<CourseVideo>>
 */
export const createCourseVideo = (courseVideo: CourseVideo): Promise<ApiResponse<CourseVideo>> => {
  return request.post<CourseVideo>('/course-videos', courseVideo);
};

/**
 * 更新课程视频
 * @param id 视频ID
 * @param courseVideo 视频数据
 * @returns Promise<ApiResponse<CourseVideo>>
 */
export const updateCourseVideo = (id: number, courseVideo: Partial<CourseVideo>): Promise<ApiResponse<CourseVideo>> => {
  return request.put<CourseVideo>(`/course-videos/${id}`, courseVideo);
};

/**
 * 根据ID查询课程视频
 * @param id 视频ID
 * @returns Promise<ApiResponse<CourseVideo>>
 */
export const getCourseVideoById = (id: number): Promise<ApiResponse<CourseVideo>> => {
  return request.get<CourseVideo>(`/course-videos/${id}`);
};

/**
 * 根据课程章节ID查询所有视频
 * @param courseChapterId 课程章节ID
 * @param enablePagination 是否启用分页，默认true
 * @returns Promise<ApiResponse<CourseVideo[]>>
 */
export const getCourseVideosByChapterId = (
  courseChapterId: number,
  enablePagination?: boolean
): Promise<ApiResponse<CourseVideo[]>> => {
  const params: Record<string, any> = { courseChapterId };
  if (enablePagination !== undefined) {
    params.enablePagination = enablePagination;
  }
  return request.get<CourseVideo[]>('/course-videos', params);
};

/**
 * 删除课程视频
 * @param id 视频ID
 * @returns Promise<ApiResponse<void>>
 */
export const deleteCourseVideo = (id: number): Promise<ApiResponse<void>> => {
  return request.delete<void>(`/course-videos/${id}`);
};

