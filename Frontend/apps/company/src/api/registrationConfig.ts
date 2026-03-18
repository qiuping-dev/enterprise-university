import request from '../services/request';

/**
 * 流程步骤类型
 */
export type ProcessStep = 'exam' | 'payment' | 'form';

/**
 * 流程顺序数组类型
 */
export type ProcessOrder = ProcessStep[];

/**
 * 报名配置接口响应数据结构
 */
export interface RegistrationConfigResponse {
  id: number;
  enterpriseId: number;
  configType: 'system' | 'course';
  name: string;
  enabled: number; // 1-启用，0-禁用
  fieldsConfig: string; // JSON字符串，存储FormField数组
  isPaid?: number; // 是否需要付费：1-是，0-否
  feeAmount?: number; // 付费金额（单位：元）
  isExam?: number; // 是否需要考试：1-是，0-否
  examId?: number; // 试卷ID
  processOrder?: string; // JSON字符串，存储流程顺序数组，如：["exam","payment"]
  backgroundImageUrl?: string; // 表单背景图URL
  createdAt: string;
  updatedAt: string;
}

/**
 * 保存报名配置请求数据结构
 */
export interface SaveRegistrationConfigRequest {
  id?: number; // 配置ID（更新时必填，新增时不传）
  configType: 'system' | 'course';
  name: string;
  enabled: number; // 1-启用，0-禁用
  fieldsConfig: string; // JSON字符串
  isPaid?: number; // 是否需要付费：1-是，0-否
  feeAmount?: number; // 付费金额（单位：元）
  isExam?: number; // 是否需要考试：1-是，0-否
  examId?: number; // 试卷ID
  processOrder?: string; // JSON字符串，存储流程顺序数组
  backgroundImageUrl?: string; // 表单背景图URL
  courseChapterId?: number; // 关联的课程章节ID（仅course类型配置使用，向后兼容）
  courseChapterIds?: number[]; // 关联的课程章节ID列表（仅course类型配置使用，支持多个）
}

/**
 * 课程章节信息
 */
export interface CourseChapterInfo {
  id: number;
  enterpriseId: number;
  name: string;
  pid: number;
  type: number;
  sortOrder: number;
  description?: string | null;
  requireRegistration?: number | null;
  registrationConfigId?: number | null;
  requireExam?: number | null;
  examId?: number | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * 配置与课程章节关联信息
 */
export interface RegistrationConfigWithChapterInfo {
  config: RegistrationConfigResponse;
  chapters: CourseChapterInfo[];
  chapterCount: number;
}

/**
 * 获取报名配置
 * @param configType 配置类型：system-系统报名，course-课程报名
 * @returns Promise<ApiResponse<RegistrationConfigResponse>>
 */
export function getRegistrationConfig(configType: 'system' | 'course') {
  return request.get<RegistrationConfigResponse>(`/v1/registration-config/${configType}`);
}

/**
 * 根据配置ID获取报名配置
 * @param configId 配置ID
 * @returns Promise<ApiResponse<RegistrationConfigResponse>>
 */
export function getRegistrationConfigById(configId: number) {
  return request.get<RegistrationConfigResponse>(`/v1/registration-config/id/${configId}`);
}

/**
 * 保存报名配置
 * @param data 配置数据
 * @returns Promise<ApiResponse<RegistrationConfigResponse>>
 */
export function saveRegistrationConfig(data: SaveRegistrationConfigRequest) {
  return request.post<RegistrationConfigResponse>('/v1/registration-config/save', data);
}

/**
 * 获取课程报名配置列表
 * @returns Promise<ApiResponse<RegistrationConfigWithChapterInfo[]>>
 */
export function getCourseConfigList() {
  return request.get<RegistrationConfigWithChapterInfo[]>('/v1/registration-config/course/list');
}

/**
 * 删除报名配置
 * @param configId 配置ID
 * @returns Promise<ApiResponse<void>>
 */
export function deleteRegistrationConfig(configId: number) {
  return request.delete<void>(`/v1/registration-config/${configId}`);
}



