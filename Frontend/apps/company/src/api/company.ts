import request from '../services/request';
import type { ApiResponse } from '../services/request';
import type { CompanyApplicationData, EnterpriseInfo } from './types/company';

const OSS_FILE_BASE_URL = 'https://doc.corporate-advisory.cn';
const IS_LOCAL_TEST = import.meta.env.DEV;

export interface CompanyIdCardOcrResult {
  idCardName: string;
  idCardNumber: string;
  idCardAddress: string;
  idCardValidPeriod: string;
  legalPersonName: string;
  legalRepIdCardFrontUrl?: string;
  legalRepIdCardBackUrl?: string;
  ocrStatus?: string;
  raw?: Record<string, unknown>;
}

export interface CompanyBusinessLicenseOcrResult {
  companyName: string;
  creditCode: string;
  legalPersonName: string;
  companyAddress: string;
  businessLicenseUrl?: string;
  ocrStatus?: string;
  raw?: Record<string, unknown>;
}

/**
 * 提交企业入驻申请
 * @param data 表单数据
 * @returns Promise<ApiResponse<EnterpriseApplication>>
 * 
 * 说明：
 * 1. userId 和 enterpriseId 会自动从 localStorage 的 'company_enterpriseInfo' 对象中的 id 字段获取
 * 2. token 会自动从 localStorage 的 'company_token'（或兼容的 'company_login_token'）中获取，并通过请求拦截器添加到 Authorization 请求头
 * 3. 如果 token 不存在或无效，后端会返回 401 错误，请求拦截器会自动处理
 */
export function submitApplication(data: CompanyApplicationData) {
  const requestData: CompanyApplicationData = { ...data };
  
  // 从 company_enterpriseInfo 获取 id
  const enterpriseInfoStr = localStorage.getItem('company_enterpriseInfo');
  if (!enterpriseInfoStr) {
    throw new Error('无法获取企业信息，请先登录');
  }
  
  const enterpriseInfo = JSON.parse(enterpriseInfoStr);
  if (enterpriseInfo.id === undefined || enterpriseInfo.id === null) {
    throw new Error('企业信息中缺少 id 字段');
  }
  
  // 设置 enterpriseId（id 转换为数字）
  const idValue = typeof enterpriseInfo.id === 'number' 
    ? enterpriseInfo.id 
    : parseInt(String(enterpriseInfo.id), 10);
  
  if (isNaN(idValue)) {
    throw new Error('企业 id 格式错误');
  }
  
  // 设置 userId（id 转换为字符串）
  requestData.userId = String(idValue);
  
  // 设置 enterpriseId
  requestData.enterpriseId = idValue;

  // 发送 JSON 格式的请求
  // token 会通过 request 服务的请求拦截器自动添加到 Authorization 请求头
  return request.post('/enterprise-applications', requestData);
}

/**
 * 更新企业入驻申请
 * @param id 申请ID
 * @param data 表单数据
 * @returns Promise<ApiResponse<EnterpriseApplication>>
 */
export function updateApplication(id: number, data: CompanyApplicationData) {
  const requestData: CompanyApplicationData = { ...data };
  
  // 从 company_enterpriseInfo 获取 id
  const enterpriseInfoStr = localStorage.getItem('company_enterpriseInfo');
  if (!enterpriseInfoStr) {
    throw new Error('无法获取企业信息，请先登录');
  }
  
  const enterpriseInfo = JSON.parse(enterpriseInfoStr);
  if (enterpriseInfo.id === undefined || enterpriseInfo.id === null) {
    throw new Error('企业信息中缺少 id 字段');
  }
  
  // 设置 enterpriseId（id 转换为数字）
  const idValue = typeof enterpriseInfo.id === 'number' 
    ? enterpriseInfo.id 
    : parseInt(String(enterpriseInfo.id), 10);
  
  if (isNaN(idValue)) {
    throw new Error('企业 id 格式错误');
  }
  
  // 设置 userId（id 转换为字符串）
  requestData.userId = String(idValue);
  
  // 设置 enterpriseId
  requestData.enterpriseId = idValue;

  // 发送 PUT 请求更新申请
  return request.put(`/enterprise-applications/${id}`, requestData);
}

/**
 * 获取企业信息
 * @returns 企业信息
 * 
 * 说明：
 * 1. 企业端只使用 localStorage 中的 company_token
 * 2. 后端 `/auth/enterprise-info` 完全走本地企业上下文
 */
