import request from '../services/request';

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
 * 创建课程章节
 * @param data 章节数据
 * @returns Promise<ApiResponse<CourseChapter>>
 */
export interface CreateCourseChapterData {
  enterpriseId: number;
  name: string;
  pid?: number; // 默认为0（顶级目录）
  type?: number; // 0-课程，1-章节，默认为0
  sortOrder?: number;
  description?: string;
}

export function createCourseChapter(data: CreateCourseChapterData) {
  return request.post<CourseChapter>('/course-chapters', data);
}

/**
 * 更新课程章节
 * @param id 章节ID
 * @param data 章节数据
 * @returns Promise<ApiResponse<CourseChapter>>
 */
export interface UpdateCourseChapterData {
  name?: string;
  pid?: number;
  type?: number;
  sortOrder?: number;
  description?: string;
  requireRegistration?: number | null;
  registrationConfigId?: number | null;
  requireExam?: number | null;
  examId?: number | null;
}

export function updateCourseChapter(id: number, data: UpdateCourseChapterData) {
  return request.put<CourseChapter>(`/course-chapters/${id}`, data);
}

/**
 * 根据ID查询课程章节
 * @param id 章节ID
 * @returns Promise<ApiResponse<CourseChapter>>
 */
export function getCourseChapter(id: number) {
  return request.get<CourseChapter>(`/course-chapters/${id}`);
}

/**
 * 获取目录列表（顶级目录，type=0）
 * @param enterpriseId 企业ID
 * @returns Promise<ApiResponse<CourseChapter[]>>
 */
export function getDirectories(enterpriseId: number) {
  return request.get<CourseChapter[]>('/course-chapters/directories', {
    params: { enterpriseId },
  });
}

/**
 * 根据父级ID获取子章节
 * @param pid 父级ID
 * @returns Promise<ApiResponse<CourseChapter[]>>
 */
export function getChaptersByPid(pid: number) {
  return request.get<CourseChapter[]>('/course-chapters', {
    params: { pid },
  });
}

/**
 * 根据企业ID和类型获取章节
 * @param enterpriseId 企业ID
 * @param type 类型（0-课程，1-章节）
 * @returns Promise<ApiResponse<CourseChapter[]>>
 */
export function getChaptersByEnterpriseIdAndType(enterpriseId: number, type: number) {
  return request.get<CourseChapter[]>('/course-chapters', {
    params: { enterpriseId, type },
  });
}

/**
 * 根据企业ID获取所有章节
 * @param enterpriseId 企业ID
 * @returns Promise<ApiResponse<CourseChapter[]>>
 */
export function getChaptersByEnterpriseId(enterpriseId: number) {
  return request.get<CourseChapter[]>('/course-chapters', {
    params: { enterpriseId },
  });
}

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

export function updateExamConfig(id: number, data: UpdateExamConfigData) {
  return request.patch<CourseChapter>(`/course-chapters/${id}/exam-config`, data);
}

/**
 * 根据报名配置ID查找关联的课程章节
 * @param registrationConfigId 报名配置ID
 * @param enterpriseId 企业ID
 * @returns Promise<ApiResponse<CourseChapter | null>>
 */
export async function getCourseChapterByRegistrationConfigId(
  registrationConfigId: number,
  enterpriseId: number
): Promise<CourseChapter | null> {
  try {
    // 获取所有课程章节，然后查找匹配的
    const response = await getChaptersByEnterpriseId(enterpriseId);
    const chapters = response.data || [];
    const matched = chapters.find(ch => ch.registrationConfigId === registrationConfigId);
    return matched || null;
  } catch (error) {
    return null;
  }
}












