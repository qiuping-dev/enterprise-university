/**
 * 报名相关 API
 * 使用统一请求工具，自动携带 token
 */

import { request, get, post, API_BASE_URL, appendLocaleParam } from './request';

export interface FormField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'email' | 'phone' | 'select' | 'radio' | 'checkbox' | 'date' | 'textarea' | 'address' | 'country';
  required: boolean;
  placeholder?: string;
  options?: string[];
}

export interface RegistrationConfig {
  id: number;
  name: string;
  enabled: number;
  fieldsConfig: string; // JSON 字符串
  isPaid?: number;
  feeAmount?: number;
  isExam?: number; // 是否需要考试：1-是，0-否
  examId?: number; // 试卷ID
  processOrder?: string; // JSON字符串，存储流程顺序数组，如：["exam","payment"]
  configType: string;
  enterpriseId: number;
  backgroundImageUrl?: string; // 表单背景图URL
}

export interface RegistrationRecordRequest {
  configId: number;
  configType: string;
  userId?: number;
  name?: string;
  phone?: string;
  email?: string;
  addressProvinceId?: number;
  addressCityId?: number;
  addressDistrictId?: number;
  addressStreetId?: number;
  addressDetail?: string;
  addressFull?: string;
  formData?: string; // JSON 字符串
  status?: number;
  orderType?: number; // 支付类型：1=ICBC工行，2=微信，3=支付宝，默认1
  paymentMainId?: number; // 收款主体ID（可选，如果不提供则使用机构默认收款主体）
}

export interface PayInfo {
  paymentOrderId: number;
  outTradeNo: string;
  qrcode: string;
  msgId?: string;
  paymentStatus: number; // 0=未支付，1=已支付，2=已退款
}

export interface RegistrationRecordResponse {
  id: number;
  enterpriseId: number;
  configId: number;
  configType: string;
  userId: number;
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
  status: number;
  reviewComment?: string;
  reviewTime?: string;
  createdAt: string;
  updatedAt: string;
  isPaid: number;
  feeAmount?: number;
  payInfo?: PayInfo; // 支付信息对象（如果需要付费且有支付订单）
  // 以下字段保持向后兼容（扁平化格式）
  paymentOrderId?: number;
  outTradeNo?: string;
  qrcode?: string;
  msgId?: string;
  paymentStatus?: number; // 0=未支付，1=已支付，2=已退款
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  success?: boolean;
}

/**
 * 获取公开的报名配置（无需认证）
 * @param enterpriseId 企业ID
 * @param configType 报名类型：system-系统报名，course-课程报名
 */
export async function getPublicRegistrationConfig(
  enterpriseId: number,
  configType: 'system' | 'course'
): Promise<RegistrationConfig> {
  const url = appendLocaleParam(
    `${API_BASE_URL}/v1/registration-config/public/${configType}?enterpriseId=${enterpriseId}`,
  );
  
  // 公开接口，无需认证
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  const result: ApiResponse<RegistrationConfig> = await response.json();
  
  if (result.code === 200 && result.data) {
    return result.data;
  }
  
  const error = new Error(result.message || '获取报名配置失败') as any;
  error.response = {
    status: result.code === 404 ? 404 : 500,
    data: {
      code: result.code,
      message: result.message,
    },
  };
  throw error;
}

/**
 * 创建报名记录（需要认证）
 * @param data 报名记录数据
 */
export async function createRegistrationRecord(
  data: RegistrationRecordRequest
): Promise<RegistrationRecordResponse> {
  const result = await post<RegistrationRecordResponse>(
    '/v1/registration-record/create',
    data,
    { requireAuth: true }
  );
  
  if (result.code === 200 && result.data) {
    return result.data;
  }
  
  throw new Error(result.message || '创建报名记录失败');
}

/**
 * 根据邮箱查询报名记录（需要认证）
 * @param email 邮箱地址
 * @param configId 报名配置ID
 * @param configType 报名类型：system-系统报名，course-课程报名
 */
export async function getRegistrationRecordsByEmail(
  email: string,
  configId: number,
  configType: 'system' | 'course'
): Promise<RegistrationRecordResponse[]> {
  const result = await get<RegistrationRecordResponse[]>(
    `/v1/registration-record/list?email=${encodeURIComponent(email)}&configId=${configId}&configType=${configType}&enablePagination=false`,
    { requireAuth: true }
  );
  
  if (result.code === 200 && result.data) {
    return result.data;
  }
  
  return [];
}

/**
 * 获取报名记录详情（需要认证）
 * @param id 报名记录ID
 */
export async function getRegistrationRecord(
  id: number
): Promise<RegistrationRecordResponse> {
  const result = await get<RegistrationRecordResponse>(
    `/v1/registration-record/${id}`,
    { requireAuth: true }
  );
  
  if (result.code === 200 && result.data) {
    return result.data;
  }
  
  throw new Error(result.message || '获取报名记录失败');
}

/**
 * 为报名记录创建支付订单（需要认证，用于考试完成后支付场景）
 * @param id 报名记录ID
 * @param orderType 支付类型：1=ICBC工行，2=微信，3=支付宝，默认1
 * @param paymentMainId 收款主体ID（可选）
 */
export async function createPaymentForRecord(
  id: number,
  orderType?: number,
  paymentMainId?: number
): Promise<RegistrationRecordResponse> {
  const result = await post<RegistrationRecordResponse>(
    `/v1/registration-record/${id}/create-payment`,
    {
      orderType: orderType || 1,
      paymentMainId: paymentMainId,
    },
    { requireAuth: true }
  );
  
  if (result.code === 200 && result.data) {
    return result.data;
  }
  
  throw new Error(result.message || '创建支付订单失败');
}
