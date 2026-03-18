import request from '../services/request';

/**
 * 后端返回的课件实体
 */
export interface Courseware {
  id: number;
  enterpriseId: number;
  directoryId: number | null;
  directoryName?: string | null; // 目录名称（后端填充的临时字段）
  chapterTitle: string;
  fileTitle: string;
  description: string | null;
  filePath: string;
  fileType: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 创建课件
 * @param data 课件数据
 * @returns Promise<ApiResponse<Courseware>>
 */
export interface CreateCoursewareData {
  enterpriseId: number;
  enterpriseName?: string;
  createNewDirectory?: boolean;
  directoryId?: number;
  directoryName?: string;
  chapterTitle: string;
  fileTitle: string;
  description?: string;
  filePath: string;
  fileType: string;
}

export function createCourseware(data: CreateCoursewareData) {
  return request.post('/coursewares', data);
}

/**
 * 获取课件列表
 * @param params 查询参数
 * @returns Promise<ApiResponse<Courseware[]>>
 */
export interface GetCoursewaresParams {
  enterpriseId?: number;
  directoryId?: number;
}

export function getCoursewares(params?: GetCoursewaresParams) {
  return request.get<Courseware[]>('/coursewares', {
    params,
  });
}

/**
 * 目录DTO（用于目录列表）
 */
export interface DirectoryDTO {
  id: number;
  directoryName: string;
}

/**
 * 获取目录列表
 * @param enterpriseId 企业ID
 * @returns Promise<ApiResponse<DirectoryDTO[]>>
 */
export function getDirectories(enterpriseId: number) {
  return request.get<DirectoryDTO[]>('/coursewares/directories', {
    params: { enterpriseId },
  });
}

/**
 * 更新课件
 * @param id 课件ID
 * @param data 课件数据
 * @returns Promise<ApiResponse<Courseware>>
 */
export interface UpdateCoursewareData {
  enterpriseName?: string;
  chapterTitle?: string;
  fileTitle?: string;
  description?: string;
  filePath?: string;
  fileType?: string;
  directoryId?: number;
}

export function updateCourseware(id: number, data: UpdateCoursewareData) {
  return request.put<Courseware>(`/coursewares/${id}`, data);
}

/**
 * 删除课件（使用新接口）
 * @param id 课件文件ID
 * @returns Promise<ApiResponse<void>>
 */
export function deleteCourseware(id: number) {
  return request.delete(`/courseware-files/${id}`);
}

/**
 * 搜索课件（根据目录名称或章节名称）
 * @param params 搜索参数
 * @returns Promise<ApiResponse<Courseware[]>>
 */
export interface SearchCoursewaresParams {
  enterpriseId: number;
  search: string;
}

export function searchCoursewares(params: SearchCoursewaresParams) {
  return request.get<Courseware[]>('/coursewares/search', {
    params,
  });
}

/**
 * 删除目录（使用新接口）
 * @param id 课程章节ID（目录ID）
 * @returns Promise<ApiResponse<void>>
 * 删除目录时，会同时删除该目录下的所有章节和课件
 */
export function deleteDirectory(id: number) {
  return request.delete(`/course-chapters/${id}`);
}

/**
 * 课程章节实体（对应后端 CourseChapter）
 */
export interface CourseChapter {
  id: number;
  enterpriseId: number;
  name: string;
  pid: number;
  type: number; // 0-课程，1-章节目录
  sortOrder: number;
  description?: string;
  requireExam?: number | null; // 是否需要考试：NULL-未设置/不需要考试（默认），0-不需要考试，1-需要考试
  examId?: number | null; // 关联的考试ID（关联wcu_exams表的id），当requireExam=1时可选关联
  createdAt: string;
  updatedAt: string;
}

/**
 * 课件文件实体（对应后端 CoursewareFile）
 */
export interface CoursewareFile {
  id: number;
  courseChapterId: number;
  fileName: string;
  fileType: string;
  fileUrl: string;
  fileSize: number;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 获取课程章节列表
 * @param params 查询参数
 * @returns Promise<ApiResponse<CourseChapter[]>>
 */
export interface GetCourseChaptersParams {
  enterpriseId?: number;
  type?: number; // 0-课程，1-章节目录
  pid?: number; // 父级ID
}

export function getCourseChapters(params?: GetCourseChaptersParams) {
  return request.get<CourseChapter[]>('/course-chapters', {
    params,
  });
}

/**
 * 获取课件文件列表
 * @param courseChapterId 课程章节ID
 * @returns Promise<ApiResponse<CoursewareFile[]>>
 */
export function getCoursewareFiles(courseChapterId: number) {
  return request.get<CoursewareFile[]>('/courseware-files', {
    params: { courseChapterId },
  });
}

/**
 * 课程视频实体（对应后端 CourseVideo）
 */
export interface CourseVideo {
  id: number;
  courseChapterId: number;
  videoName: string;
  videoType: string;
  videoUrl: string;
  duration?: string;
  fileSize?: number;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 获取课程视频列表
 * @param courseChapterId 课程章节ID
 * @returns Promise<ApiResponse<CourseVideo[]>>
 */
export function getCourseVideos(courseChapterId: number) {
  return request.get<CourseVideo[]>('/course-videos', {
    params: { courseChapterId },
  });
}