export function getEnterpriseInfo(): Promise<EnterpriseInfo> {
  return request.get<EnterpriseInfo>('/auth/enterprise-info').then(response => {
    const payload = response.data as any;
    const root = payload?.data ?? payload;
    if (root && typeof root === 'object') {
      const hasEnterpriseFields = 'id' in root && ('name' in root || 'creditCode' in root || 'code' in root);
      if (hasEnterpriseFields) {
        return root as EnterpriseInfo;
      }

      if (root.data && typeof root.data === 'object') {
        const nested = root.data as Record<string, unknown>;
        const nestedHasEnterpriseFields =
          'id' in nested && ('name' in nested || 'creditCode' in nested || 'code' in nested);
        if (nestedHasEnterpriseFields) {
          return nested as EnterpriseInfo;
        }
      }
    }
    return root as EnterpriseInfo;
  });
}

/**
 * 根据统一社会信用代码获取企业申请状态
 * @param registrationNumber 统一社会信用代码
 * @returns Promise<{ status: number }> 返回状态：-1-未申请，0-待审核，1-通过，2-未通过
 */
export function getStatusByRegistrationNumber(registrationNumber: string): Promise<{ status: number }> {
  return request.get<{ status: number }>('/enterprise-applications/status', {
    params: { registrationNumber }
  }).then(response => {
    return response.data;
  });
}

// 请求去重缓存：用于避免同一 enterpriseId 的重复请求
const pendingRequests = new Map<number, Promise<CompanyApplicationData | null>>();

/**
 * 根据企业ID获取企业申请详情
 * @param enterpriseId 企业ID
 * @returns Promise<CompanyApplicationData | null> 返回申请详情数据，如果没有找到记录则返回 null
 * 
 * 说明：使用请求去重机制，确保同一 enterpriseId 的并发请求只会发送一次
 */
export function getApplicationByEnterpriseId(enterpriseId: number): Promise<CompanyApplicationData | null> {
  // 如果已经有相同 enterpriseId 的请求正在进行，直接返回该 Promise
  if (pendingRequests.has(enterpriseId)) {
    return pendingRequests.get(enterpriseId)!;
  }

  // 创建新的请求 Promise
  const requestPromise = request.get<{
    total: number;
    page: number;
    pageSize: number;
    list: CompanyApplicationData[];
    pendingCount?: number;
    approvedCount?: number;
    rejectedCount?: number;
  }>('/enterprise-applications', {
    params: { 
      enterpriseId,
      page: 1,
      pageSize: 100 // 获取足够多的记录以确保能找到对应的申请
    }
  }).then((response) => {
    // 从响应中获取list字段
    const responseData = (response.data as any)?.data || response.data;
    const applications = responseData?.list || [];
    
    // 后端已经根据 enterpriseId 精确匹配，但为了健壮性，仍然进行过滤和排序
    // 优先返回状态最高的申请（即已审核通过的），如果状态相同则返回最新的
    const matchedApplication = applications
      .filter((app: any) => app.enterpriseId === enterpriseId)
      .sort((a: any, b: any) => {
        // 按状态降序，然后按创建时间降序
        if (b.status !== a.status) {
          return (b.status || 0) - (a.status || 0);
        }
        return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      })[0];

    // 如果没有找到申请记录，返回 null 而不是抛出错误
    // 这样调用方可以优雅地处理没有记录的情况，只展示基本信息
    if (!matchedApplication) {
      return null as any;
    }

    return matchedApplication;
  }).finally(() => {
    // 请求完成后（无论成功或失败），从缓存中移除
    pendingRequests.delete(enterpriseId);
  });

  // 将请求 Promise 存入缓存
  pendingRequests.set(enterpriseId, requestPromise);

  return requestPromise;
}

/**
 * 获取模板下载地址 (示例)
 * @param templateName 模板名称
 */
export function getTemplateUrl(templateName: string) {
    // 实际项目中可能返回一个 URL 或直接下载
    return `/api/company/template?name=${encodeURIComponent(templateName)}`;
}

/**
 * 上传文件到OSS
 * @param file 要上传的文件
 * @returns Promise<string> 返回上传后的文件URL
 */
