import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { DomainSection } from '../components/DomainSection';
import { getDomainGroups, convertCustomWebsiteToCorporateUniversity } from '../data/corporateUniversities';
import { getPublishedWebsiteConfigs } from '../api/customWebsite';
import { useCurrentLocale } from '../hooks/useCurrentLocale';
import type { CorporateUniversity } from '../data/corporateUniversities';

export function CorporateUniversities() {
  const { t } = useTranslation();
  const locale = useCurrentLocale();
  const [customWebsites, setCustomWebsites] = useState<CorporateUniversity[]>([]);
  const domainGroups = getDomainGroups();

  // 从接口获取自定义网站配置
  useEffect(() => {
    const fetchCustomWebsites = async () => {
      try {
        const response = await getPublishedWebsiteConfigs(1, 100);
        const converted = response.list.map(convertCustomWebsiteToCorporateUniversity);
        setCustomWebsites(converted);
      } catch (err) {
        // 失败时不显示自定义网站，但不影响其他内容
      }
    };

    fetchCustomWebsites();
  }, [locale]);

  return (
    <section
      id="corporate-universities"
      className="bg-white py-12 lg:py-16"
      aria-label={t('home.corporateUniversities.ariaLabel')}
    >
      <div className="container mx-auto px-4 lg:px-8">
        {/* 页面标题 */}
        <div className="mb-12 border-b border-gray-200 pb-6">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">{t('home.corporateUniversities.title')}</h1>
          <p className="text-base md:text-lg text-slate-600 i18n-text">
            {t('home.corporateUniversities.subtitle')}
          </p>
        </div>

        {/* 按领域展示所有企业大学 */}
        {domainGroups.map((domain) => {
          // 如果是 C&A 领域，添加自定义网站卡片
          const additionalUniversities = domain.id === 'ca' ? customWebsites : [];
          
          return (
            <DomainSection
              key={domain.id}
              domain={domain}
              additionalUniversities={additionalUniversities}
            />
          );
        })}
      </div>
    </section>
  );
}
