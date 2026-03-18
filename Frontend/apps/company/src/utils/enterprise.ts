/**
 * 获取企业ID的工具函数
 */
export const getEnterpriseId = (): number | null => {
  try {
    // 优先从 company_enterpriseInfo 获取
    const enterpriseInfoStr = localStorage.getItem('company_enterpriseInfo');
    if (enterpriseInfoStr) {
      const enterpriseInfo = JSON.parse(enterpriseInfoStr);
      if (enterpriseInfo.id !== undefined && enterpriseInfo.id !== null) {
        return typeof enterpriseInfo.id === 'number' 
          ? enterpriseInfo.id 
          : parseInt(String(enterpriseInfo.id), 10);
      }
    }
    
    // 从 company_user 对象获取
    const userStr = localStorage.getItem('company_user');
    if (userStr) {
      const user = JSON.parse(userStr);
      if (user.enterpriseId) {
        return typeof user.enterpriseId === 'number' 
          ? user.enterpriseId 
          : parseInt(String(user.enterpriseId), 10);
      }
    }
  } catch (error) {
    // 获取企业ID失败，静默处理
  }
  return null;
};









