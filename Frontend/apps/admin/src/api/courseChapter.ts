import request from '../services/request';
import type { ApiResponse } from './types';

/**
 * 课程章节实体
 */
export interface CourseChapter {
  id: number;
  enterpriseId: number;
  name: string;
  pid: number; // 父级ID，0表示顶级目录
  type: number; // 0-课程（目录），1-章节目录
  sortOrder: number;
  description?: string | null;
  requireRegistration?: number | null; // 是否需要报名：NULL-未设置/不报名（默认），0-不需要报名，1-需要报名
  registrationConfigId?: number | null; // 关联的报名配置ID
  requireExam?: number | null; // 是否需要考试：NULL-未设置/不需要考试（默认），0-不需要考试，1-需要考试
  examId?: number | null; // 关联的考试ID（关联wcu_exams表的id），当requireExam=1时可选关联
  createdAt: string;
  updatedAt: string;
}

/**
 * 获取目录列表（顶级目录，type=0）
 * @param enterpriseId 企业ID
 * @param enablePagination 是否启用分页，默认true
 * @returns Promise<ApiResponse<CourseChapter[]>>
 */
export const getDirectories = (
  enterpriseId: number,
  enablePagination?: boolean
): Promise<ApiResponse<CourseChapter[]>> => {
  const params: Record<string, any> = { enterpriseId };
  if (enablePagination !== undefined) {
    params.enablePagination = enablePagination;
  }
  return request.get<CourseChapter[]>('/course-chapters/directories', params);
};

/**
 * 根据父级ID获取子章节
 * @param pid 父级ID
 * @param enablePagination 是否启用分页，默认true
 * @returns Promise<ApiResponse<CourseChapter[]>>
 */
export const getChaptersByPid = (
  pid: number,
  enablePagination?: boolean
): Promise<ApiResponse<CourseChapter[]>> => {
  const params: Record<string, any> = { pid };
  if (enablePagination !== undefined) {
    params.enablePagination = enablePagination;
  }
  return request.get<CourseChapter[]>('/course-chapters', params);
};

/**
 * 根据企业ID和类型获取章节
 * @param enterpriseId 企业ID
 * @param type 类型（0-课程，1-章节）
 * @param enablePagination 是否启用分页，默认true
 * @returns Promise<ApiResponse<CourseChapter[]>>
 */
export const getChaptersByEnterpriseIdAndType = (
  enterpriseId: number,
  type: number,
  enablePagination?: boolean
): Promise<ApiResponse<CourseChapter[]>> => {
  const params: Record<string, any> = { enterpriseId, type };
  if (enablePagination !== undefined) {
    params.enablePagination = enablePagination;
  }
  return request.get<CourseChapter[]>('/course-chapters', params);
};

/**
 * 根据企业ID获取所有章节
 * @param enterpriseId 企业ID
 * @param enablePagination 是否启用分页，默认true
 * @returns Promise<ApiResponse<CourseChapter[]>>
 */
export const getChaptersByEnterpriseId = (
  enterpriseId: number,
  enablePagination?: boolean
): Promise<ApiResponse<CourseChapter[]>> => {
  const params: Record<string, any> = { enterpriseId };
  if (enablePagination !== undefined) {
    params.enablePagination = enablePagination;
  }
  return request.get<CourseChapter[]>('/course-chapters', params);
};

/**
 * 搜索章节（根据企业ID和关键词）
 * @param enterpriseId 企业ID
 * @param keyword 搜索关键词（可选），支持目录和章节名称的模糊搜索
 * @param enablePagination 是否启用分页，默认true
 * @returns Promise<ApiResponse<CourseChapter[]>>
 */
export const searchChapters = (
  enterpriseId: number,
  keyword?: string,
  enablePagination?: boolean
): Promise<ApiResponse<CourseChapter[]>> => {
  const params: Record<string, any> = { enterpriseId };
  if (keyword) {
    params.keyword = keyword;
  }
  if (enablePagination !== undefined) {
    params.enablePagination = enablePagination;
  }
  return request.get<CourseChapter[]>('/course-chapters/search', params);
};

/**
 * 创建课程章节
 * @param courseChapter 章节数据
 * @returns Promise<ApiResponse<CourseChapter>>
 */
export const createCourseChapter = (courseChapter: {
  enterpriseId: number;
  name: string;
  pid: number; // 父级ID，0表示顶级目录
  type: number; // 0-课程（目录），1-章节目录
  sortOrder?: number;
  description?: string;
}): Promise<ApiResponse<CourseChapter>> => {
  return request.post<CourseChapter>('/course-chapters', courseChapter);
};

/**
 * 更新课程章节
 * @param id 章节ID
 * @param courseChapter 章节数据
 * @returns Promise<ApiResponse<CourseChapter>>
 */
export const updateCourseChapter = (
  id: number,
  courseChapter: Partial<CourseChapter>
): Promise<ApiResponse<CourseChapter>> => {
  return request.put<CourseChapter>(`/course-chapters/${id}`, courseChapter);
};

/**
 * 删除课程章节
 * @param id 章节ID
 * @returns Promise<ApiResponse<void>>
 */
export const deleteCourseChapter = (id: number): Promise<ApiResponse<void>> => {
  return request.delete<void>(`/course-chapters/${id}`);
};

/**
 * 根据ID获取课程章节
 * @param id 章节ID
 * @returns Promise<ApiResponse<CourseChapter>>
 */
export const getCourseChapterById = (id: number): Promise<ApiResponse<CourseChapter>> => {
  return request.get<CourseChapter>(`/course-chapters/${id}`);
};

/**
 * 更新课程章节的考试配置
 * @param id 章节ID
 * @param data 考试配置数据
 * @returns Promise<ApiResponse<CourseChapter>>
 */
export interface UpdateExamConfigData {
  requireExam?: number | null; // 是否需要考试：NULL-未设置/不需要考试（默认），0-不需要考试，1-需要考试
  examId?: number | null; // 关联的考试ID（可选），当requireExam=1时可选关联
}

export const updateExamConfig = (
  id: number,
  data: UpdateExamConfigData
): Promise<ApiResponse<CourseChapter>> => {
  return request.patch<CourseChapter>(`/course-chapters/${id}/exam-config`, data);
};

