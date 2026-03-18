import request from '../services/request';
import type { RegistrationRecord } from '../pages/RegistrationReview/types';

/**
 * 查询报名记录列表请求参数
 */
export interface GetRegistrationRecordsParams {
  enterpriseId?: number;
  configId?: number;
  configType?: 'system' | 'course';
  userId?: number;
  name?: string; // 姓名（模糊搜索）
  phone?: string; // 手机号（模糊搜索）
  email?: string; // 邮箱（模糊搜索）
  status?: number; // 状态：0-待审核，1-已通过，2-已拒绝
  page?: number; // 页码，从1开始（默认1）
  pageSize?: number; // 每页数量（默认10）
  enablePagination?: boolean; // 是否启用分页（默认true）
}

/**
 * 分页响应数据结构
 */
export interface PaginatedResponse<T> {
  total: number;
  page: number;
  pageSize: number;
  list: T[];
}

/**
 * API响应数据结构（后端返回的是驼峰命名）
 */
interface ApiRegistrationRecord {
  id: number;
  enterpriseId: number;
  configId: number;
  configType: string;
  userId: number;
  name: string | null;
  phone: string | null;
  email: string | null;
  addressProvinceId: number | null;
  addressCityId: number | null;
  addressDistrictId: number | null;
  addressStreetId: number | null;
  addressDetail: string | null;
  addressFull: string | null;
  formData: string | null; // JSON字符串
  status: number;
  reviewComment: string | null;
  reviewTime: string | null;
  createdAt: string;
  updatedAt: string;
  courseName?: string | null; // 课程名称（课程报名时使用）
  enterpriseName?: string | null; // 企业名称（系统报名时使用）
}

/**
 * 将API响应转换为前端使用的格式
 */
function convertApiRecordToRecord(apiRecord: ApiRegistrationRecord): RegistrationRecord {
  // 解析formData JSON字符串
  let formData: Record<string, any> | null = null;
  if (apiRecord.formData) {
    try {
      formData = JSON.parse(apiRecord.formData);
    } catch (e) {
      formData = null;
    }
  }

  return {
    id: apiRecord.id,
    enterprise_id: apiRecord.enterpriseId,
    config_id: apiRecord.configId,
    config_type: apiRecord.configType,
    user_id: apiRecord.userId,
    name: apiRecord.name,
    phone: apiRecord.phone,
    email: apiRecord.email,
    address_province_id: apiRecord.addressProvinceId,
    address_city_id: apiRecord.addressCityId,
    address_district_id: apiRecord.addressDistrictId,
    address_street_id: apiRecord.addressStreetId,
    address_detail: apiRecord.addressDetail,
    address_full: apiRecord.addressFull,
    form_data: formData,
    status: apiRecord.status as any,
    review_comment: apiRecord.reviewComment,
    review_time: apiRecord.reviewTime,
    created_at: apiRecord.createdAt,
    updated_at: apiRecord.updatedAt,
    course_name: apiRecord.courseName || null,
    enterprise_name: apiRecord.enterpriseName || null,
  };
}

/**
 * 查询报名记录列表
 * @param params 查询参数
 * @returns Promise<RegistrationRecord[]> 或 Promise<PaginatedResponse<RegistrationRecord>>
 */
export async function getRegistrationRecords(
  params: GetRegistrationRecordsParams = {}
): Promise<RegistrationRecord[] | PaginatedResponse<RegistrationRecord>> {
  const {
    enablePagination = true,
    page = 1,
    pageSize = 10,
    ...restParams
  } = params;

  const queryParams: Record<string, any> = {
    ...restParams,
  };

  if (enablePagination) {
    queryParams.page = page;
    queryParams.pageSize = pageSize;
  } else {
    queryParams.enablePagination = false;
  }

  const response = await request.get<ApiRegistrationRecord[] | PaginatedResponse<ApiRegistrationRecord>>(
    '/v1/registration-record/list',
    { params: queryParams }
  );

  const data = response.data;

  // 判断是分页还是非分页响应
  if (enablePagination && data && typeof data === 'object' && 'list' in data) {
    // 分页响应
    const paginatedData = data as PaginatedResponse<ApiRegistrationRecord>;
    return {
      total: paginatedData.total,
      page: paginatedData.page,
      pageSize: paginatedData.pageSize,
      list: paginatedData.list.map(convertApiRecordToRecord),
    };
  } else {
    // 非分页响应
    const list = Array.isArray(data) ? data : [];
    return list.map(convertApiRecordToRecord);
  }
}

/**
 * 获取报名记录详情
 * @param id 报名记录ID
 * @returns Promise<RegistrationRecord>
 */
export async function getRegistrationRecord(id: number): Promise<RegistrationRecord> {
  const response = await request.get<ApiRegistrationRecord>(`/v1/registration-record/${id}`);
  return convertApiRecordToRecord(response.data);
}

/**
 * 更新报名记录请求参数
 */
export interface UpdateRegistrationRecordParams {
  id: number;
  status?: number; // 状态：0-待审核，1-已通过，2-已拒绝
  reviewComment?: string; // 审核意见
  name?: string;
  phone?: string;
  email?: string;
  addressProvinceId?: number;
  addressCityId?: number;
  addressDistrictId?: number;
  addressStreetId?: number;
  addressDetail?: string;
  addressFull?: string;
  formData?: string;
}

/**
 * 更新报名记录
 * @param params 更新参数
 * @returns Promise<RegistrationRecord>
 */
export async function updateRegistrationRecord(
  params: UpdateRegistrationRecordParams
): Promise<RegistrationRecord> {
  const response = await request.post<ApiRegistrationRecord>('/v1/registration-record/update', params);
  return convertApiRecordToRecord(response.data);
}













