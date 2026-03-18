import { useEffect, useState } from 'react';
import { Layout } from './Layout';
import { PageRenderer } from '../components/PageRenderer';
import type { FullPageConfig } from '../components/PageRenderer';
import { getPublishedWebsiteConfigs, type CustomWebsiteConfig } from '../api/customWebsite';
import { useCurrentLocale } from '../hooks/useCurrentLocale';
import { safeParsePageConfig } from '../utils/pageSerializer';
import { LoadingState } from './components/LoadingState';
import { ErrorState } from './components/ErrorState';

/**
 * 自定义网站列表页面
 * 展示已发布的自定义网站配置（status=1）
 */
export function CustomWebsites() {
  const locale = useCurrentLocale();
  const [websites, setWebsites] = useState<CustomWebsiteConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWebsites = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await getPublishedWebsiteConfigs(1, 100); // 获取前100条已发布的网站
        setWebsites(response.list || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : '获取网站配置失败');
      } finally {
        setLoading(false);
      }
    };

    fetchWebsites();
  }, [locale]);

  if (loading) {
    return (
      <Layout>
        <LoadingState />
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <ErrorState error={`加载失败: ${error}`} onRetry={() => window.location.reload()} />
      </Layout>
    );
  }

  if (websites.length === 0) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <p className="text-gray-600 text-lg">暂无已发布的网站配置</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-16">
        {/* 页面标题 */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">自定义网站</h1>
          <p className="text-lg text-gray-600">浏览已发布的自定义网站配置</p>
        </div>

        {/* 网站列表 */}
        <div className="space-y-12">
          {websites.map((website) => {
            const pageConfig = safeParsePageConfig(website.pageConfig);
            
            return (
              <div
                key={website.id}
                className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200"
              >
                {/* 卡片外：网站名称和描述 */}
                <div className="px-8 py-6 border-b border-gray-200 bg-gray-50">
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">
                    {website.pageName || `网站 ${website.id}`}
                  </h2>
                  {website.description && (
                    <p className="text-gray-600 text-base leading-relaxed">
                      {website.description}
                    </p>
                  )}
                </div>

                {/* 卡片内：页面内容 */}
                <div className="px-8 py-6">
                  {pageConfig ? (
                    <PageRenderer
                      pageConfig={pageConfig}
                      previewBaseUrl="https://doc.corporate-advisory.cn/"
                    />
                  ) : (
                    <div className="text-center text-gray-500 py-8">
                      <p>页面配置解析失败</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}

