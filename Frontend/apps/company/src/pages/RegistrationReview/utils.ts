import { Clock, CheckCircle, XCircle, type Icon } from '@phosphor-icons/react';
import { RegistrationStatus } from './types';

export const getStatusInfo = (status: RegistrationStatus) => {
  switch (status) {
    case RegistrationStatus.PENDING:
      return {
        label: '待审核',
        color: 'text-amber-600',
        bgColor: 'bg-amber-50',
        borderColor: 'border-amber-200',
        icon: Clock as Icon,
      };
    case RegistrationStatus.APPROVED:
      return {
        label: '已通过',
        color: 'text-emerald-600',
        bgColor: 'bg-emerald-50',
        borderColor: 'border-emerald-200',
        icon: CheckCircle as Icon,
      };
    case RegistrationStatus.REJECTED:
      return {
        label: '已拒绝',
        color: 'text-rose-600',
        bgColor: 'bg-rose-50',
        borderColor: 'border-rose-200',
        icon: XCircle as Icon,
      };
  }
};

export const getConfigTypeName = (type: string) => {
  return type === 'course' ? '课程报名' : '系统报名';
};

export const formatFieldName = (key: string): string => {
  const nameMap: Record<string, string> = {
    course_name: '课程名称',
    education: '学历',
    work_experience: '工作经验',
    reason: '申请原因',
    emergency_contact: '紧急联系人',
    emergency_phone: '紧急联系电话',
    event_name: '活动名称',
    company: '公司名称',
    position: '职位',
    company_size: '公司规模',
    interest_topics: '感兴趣话题',
    dietary_requirements: '饮食要求',
    project_stage: '项目阶段',
    project_industry: '项目行业',
    funding_needs: '融资需求',
  };

  return nameMap[key] || key.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
};

export const formatFieldValue = (value: any): string => {
  if (Array.isArray(value)) {
    return value.join('、');
  }
  if (typeof value === 'object' && value !== null) {
    return JSON.stringify(value, null, 2);
  }
  return String(value);
};

