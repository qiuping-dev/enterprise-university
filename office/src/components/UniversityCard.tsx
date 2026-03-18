import { KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { CorporateUniversity } from '../data/corporateUniversities';

interface UniversityCardProps {
  university: CorporateUniversity;
  index?: number;
}

export function UniversityCard({ university, index = 0 }: UniversityCardProps) {
  const navigate = useNavigate();

  // 判断是否是自定义网站（ID格式：custom-website-{id}）
  const isCustomWebsite = university.id.startsWith('custom-website-');
  const websiteId = isCustomWebsite ? university.id.replace('custom-website-', '') : null;
  
  // 根据类型决定跳转路径
  const getNavigationPath = () => {
    // 如果是自定义网站且有 routePath，优先使用 routePath
    if (isCustomWebsite && university.routePath) {
      return university.routePath;
    }
    // 如果是自定义网站但没有 routePath，使用 ID 路径
    if (isCustomWebsite && websiteId) {
      return `/custom-website/${websiteId}`;
    }
    // 普通企业大学使用默认路径
    return `/corporate-universities/${university.id}`;
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLElement>,
  ): void => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      navigate(getNavigationPath());
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, x: 20 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      viewport={{ once: true, amount: 0.2 }}
      role="button"
      tabIndex={0}
      onClick={() => navigate(getNavigationPath())}
      onKeyDown={handleKeyDown}
      aria-label={`查看 ${university.title} 详情`}
      className="group relative h-[360px] w-[380px] shrink-0 overflow-hidden rounded-lg shadow-lg transition-all duration-300 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
    >
      {/* 背景图片 - 覆盖整个卡片 */}
      {university.image && (
        <img
          src={university.image}
          alt={university.title}
          loading="lazy"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
          }}
          className={`absolute inset-0 h-full w-full ${university.imageFit === 'contain' ? 'object-contain' : 'object-cover'} transition-transform duration-500 group-hover:scale-105`}
        />
      )}

      {/* 渐变遮罩 - 确保文字可读性 */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

      {/* 内容区域 - 在图片之上 */}
      <div className="relative z-10 flex h-full flex-col justify-end gap-3 px-5 py-4">
        {/* 标题 */}
        <h3 className="text-lg font-semibold text-white leading-tight drop-shadow-lg">
          {university.title}
        </h3>

        {/* 描述 - 限制为2行 */}
        <p className="text-sm text-white/90 leading-relaxed line-clamp-2 drop-shadow-md">
          {university.description}
        </p>
      </div>
    </motion.article>
  );
}

