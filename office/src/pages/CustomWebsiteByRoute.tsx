import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PageRenderer } from '../components/PageRenderer';
import type { FullPageConfig } from '../components/PageRenderer';
import { getWebsiteConfigByRoutePath, type CustomWebsiteConfig } from '../api/customWebsite';
import { useCurrentLocale } from '../hooks/useCurrentLocale';
import { safeParsePageConfig } from '../utils/pageSerializer';
import { LoadingState } from './components/LoadingState';
import { ErrorState } from './components/ErrorState';
import { PageConfigError } from './components/PageConfigError';

/**
 * 根据路由路径显示自定义网站页面
 * 这个组件用于处理通过 routePath 访问的自定义网站
 */
export function CustomWebsiteByRoute() {
  const location = useLocation();
  const navigate = useNavigate();
  const locale = useCurrentLocale();
  const [website, setWebsite] = useState<CustomWebsiteConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWebsite = async () => {
      const routePath = location.pathname;

      // 排除根路径，根路径应该显示首页
      if (routePath === '/') {
        navigate('/', { replace: true });
        return;
      }

      // 排除已知的固定路由路径（这些路由应该在 App.tsx 中定义）
      // 如果这些路径被通配路由捕获，说明路由配置有问题，应该显示 404
      const fixedRoutes = [
        '/registration-form',
      ];
      
      // 检查是否是固定路由的前缀
      const isFixedRoute = fixedRoutes.some(route => 
        routePath === route || routePath.startsWith(route + '/')
      );
      
      if (isFixedRoute) {
        // 如果是固定路由但被通配路由捕获，说明路由配置有问题
        setError('路由配置错误：该路径应该在 App.tsx 中定义');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        // 根据路由路径获取网站配置
        const config = await getWebsiteConfigByRoutePath(routePath);
        setWebsite(config);
      } catch (err: any) {
        // 如果配置不存在（404），显示错误信息，不重定向
        // 这样可以让用户知道路径不存在，而不是自动跳转
        if (err?.status === 404 || err?.code === 404) {
          setError('未找到该路径对应的网站配置');
        } else {
          setError(err?.message || '获取网站配置失败');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchWebsite();
  }, [location.pathname, navigate, locale]);

  if (loading) {
    return <LoadingState />;
  }

  if (error || !website) {
    return <ErrorState error={error || '未找到该网站配置'} />;
  }

  const pageConfig = safeParsePageConfig(website.pageConfig);

  return (
    <div className="min-h-screen bg-white">
      <div className="w-full">
        {pageConfig ? (
          <PageRenderer
            pageConfig={pageConfig}
            previewBaseUrl="https://doc.corporate-advisory.cn/"
            enterpriseId={website.enterpriseId}
          />
        ) : (
          <PageConfigError />
        )}
      </div>
    </div>
  );
}

