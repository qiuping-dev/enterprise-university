/**
 * 申请相关类型定义
 */
// 申请类型
export type ApplicationType = '企业' | '高校';

// 申请状态：0=待审核，1=已通过，2=已驳回
export type ApplicationStatus = '待审核' | '已通过' | '已驳回';

// 申请信息
export interface Application {
  id: string;
  companyName: string;
  type: ApplicationType;
  submittedDate: string;
  status: ApplicationStatus;
  businessLicense: string;
  brandCertificate?: string;
  universityAuth?: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  description: string;
  reviewHistory?: ReviewHistory[];
}

// 审核历史
export interface ReviewHistory {
  date: string;
  action: string;
  operator: string;
  comment?: string;
}

// 申请列表查询参数
export interface ApplicationListParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  status?: ApplicationStatus | number; // 支持中文状态或数字状态码
  type?: ApplicationType;
  enablePagination?: boolean; // 是否启用分页，默认true
}

// 申请详情响应
export interface ApplicationDetailResponse {
  application: Application;
}

// 后端返回的原始申请数据
export interface ApplicationRaw {
  id: number;
  userId: string; // UUID字符串
  enterpriseId?: number | null; // 企业ID（来自AiPlus系统）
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
  status: number; // 0: 待审核, 1: 已通过, 2: 已驳回
  reviewComments?: string | null;
  createdAt: string;
  updatedAt: string;
}

// 申请列表响应
export interface ApplicationListResponse {
  list: ApplicationRaw[];
  total: number;
  page: number;
  pageSize: number;
  pendingCount: number;    // 待审核数量
  approvedCount: number;   // 已通过数量
  rejectedCount: number;   // 已驳回数量
}

// 审核操作参数
export interface ReviewApplicationParams {
  id: string;
  action: 'approve' | 'reject' | 'supplement';
  comment?: string;
}

