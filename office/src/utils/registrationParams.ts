/**
 * 报名参数存储工具
 * 用于在跳转到报名页面时隐藏URL参数
 */

const STORAGE_KEY = 'registration_params';

export interface RegistrationParams {
  enterpriseId: number;
  configType: 'system' | 'course';
  timestamp?: number; // 可选：用于过期检查
}

/**
 * 存储报名参数到 sessionStorage
 * @param enterpriseId 企业ID
 * @param configType 配置类型：system-系统报名，course-课程报名
 */
export function storeRegistrationParams(
  enterpriseId: number,
  configType: 'system' | 'course' = 'system'
): void {
  try {
    const params: RegistrationParams = {
      enterpriseId,
      configType,
      timestamp: Date.now(),
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(params));
  } catch (error) {
    // 如果 sessionStorage 不可用，静默失败（降级到URL参数）
  }
}

/**
 * 从 sessionStorage 读取报名参数
 * @returns 报名参数对象，如果不存在则返回 null
 */
export function getRegistrationParams(): RegistrationParams | null {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return null;
    }
    
    const params = JSON.parse(stored) as RegistrationParams;
    
    // 可选：检查参数是否过期（例如：30分钟内有效）
    // const EXPIRY_TIME = 30 * 60 * 1000; // 30分钟
    // if (params.timestamp && Date.now() - params.timestamp > EXPIRY_TIME) {
    //   clearRegistrationParams();
    //   return null;
    // }
    
    return params;
  } catch (error) {
    return null;
  }
}

/**
 * 清除存储的报名参数
 */
export function clearRegistrationParams(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    // 清除报名参数失败
  }
}

