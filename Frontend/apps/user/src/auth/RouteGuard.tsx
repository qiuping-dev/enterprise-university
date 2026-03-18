import React, { useEffect, useRef, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Loader, Center, Text } from '@mantine/core';
import { useAuth } from './AuthContext';
import { useTeacherApplicationCheck } from '../hooks/useTeacherApplicationCheck';
import { redirectToAiPlusLogin } from '../utils/aiplus';

interface RouteGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  allowedRoles?: ('scholar' | 'teacher')[];
}

const RouteGuard: React.FC<RouteGuardProps> = ({
  children,
  requireAuth = true,
  allowedRoles
}) => {
  const { isAuthenticated, loading, user, getRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const authError = sessionStorage.getItem('user_auth_error');
  const logoutInProgress = sessionStorage.getItem('user_logout_in_progress') === '1';

  const userId = useMemo(() => user?.userId || (user as any)?.id || localStorage.getItem('user_userId'), [user?.userId, (user as any)?.id]);
  const shouldCheckApplication = useMemo(() => {
    return isAuthenticated && !loading && requireAuth && !!userId;
  }, [isAuthenticated, loading, requireAuth, userId]);

  useTeacherApplicationCheck(
    shouldCheckApplication,
    ['/pending-review', '/rejected', '/application-status', '/profile'],
    true
  );

  // 未认证时跳转 AiPlus 登录（dev 和生产环境统一走 OAuth 流程）
  useEffect(() => {
    if (!loading && requireAuth && !isAuthenticated && !authError && !logoutInProgress) {
      redirectToAiPlusLogin({
        app: 'user',
        redirectUrl: window.location.href,
      });
    }
  }, [loading, isAuthenticated, requireAuth, authError, logoutInProgress]);

  const routeGuardCheckedRef = useRef(false);
  const lastPathRef = useRef<string>('');

  useEffect(() => {
    if (loading) {
      return;
    }

    if (lastPathRef.current === location.pathname && routeGuardCheckedRef.current) {
      return;
    }
    lastPathRef.current = location.pathname;

    if (isAuthenticated && requireAuth) {
      const role = getRole();

      if (!role) {
        const isApplicationPage = ['/pending-review', '/rejected', '/application-status', '/application'].includes(location.pathname);
        if (!isApplicationPage && !routeGuardCheckedRef.current) {
          routeGuardCheckedRef.current = true;
        }
        return;
      }

      const isApplicationPage = ['/pending-review', '/rejected', '/application-status', '/application'].includes(location.pathname);
      if (allowedRoles && role && !allowedRoles.includes(role) && !routeGuardCheckedRef.current && !isApplicationPage) {
        routeGuardCheckedRef.current = true;
        navigate('/', { replace: true });
        return;
      }

      routeGuardCheckedRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, isAuthenticated, requireAuth, allowedRoles, location.pathname, getRole, navigate]);

  if (loading) {
    return (
      <Center style={{ height: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <Loader size="lg" />
          <Text mt="md" c="dimmed">
            检查认证状态...
          </Text>
        </div>
      </Center>
    );
  }

  if (requireAuth && !isAuthenticated) {
    if (logoutInProgress) {
      return (
        <Center style={{ height: '100vh' }}>
          <div style={{ textAlign: 'center' }}>
            <Loader size="lg" />
            <Text mt="md" c="dimmed">正在退出登录...</Text>
          </div>
        </Center>
      );
    }
    if (authError) {
      return (
        <Center style={{ height: '100vh' }}>
          <div style={{ textAlign: 'center', maxWidth: 560, padding: '0 24px' }}>
            <Text size="lg" fw={600}>登录回调失败</Text>
            <Text mt="sm" c="dimmed">{authError}</Text>
            <Text mt="md" c="dimmed">请先处理这个错误，再重新发起登录，避免重复跳转。</Text>
          </div>
        </Center>
      );
    }
    return (
      <Center style={{ height: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <Loader size="lg" />
          <Text mt="md" c="dimmed">跳转到登录中心...</Text>
        </div>
      </Center>
    );
  }

  const isApplicationPage = ['/pending-review', '/rejected', '/application-status', '/application'].includes(location.pathname);

  if (isApplicationPage) {
    return <>{children}</>;
  }

  return <>{children}</>;
};

export default RouteGuard;
