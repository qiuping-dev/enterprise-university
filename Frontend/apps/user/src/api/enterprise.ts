import request from '../services/request';

// 企业申请相关类型定义
export interface EnterpriseApplication {
  id: number;
  userId: string; // UUID字符串
  enterpriseId: number | null;
  // 企业信息
  companyName: string;
  registrationNumber: string;
  registrationCountry: string; // 注册国家
  address: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  companyIntro: string; // 企业简介（文本）
  universityGoals: string; // 企业大学建设目标
  universityName?: string; // 企业大学名称
  trademarks?: string | null; // 商标/品牌图片（JSON格式）
  universityImages?: string | null; // 企业大学图片（JSON格式）
  needsStatement?: string | null; // 需求声明
  expectedCourses?: string | null; // 预期课程
  // 企业资质信用
  certifications?: string | null; // JSON 字符串格式: "[\"url1\", \"url2\"]"
  intellectualPropertyUrl?: string | null; // 知识产权证书（JSON格式）
  legalRepIdCardUrl: string; // 法定代表人身份证（合并正反面，JSON格式）
  creditReportUrl: string;
  // 拟认证的课程情况
  courseField: string; // 涉及领域
  courseIntro: string; // 课程简介
  hasAudienceRequirement: boolean; // 是否有受众群体要求
  audienceRequirement?: string | null; // 受众群体要求内容
  // 第三方认证
  thirdPartyCertStatus: string; // 认证状态：none/yes/no
  thirdPartyCertName?: string | null; // 第三方机构名称
  // 动机
  joinReason: string; // 希望加入世界企业大学的原因
  // 流程文件
  cooperationAgreementUrl: string;
  confidentialityAgreementUrl: string;
  commitmentLetterUrl: string;
  // 承诺声明
  confirmStatement: boolean; // 承诺声明确认
  // 系统字段
  status: number; // 0-待审核, 1-通过, 2-驳回
  reviewComments?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EnterpriseApplicationPageResponse {
  total: number;
  page: number;
  pageSize: number;
  list: EnterpriseApplication[];
  pendingCount?: number;
  approvedCount?: number;
  rejectedCount?: number;
}

// 获取企业申请列表
export const getEnterpriseApplications = async (
  page: number = 1,
  pageSize: number = 100,
  status?: number,
  companyName?: string
): Promise<EnterpriseApplicationPageResponse> => {
  const params: any = { page, pageSize };
  if (status !== undefined) {
    params.status = status;
  }
  if (companyName) {
    params.companyName = companyName;
  }
  
  const response = await request.get<EnterpriseApplicationPageResponse>(
    '/enterprise-applications',
    { params }
  );
  
  return response.data;
};

// 企业选项类型（用于下拉框）
export interface CompanyOption {
  id: number;
  companyName: string;
}

// 获取所有审核通过的企业列表（用于下拉框选择）
export const getApprovedCompanies = async (): Promise<CompanyOption[]> => {
  const response = await request.get<CompanyOption[]>('/enterprise-applications/approved-companies');
  return response.data;
};

