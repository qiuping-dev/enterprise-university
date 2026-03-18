import request from '../services/request';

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
 * 创建课件文件
 * @param data 课件文件数据
 * @returns Promise<ApiResponse<CoursewareFile>>
 */
export interface CreateCoursewareFileData {
  courseChapterId: number;
  fileName: string;
  fileType: string;
  fileUrl: string;
  fileSize: number;
  description?: string;
}

export function createCoursewareFile(data: CreateCoursewareFileData) {
  return request.post<CoursewareFile>('/courseware-files', data);
}

/**
 * 更新课件文件
 * @param id 课件文件ID
 * @param data 课件文件数据
 * @returns Promise<ApiResponse<CoursewareFile>>
 */
export interface UpdateCoursewareFileData {
  courseChapterId?: number;
  fileName?: string;
  fileType?: string;
  fileUrl?: string;
  fileSize?: number;
  description?: string;
}

export function updateCoursewareFile(id: number, data: UpdateCoursewareFileData) {
  return request.put<CoursewareFile>(`/courseware-files/${id}`, data);
}

/**
 * 根据ID查询课件文件
 * @param id 课件文件ID
 * @returns Promise<ApiResponse<CoursewareFile>>
 */
export function getCoursewareFile(id: number) {
  return request.get<CoursewareFile>(`/courseware-files/${id}`);
}

/**
 * 根据课程章节ID查询所有课件文件
 * @param courseChapterId 课程章节ID
 * @returns Promise<ApiResponse<CoursewareFile[]>>
 */
export function getCoursewareFilesByChapterId(courseChapterId: number) {
  return request.get<CoursewareFile[]>('/courseware-files', {
    params: { courseChapterId },
  });
}




