export async function uploadFile(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('apiKey', 'c6d7ab55-fdc1-47b8-aebf-42a33aec5acb');

  try {
    const response = await fetch('https://doc.corporate-advisory.cn/api/v1/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`上传失败: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    
    // 根据API响应结构返回URL
    if (result.data && result.data.url) {
      return normalizeUploadedFileUrl(result.data.url);
    } else if (result.url) {
      return normalizeUploadedFileUrl(result.url);
    } else {
      throw new Error('上传成功但未返回文件URL');
    }
  } catch (error: any) {
    if (IS_LOCAL_TEST) {
      const safeName = encodeURIComponent(file.name || `mock-${Date.now()}.dat`);
      return `mock://local-upload/${Date.now()}-${safeName}`;
    }
    throw new Error(error.message || '文件上传失败，请稍后重试');
  }
}

function normalizeUploadedFileUrl(url: string): string {
  const trimmedUrl = url.trim();
  if (trimmedUrl.startsWith('http://') || trimmedUrl.startsWith('https://')) {
    return trimmedUrl;
  }
  if (trimmedUrl.startsWith('/storage/') || trimmedUrl.startsWith('storage/')) {
    const normalizedPath = trimmedUrl.startsWith('/') ? trimmedUrl : `/${trimmedUrl}`;
    return `${OSS_FILE_BASE_URL}${normalizedPath}`;
  }
  return trimmedUrl;
}

/**
 * 身份证二要素验证结果
 */
export interface IdCardTwoFactorResult {
  /** 是否验证通过 */
  verified: boolean;
  /** 结果描述信息 */
  message: string;
  /** 一致性得分 0-100（部分供应商返回） */
  score?: number;
}

/**
 * 营业执照二要素验证结果
 */
export interface BusinessLicenseTwoFactorResult {
  /** 是否验证通过 */
  verified: boolean;
  /** 结果描述信息 */
  message: string;
  /** 工商登记状态（如"存续"、"注销"等） */
  registrationStatus?: string;
}

/**
 * 身份证二要素验证：姓名 + 身份证号码
 * 后端对接公安部或三方权威数据源进行实名核验
 * @param name 身份证姓名
 * @param idNumber 身份证号码
 * @returns Promise<IdCardTwoFactorResult>
 */
export function verifyIdCardTwoFactors(
  name: string,
  idNumber: string,
): Promise<IdCardTwoFactorResult> {
  return request
    .post<IdCardTwoFactorResult>('/auth/company/verify/id-card', {
      name,
      idNumber,
    })
    .then(response => response.data);
}

/**
 * 营业执照三要素验证：企业名称 + 统一社会信用代码 + 法人姓名
 * 后端调用阿里云 VerifyBusinessLicense 进行企业核验
 * @param companyName 企业名称
 * @param creditCode 统一社会信用代码
 * @param legalPersonName 法人姓名（从OCR识别获取）
 * @returns Promise<BusinessLicenseTwoFactorResult>
 */
export function verifyBusinessLicenseTwoFactors(
  companyName: string,
  creditCode: string,
  legalPersonName: string,
): Promise<BusinessLicenseTwoFactorResult> {
  return request
    .post<BusinessLicenseTwoFactorResult>('/auth/company/verify/business-license', {
      companyName,
      creditCode,
      legalPersonName,
    })
    .then(response => response.data);
}

export function recognizeCompanyIdCard(
  frontFileUrl: string,
  backFileUrl: string,
): Promise<CompanyIdCardOcrResult> {
  return request
    .post<CompanyIdCardOcrResult>('/auth/company/ocr/id-card', {
      frontFileUrl,
      backFileUrl,
    })
    .then(response => response.data);
}

export function recognizeCompanyBusinessLicense(
  fileUrl: string,
): Promise<CompanyBusinessLicenseOcrResult> {
  return request
    .post<CompanyBusinessLicenseOcrResult>('/auth/company/ocr/business-license', {
      fileUrl,
    })
    .then(response => response.data);
}

/**
 * AI图书馆 - 获取分类列表
 * @param includeUserCreated 是否包含用户创建的分类（默认true）
 * @returns Promise<ApiResponse> 返回分类列表
 */
export function getAiLibraryCategories(includeUserCreated: boolean = true): Promise<ApiResponse<any[]>> {
  return request.get('/ai-library/categories', {
    params: { includeUserCreated },
  });
}

/**
 * AI图书馆 - 创建分类
 * @param name 分类名称
 * @param code 分类代码（可选，如果不提供会自动生成）
 * @returns Promise<ApiResponse> 返回创建的分类
 */
export function createAiLibraryCategory(name: string, code?: string): Promise<ApiResponse<any>> {
  return request.post('/ai-library/categories', {
    name,
    code,
  });
}

/**
 * AI图书馆 - 上传报告接口
 * 注意：此接口需要先将PDF文件上传到OSS，然后直接传递URL给后端
 * @param pdfUrl PDF文件在OSS上的URL
 * @param pdfFilename PDF文件名
 * @param coverUrl 封面图片在OSS上的URL（可选）
 * @param coverFilename 封面文件名（可选）
 * @param title 报告标题
 * @param author 作者（可选）
 * @param organization 发布机构（可选）
 * @param categoryId 分类ID
 * @param categoryCode 分类代码（如果用户新增分类）
 * @param categoryName 分类名称（如果用户新增分类）
 * @param description 描述（可选）
 * @param tags 标签，逗号分隔（可选）
 * @returns Promise<ApiResponse> 返回上传结果
 */
export async function uploadAiLibraryBook(params: {
  pdfUrl: string;
  pdfFilename: string;
  coverUrl?: string;
  coverFilename?: string;
  title: string;
  author?: string;
  organization?: string;
  categoryId: number;
  categoryCode?: string;
  categoryName?: string;
  description?: string;
  tags?: string;
}): Promise<ApiResponse<any>> {
  // 直接传递URL，不下载文件
  const requestData: any = {
    pdfUrl: params.pdfUrl,
    pdfFilename: params.pdfFilename,
    title: params.title,
    categoryId: params.categoryId,
  };
  
  if (params.coverUrl) {
    requestData.coverUrl = params.coverUrl;
  }
  
  if (params.coverFilename) {
    requestData.coverFilename = params.coverFilename;
  }
  
  if (params.author) {
    requestData.author = params.author;
  }
  
  if (params.organization) {
    requestData.organization = params.organization;
  }
  
  if (params.categoryCode) {
    requestData.categoryCode = params.categoryCode;
  }
  
  if (params.categoryName) {
    requestData.categoryName = params.categoryName;
  }
  
  if (params.description) {
    requestData.description = params.description;
  }
  
  if (params.tags) {
    requestData.tags = params.tags;
  }

  return request.post('/ai-library/books/upload-by-url', requestData);
}

/**
 * AI图书馆 - 获取书籍列表（支持分页）
 * @param params 查询参数
 * @returns Promise<ApiResponse> 返回分页的书籍列表
 */
export function getAiLibraryBooks(params: {
  categoryId?: number;
  keyword?: string;
  page?: number;
  pageSize?: number;
  sort?: string;
}): Promise<ApiResponse<{
  total: number;
  page: number;
  pageSize: number;
  list: any[];
}>> {
  return request.get('/ai-library/books', {
    params,
  });
}

/**
 * AI图书馆 - 获取书籍详情
 * @param bookId 书籍ID
 * @returns Promise<ApiResponse> 返回书籍详情
 */
export function getAiLibraryBookDetail(bookId: number): Promise<ApiResponse<any>> {
  return request.get(`/ai-library/books/${bookId}`);
}

/**
 * AI图书馆 - 收藏/取消收藏书籍
 * @param bookId 书籍ID
 * @param action 操作类型：'add' 或 'remove'
 * @returns Promise<ApiResponse> 返回操作结果
 */
export function favoriteAiLibraryBook(bookId: number, action: 'add' | 'remove'): Promise<ApiResponse<any>> {
  return request.post(`/ai-library/books/${bookId}/favorite`, {
    action,
  });
}

/**
 * AI图书馆 - 更新阅读进度
 * @param bookId 书籍ID
 * @param currentChapterId 当前章节ID（可选）
 * @param currentPage 当前页数
 * @returns Promise<ApiResponse> 返回更新后的阅读进度
 */
export function updateReadingProgress(
  bookId: number,
  currentPage: number,
  currentChapterId?: number
): Promise<ApiResponse<any>> {
  return request.put(`/ai-library/books/${bookId}/reading-progress`, {
    currentChapterId,
    currentPage,
  });
}

/**
 * AI图书馆 - 获取AI推荐书籍列表
 * @param limit 推荐数量（默认4）
 * @returns Promise<ApiResponse> 返回推荐书籍列表
 */
export function getAiLibraryRecommendations(limit: number = 4): Promise<ApiResponse<any[]>> {
  return request.get('/ai-library/recommendations', {
    params: { limit },
  });
}