export const RegistrationStatus = {
  PENDING: 0,    // 待审核
  APPROVED: 1,   // 已通过
  REJECTED: 2,   // 已拒绝
} as const;

export type RegistrationStatus = typeof RegistrationStatus[keyof typeof RegistrationStatus];

export interface RegistrationRecord {
  id: number;
  enterprise_id: number;
  config_id: number;
  config_type: string; // 'system' | 'course'
  user_id: number;
  name: string | null;
  phone: string | null;
  email: string | null;
  address_province_id: number | null;
  address_city_id: number | null;
  address_district_id: number | null;
  address_street_id: number | null;
  address_detail: string | null;
  address_full: string | null;
  form_data: Record<string, any> | null;
  status: RegistrationStatus;
  review_comment: string | null;
  review_time: string | null;
  created_at: string;
  updated_at: string;
  course_name?: string | null; // 课程名称（课程报名时使用）
  enterprise_name?: string | null; // 企业名称（系统报名时使用）
}

export type FilterStatus = 'all' | 0 | 1 | 2;
export type FilterConfigType = 'all' | 'system' | 'course';
