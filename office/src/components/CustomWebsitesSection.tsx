import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPublishedWebsiteConfigs, type CustomWebsiteConfig } from '../api/customWebsite';
import { useCurrentLocale } from '../hooks/useCurrentLocale';
import { buildImageUrl } from '../utils/imageExtractor';

/**
 * 自定义网站展示区域组件
 * 在首页展示已发布的自定义网站卡片
 * 以卡片形式展示，点击卡片跳转到网站详情页
 */
export function CustomWebsitesSection() {
  const navigate = useNavigate();
  const locale = useCurrentLocale();
  const [websites, setWebsites] = useState<CustomWebsiteConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 检查配置的页面类型是否为官网或两者都是
  const isOfficialPage = (config: CustomWebsiteConfig): boolean => {
    // 如果后端返回了 pageType 字段，直接使用
    if (config.pageType) {
      const pageType = config.pageType.toLowerCase();
      return pageType === 'official' || pageType === 'both';
    }
    // 否则尝试从 pageConfig JSON 中解析
    try {
      const pageConfig = JSON.parse(config.pageConfig);
      const pageInfoType = pageConfig.pageInfo?.type?.toLowerCase();
      return pageInfoType === 'official' || pageInfoType === 'both';
    } catch {
      return false;
    }
  };

  // 从接口获取已发布的网站配置
  useEffect(() => {
    const fetchWebsites = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // 获取所有已发布的网站配置
        const response = await getPublishedWebsiteConfigs(1, 100);
        const allWebsites = response.list || [];
        
        // 过滤出页面类型为官网或两者都是的配置
        const officialWebsites = allWebsites.filter(isOfficialPage);
        setWebsites(officialWebsites);
      } catch (err) {
        setError(err instanceof Error ? err.message : '获取网站配置失败');
      } finally {
        setLoading(false);
      }
    };

    fetchWebsites();
  }, [locale]);

  // 处理卡片点击
  const handleCardClick = (websiteId: number) => {
    navigate(`/custom-website/${websiteId}`);
  };

  // 从 coverImage 字段获取封面图片（不是从 JSON 配置中提取）
  const getCoverImageUrl = (config: CustomWebsiteConfig): string | null => {
    if (!config.coverImage) {
      return null;
    }
    
    // 如果 coverImage 已经是完整 URL，直接返回
    if (config.coverImage.startsWith('http://') || config.coverImage.startsWith('https://')) {
      return config.coverImage;
    }
    
    // 否则使用 buildImageUrl 构建完整 URL（与 ImagePreviewModal 逻辑一致）
    const previewBaseUrl = 'https://doc.corporate-advisory.cn/';
    return buildImageUrl(config.coverImage, previewBaseUrl);
  };

  // 加载状态
  if (loading) {
    return (
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-600">加载中...</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 错误状态
  if (error) {
    return (
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <p className="text-red-600 mb-4">{error}</p>
              <p className="text-gray-500 text-sm">无法加载网站列表</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 如果没有数据，不显示
  if (websites.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        {/* 标题区域 */}
        <div className="mb-12 text-center">
          <h2 className="text-4xl font-bold text-slate-900 mb-4">自定义网站</h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            探索我们为企业打造的专属网站解决方案
          </p>
        </div>

        {/* 卡片网格 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {websites.map((website) => {
            const imageUrl = getCoverImageUrl(website);
            
            return (
              <div
                key={website.id}
                onClick={() => handleCardClick(website.id!)}
                className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-200 cursor-pointer group"
              >
                {/* 卡片图片区域 */}
                <div className="relative w-full h-48 overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={website.pageName || `网站 ${website.id}`}
                      className="max-h-full max-w-full w-auto h-auto object-contain group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const parent = target.parentElement;
                        if (parent) {
                          parent.innerHTML = '<div class="w-full h-full flex items-center justify-center text-gray-400">暂无图片</div>';
                        }
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      暂无图片
                    </div>
                  )}
                </div>

                {/* 卡片内容区域 */}
                <div className="p-6">
                  {/* 标题 */}
                  <h3 className="text-xl font-bold text-slate-900 mb-2 line-clamp-2">
                    {website.pageName || `网站 ${website.id}`}
                  </h3>
                  
                  {/* 描述 */}
                  {website.description && (
                    <p className="text-gray-600 text-sm leading-relaxed line-clamp-3 mb-4">
                      {website.description}
                    </p>
                  )}

                  {/* 底部操作区域 */}
                  <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-gray-100">
                    <span>查看详情</span>
                    <svg
                      className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

