export interface FormField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'email' | 'phone' | 'select' | 'radio' | 'checkbox' | 'date' | 'textarea' | 'address' | 'country';
  required: boolean;
  placeholder?: string;
  options?: string[];
  defaultValue?: any; // 默认值
}

/**
 * 流程步骤类型（只包含考试和支付，不包含表单填写）
 */
export type ProcessStep = 'exam' | 'payment';

/**
 * 流程顺序数组类型
 */
export type ProcessOrder = ProcessStep[];

export interface RegistrationConfig {
  id: string | number;
  name: string;
  enabled: boolean;
  fields: FormField[];
  isPaid?: boolean; // 是否需要付费
  paymentAmount?: number; // 付费金额（单位：元）
  isExam?: boolean; // 是否需要考试
  examId?: number; // 试卷ID
  processOrder?: ProcessOrder; // 流程顺序数组
  backgroundImageUrl?: string; // 表单背景图URL
}



