import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { redirectToLogin } from '../utils/auth';

/**
 * 登录检查 Hook
 * 使用 AuthContext 的状态，确保与实际的登录验证状态同步
 * @param requireAuth 是否需要认证（默认 true）
 * @returns 是否已认证
 */
export const useAuthCheck = (requireAuth: boolean = true): boolean => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  const redirectingRef = useRef(false); // 防止重复跳转
  const logoutInProgress = sessionStorage.getItem('office_logout_in_progress') === '1';

  useEffect(() => {
    if (!requireAuth) {
      return;
    }

    // 如果正在加载中，等待加载完成
    if (loading) {
      return;
    }

    if (logoutInProgress) {
      return;
    }

    // 如果正在跳转，不重复检查
    if (redirectingRef.current) {
      return;
    }

    // 如果未登录，检查是否正在登录流程中
    if (!isAuthenticated) {
      // 检查URL中是否有token参数（可能正在登录回调流程中）
      const urlParams = new URLSearchParams(window.location.search);
      const tokenFromUrl = urlParams.get('token');
      
      // 如果URL中有token，说明可能正在登录流程中，不跳转，等待AuthContext处理
      if (tokenFromUrl) {
        return;
      }
      
      // 检查是否已经在登出流程中，避免循环跳转
      if (urlParams.get('state') === 'logout') {
        return;
      }
      
      // 如果既未登录，也不在登录/登出流程中，跳转到登录页
      redirectingRef.current = true;
      redirectToLogin();
    }
  }, [requireAuth, isAuthenticated, loading, location.pathname, logoutInProgress]);

  // 如果正在加载中，返回 false（可以用于显示加载状态）
  if (loading) {
    return false;
  }

  return isAuthenticated;
};

