import request from '../services/request';
import { requestDebugger } from '../utils/requestDebugger';

// 教师申请信息类型定义
export interface TeacherInfo {
  id: number;
  userId?: string;
  fullName: string;
  gender: number; // 0-未知，1-男，2-女
  age: number;
  phone: string;
  email: string;
  teachingYears: string; // 0-1、1-3、3-5、5-10、10+
  subject: string;
  education: string; // highSchool-高中及以下、juniorCollege-大专、bachelor-本科、master-硕士、doctor-博士
  school: string;
  introduction: string;
  teacherCertUrl: string;
  eduCertUrl: string;
  profCertUrl?: string;
  achievementCertUrl?: string;
  status: number; // 0-待审核，1-通过，2-驳回
  reviewComments?: string;
  createdAt?: string;
  updatedAt?: string;
}

// 分页响应类型
export interface PageResponse<T> {
  total: number;
  page: number;
  pageSize: number;
  list: T[];
}

// 全局请求去重：记录正在进行的请求
const pendingRequests = new Map<string, Promise<PageResponse<TeacherInfo>>>();

/**
 * 获取请求的唯一键
 */
const getRequestKey = (
  phone: string,
  email: string,
  page: number,
  pageSize: number,
  status?: number
): string => {
  return `getMyTeacherApplications:${phone}:${email}:${page}:${pageSize}:${status ?? 'all'}`;
};

/**
 * 获取我的教师申请列表（分页）
 * @param phone 手机号（可选，用于筛选）
 * @param email 邮箱（可选，用于筛选）
 * @param page 页码，从1开始
 * @param pageSize 每页数量
 * @param status 状态筛选（可选）：0-待审核，1-通过，2-驳回
 * @returns 分页响应
 */
export const getMyTeacherApplications = async (
  phone: string = '',
  email: string = '',
  page: number = 1,
  pageSize: number = 10,
  status?: number
): Promise<PageResponse<TeacherInfo>> => {
  const requestKey = getRequestKey(phone, email, page, pageSize, status);
  
  // 如果已经有相同的请求正在进行，等待它完成
  if (pendingRequests.has(requestKey)) {
    try {
      const result = await pendingRequests.get(requestKey)!;
      return result;
    } catch (error) {
      // 请求失败时也清理
      pendingRequests.delete(requestKey);
      throw error;
    }
  }

  // 记录到调试器
  requestDebugger.logRequest('/teacher/info', { phone, email, page, pageSize, status });

  // 创建请求Promise
  const requestPromise = (async () => {
    try {
      const params: Record<string, any> = {
        page,
        pageSize,
      };

      if (phone) {
        params.phone = phone;
      }

      if (email) {
        params.email = email;
      }

      if (status !== undefined) {
        params.status = status;
      }

      const response = await request.get<PageResponse<TeacherInfo>>('/teacher/info', {
        params,
      });

      return response.data;
    } catch (error) {
      throw error;
    } finally {
      // 请求完成后从Map中移除
      pendingRequests.delete(requestKey);
    }
  })();

  // 保存到Map中
  pendingRequests.set(requestKey, requestPromise);

  return requestPromise;
};

/**
 * 根据用户ID获取教师申请信息（返回最新的申请）
 * @param userId 用户ID
 * @returns 教师申请信息，如果不存在返回null
 */
export const getTeacherInfoByUserId = async (
  userId: string
): Promise<TeacherInfo | null> => {
  const response = await request.get<TeacherInfo>(`/teacher/info/by-user/${userId}`);
  return response.data || null;
};