import React, { useContext } from 'react';
import { Loader, Center, Text } from '@mantine/core';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthContext } from './AuthContext';

interface RouteGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  guestOnly?: boolean;
}

const RouteGuard: React.FC<RouteGuardProps> = ({
  children,
  requireAuth = true,
  guestOnly = false,
}) => {
  const location = useLocation();
  
  // 直接使用 useContext，如果无法访问则返回 undefined
  const authContext = useContext(AuthContext);
  
  // 如果无法访问 AuthContext，说明不在 AuthProvider 内部
  // 对于 guestOnly 路由（如登录、注册、忘记密码），直接允许访问
  if (!authContext) {
    if (guestOnly) {
      return <>{children}</>;
    }
    // 对于需要认证的路由，显示加载状态
    return (
      <Center style={{ height: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <Loader size="lg" />
          <Text mt="md" c="dimmed">初始化中...</Text>
        </div>
      </Center>
    );
  }

  const { isAuthenticated, loading } = authContext;

  if (loading) {
    return (
      <Center style={{ height: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <Loader size="lg" />
          <Text mt="md" c="dimmed">检查认证状态...</Text>
        </div>
      </Center>
    );
  }

  if (requireAuth && !isAuthenticated) {
    const redirect = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to={`/login?redirect=${encodeURIComponent(redirect)}`} replace />;
  }

  if (guestOnly && isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default RouteGuard;
