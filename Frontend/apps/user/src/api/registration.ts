import request from '../services/request';

// 表单字段类型定义
export interface FormField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'email' | 'phone' | 'select' | 'radio' | 'checkbox' | 'date' | 'textarea' | 'address' | 'country';
  required: boolean;
  placeholder?: string;
  options?: string[];
}

// 报名配置响应
export interface RegistrationConfig {
  id: number;
  name: string;
  enabled: number;
  fieldsConfig: string; // JSON 字符串
  isPaid?: number;
  feeAmount?: number;
  isExam?: number; // 是否需要考试：0=不需要，1=需要
  examId?: number; // 考试ID（如果需要考试）
  processOrder?: string; // 流程顺序JSON字符串，如：["exam", "payment"] 或 ["payment", "exam"]
  configType: string;
  enterpriseId: number;
  backgroundImageUrl?: string; // 表单背景图URL
}

// 报名记录请求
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

// 支付信息对象
export interface PayInfo {
  paymentOrderId: number;
  outTradeNo: string;
  qrcode: string;
  msgId?: string;
  paymentStatus: number; // 0=未支付，1=已支付，2=已退款
}

// 报名记录响应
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

/**
 * 获取公开的报名配置（用户端）- 仅支持课程类型
 * @param options 配置选项
 * @param options.id 配置ID（优先使用）
 * @param options.enterpriseId 企业ID（当没有配置ID时使用）
 */
export async function getPublicRegistrationConfig(
  options: { id?: number; enterpriseId?: number }
): Promise<RegistrationConfig> {
  const { id, enterpriseId } = options;
  
  let response: any;
  
  // 优先使用配置ID查找
  if (id) {
    try {
      response = await request.get<RegistrationConfig>(
        `/v1/registration-config/public/id/${id}`
      );
      
      // 检查响应数据是否有效
      if (!response.data || !response.data.id) {
        const error = new Error('报名配置不存在或未启用') as any;
        error.response = {
          status: 404,
          data: {
            code: 404,
            message: `配置ID ${id} 的课程报名配置不存在或未启用`,
          },
        };
        throw error;
      }
      
      // 验证配置类型必须是课程
      if (response.data.configType !== 'course') {
        const error = new Error('配置类型不匹配') as any;
        error.response = {
          status: 400,
          data: {
            code: 400,
            message: `配置ID ${id} 的类型不是课程类型`,
          },
        };
        throw error;
      }
      
      return response.data;
    } catch (error: any) {
      // 如果通过ID获取失败，且没有提供企业ID，直接抛出错误
      if (!enterpriseId) {
        throw error;
      }
      // 如果有企业ID，继续尝试使用企业ID获取默认配置
    }
  }
  
  // 如果没有配置ID或通过ID获取失败，使用企业ID获取默认配置
  if (enterpriseId) {
    response = await request.get<RegistrationConfig>(
      `/v1/registration-config/public/course`,
      {
        params: { enterpriseId },
      }
    );
    
    // 检查响应数据是否有效
    if (!response.data || !response.data.id) {
      const error = new Error('报名配置不存在或未启用') as any;
      error.response = {
        status: 404,
        data: {
          code: 404,
          message: `企业ID ${enterpriseId} 的课程报名配置不存在或未启用`,
        },
      };
      throw error;
    }
    
    return response.data;
  }
  
  // 如果既没有ID也没有企业ID，抛出错误
  const error = new Error('缺少必要参数') as any;
  error.response = {
    status: 400,
    data: {
      code: 400,
      message: '必须提供配置ID或企业ID',
    },
  };
  throw error;
}

/**
 * 获取公开的系统报名配置（用户端）
 * @param enterpriseId 企业ID
 */
export async function getPublicSystemRegistrationConfig(
  enterpriseId: number
): Promise<RegistrationConfig> {
  const response = await request.get<RegistrationConfig>(
    `/v1/registration-config/public/system`,
    {
      params: { enterpriseId },
    }
  );
  
  // 检查响应数据是否有效
  if (!response.data || !response.data.id) {
    const error = new Error('报名配置不存在或未启用') as any;
    error.response = {
      status: 404,
      data: {
        code: 404,
        message: `企业ID ${enterpriseId} 的系统报名配置不存在或未启用`,
      },
    };
    throw error;
  }
  
  return response.data;
}

/**
 * 根据配置ID获取公开的报名配置（用户端）
 * 注意：如果后端没有公开接口，此函数会失败，需要回退到使用企业ID和类型的方式
 * @param configId 报名配置ID
 */
export async function getPublicRegistrationConfigById(
  configId: number
): Promise<RegistrationConfig> {
  try {
    const response = await request.get<RegistrationConfig>(
      `/v1/registration-config/public/id/${configId}`
    );
    
    // 检查响应数据是否有效
    if (!response.data || !response.data.id) {
      const error = new Error('报名配置不存在或未启用') as any;
      error.response = {
        status: 404,
        data: {
          code: 404,
          message: `配置ID ${configId} 的报名配置不存在或未启用`,
        },
      };
      throw error;
    }
    
    return response.data;
  } catch (error: any) {
    // 如果是404错误，可能是接口不存在，抛出错误让调用方处理
    if (error.response?.status === 404) {
      throw error;
    }
    // 其他错误也抛出
    throw error;
  }
}

/**
 * 创建报名记录
 * @param data 报名记录数据
 */
export async function createRegistrationRecord(
  data: RegistrationRecordRequest
): Promise<RegistrationRecordResponse> {
  const response = await request.post<RegistrationRecordResponse>(
    '/v1/registration-record/create',
    data
  );
  return response.data;
}

/**
 * 根据邮箱查询报名记录
 * @param email 邮箱地址
 * @param configId 报名配置ID
 * @param configType 报名类型：system-系统报名，course-课程报名
 */
export async function getRegistrationRecordsByEmail(
  email: string,
  configId: number,
  configType: 'system' | 'course'
): Promise<RegistrationRecordResponse[]> {
  const response = await request.get<RegistrationRecordResponse[]>(
    '/v1/registration-record/list',
    {
      params: {
        email,
        configId,
        configType,
        enablePagination: false,
      },
    }
  );
  return response.data;
}

/**
 * 获取报名记录详情
 * @param id 报名记录ID
 */
export async function getRegistrationRecord(
  id: number
): Promise<RegistrationRecordResponse> {
  const response = await request.get<RegistrationRecordResponse>(
    `/v1/registration-record/${id}`
  );
  return response.data;
}

/**
 * 为报名记录创建支付订单（用于考试完成后支付场景）
 * @param id 报名记录ID
 * @param orderType 支付类型：1=ICBC工行，2=微信，3=支付宝，默认1
 * @param paymentMainId 收款主体ID（可选）
 */
export async function createPaymentForRecord(
  id: number,
  orderType?: number,
  paymentMainId?: number
): Promise<RegistrationRecordResponse> {
  const response = await request.post<RegistrationRecordResponse>(
    `/v1/registration-record/${id}/create-payment`,
    {
      orderType: orderType || 1,
      paymentMainId: paymentMainId,
    }
  );
  return response.data;
}
