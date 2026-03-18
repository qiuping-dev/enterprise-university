import request from '../services/request';
import type { ApiResponse } from './types';

/**
 * 课件文件实体
 */
export interface CoursewareFile {
  id: number;
  courseChapterId: number;
  fileName: string;
  fileType: string;
  fileUrl: string;
  fileSize: number;
  description?: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * 根据课程章节ID查询所有课件文件
 * @param courseChapterId 课程章节ID
 * @param enablePagination 是否启用分页，默认true
 * @returns Promise<ApiResponse<CoursewareFile[]>>
 */
export const getCoursewareFilesByChapterId = (
  courseChapterId: number,
  enablePagination?: boolean
): Promise<ApiResponse<CoursewareFile[]>> => {
  const params: Record<string, any> = { courseChapterId };
  if (enablePagination !== undefined) {
    params.enablePagination = enablePagination;
  }
  return request.get<CoursewareFile[]>('/courseware-files', params);
};

/**
 * 根据多个课程章节ID批量查询课件文件
 * @param courseChapterIds 课程章节ID数组
 * @returns Promise<ApiResponse<CoursewareFile[]>>
 */
export const getCoursewareFilesByChapterIds = async (
  courseChapterIds: number[]
): Promise<CoursewareFile[]> => {
  const allFiles: CoursewareFile[] = [];
  for (const chapterId of courseChapterIds) {
    const response = await getCoursewareFilesByChapterId(chapterId);
    if (response.data) {
      allFiles.push(...response.data);
    }
  }
  return allFiles;
};




