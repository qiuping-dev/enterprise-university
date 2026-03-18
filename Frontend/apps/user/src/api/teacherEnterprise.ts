import request from '../services/request';

// 企业关联信息
export interface TeacherEnterprise {
  id: number;
  teacherInfoId: number;
  enterpriseApplicationId: number;
  enterpriseId?: number;
  companyName: string;
  status: number; // 企业状态：0-待审核, 1-通过, 2-驳回
  associatedAt: string; // 关联时间
  videoCount?: number; // 该企业下的视频数量
}

// 企业详情
export interface EnterpriseDetail {
  id: number;
  companyName: string;
  registrationNumber: string;
  registrationCountry: string;
  address: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  companyIntro: string;
  status: number;
  courses?: Array<{
    id: number;
    courseName: string;
    description?: string;
  }>;
  videos?: Array<{
    id: number;
    videoName: string;
    videoType: string;
    createdAt: string;
  }>;
}

// 获取教师关联的企业列表
export const getTeacherEnterprises = async (): Promise<TeacherEnterprise[]> => {
  const response = await request.get<TeacherEnterprise[]>('/teacher/enterprises');
  return response.data;
};

// 获取企业详情
export const getEnterpriseDetail = async (enterpriseApplicationId: number): Promise<EnterpriseDetail> => {
  const response = await request.get<EnterpriseDetail>(`/teacher/enterprises/${enterpriseApplicationId}`);
  return response.data;
};

// 添加企业关联
export const addTeacherEnterprises = async (enterpriseApplicationIds: number[]): Promise<void> => {
  await request.post('/teacher/enterprises', { enterpriseApplicationIds });
};

// 移除企业关联
export const removeTeacherEnterprise = async (enterpriseApplicationId: number): Promise<void> => {
  await request.delete(`/teacher/enterprises/${enterpriseApplicationId}`);
};

// 获取可关联的企业列表（已通过审核的企业）
export const getAvailableEnterprises = async (keyword?: string): Promise<Array<{
  id: number;
  companyName: string;
  registrationCountry: string;
}>> => {
  const params: any = {};
  if (keyword) params.keyword = keyword;
  const response = await request.get<Array<{
    id: number;
    companyName: string;
    registrationCountry: string;
  }>>('/teacher/enterprises/available', { params });
  return response.data;
};
