import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { PageRenderer } from '../components/PageRenderer';
import type { FullPageConfig } from '../components/PageRenderer';
import { getPublishedWebsiteConfigs, type CustomWebsiteConfig } from '../api/customWebsite';
import { useCurrentLocale } from '../hooks/useCurrentLocale';
import { safeParsePageConfig } from '../utils/pageSerializer';
import { LoadingState } from './components/LoadingState';
import { ErrorState } from './components/ErrorState';
import { PageConfigError } from './components/PageConfigError';

/**
 * 自定义网站详情页面
 * 展示单个网站的完整页面内容
 */
export function CustomWebsiteDetail() {
  const { id } = useParams<{ id: string }>();
  const locale = useCurrentLocale();
  const [website, setWebsite] = useState<CustomWebsiteConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWebsite = async () => {
      if (!id) {
        setError('缺少网站ID');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        // 获取所有已发布的网站配置
        const response = await getPublishedWebsiteConfigs(1, 100);
        const foundWebsite = response.list.find((w) => w.id === parseInt(id, 10));
        
        if (foundWebsite) {
          setWebsite(foundWebsite);
        } else {
          setError('未找到该网站配置');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : '获取网站配置失败');
      } finally {
        setLoading(false);
      }
    };

    fetchWebsite();
  }, [id, locale]);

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

