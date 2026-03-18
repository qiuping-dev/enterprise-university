export interface CompanyApplicationData {
  id?: number;
  userId?: string; // 用户ID字符串，从本地企业信息的id字段获取
  enterpriseId?: number;
  // 企业信息
  companyName: string;
  registrationNumber: string;
  registrationCountry?: string; // 注册国家
  address: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  companyIntro?: string; // 企业简介（文本）
  universityGoals: string; // 企业大学建设目标
  universityName?: string; // 企业大学名称（可选，后端会自动使用企业名称作为默认值）
  // 企业资质信用
  certifications?: string; // JSON 字符串格式: "[\"url1\", \"url2\"]"
  intellectualPropertyUrl?: string; // 知识产权证书（JSON格式）
  legalRepIdCardUrl?: string; // 法定代表人身份证（合并正反面，JSON格式）
  creditReportUrl: string | null;
  // 拟认证的课程情况
  courseField?: string; // 涉及领域
  courseIntro?: string; // 课程简介
  hasAudienceRequirement?: boolean; // 是否有受众群体要求
  audienceRequirement?: string; // 受众群体要求内容
  // 第三方认证
  thirdPartyCertStatus?: string; // 认证状态：none/yes/no
  thirdPartyCertName?: string; // 第三方机构名称
  // 动机
  joinReason?: string; // 希望加入世界企业大学的原因
  // 流程文件
  cooperationAgreementUrl: string | null;
  confidentialityAgreementUrl: string | null;
  commitmentLetterUrl: string | null;
  // 承诺声明
  confirmStatement?: boolean; // 承诺声明确认
  // 系统字段
  status?: number; // 0-待审核, 1-通过, 2-驳回
  reviewComments?: string; // 审核意见
  createdAt?: string; // 创建时间
  updatedAt?: string; // 更新时间
}

/**
 * 企业信息（对应后端AiPlusEnterpriseInfo）
 */
export interface EnterpriseInfo {
  id?: number;
  name?: string;
  code?: string; // 统一社会信用代码
  creditCode?: string; // 兼容旧字段
  address?: string;
  phone?: string;
  email?: string;
  data?: Record<string, any>;
}