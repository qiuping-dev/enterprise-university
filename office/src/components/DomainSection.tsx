import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { UniversityCard } from './UniversityCard';
import type { DomainGroup, CorporateUniversity } from '../data/corporateUniversities';

interface DomainSectionProps {
  domain: DomainGroup;
  additionalUniversities?: CorporateUniversity[]; // 额外的企业大学卡片（如自定义网站）
}

export function DomainSection({ domain, additionalUniversities = [] }: DomainSectionProps) {
  const navigate = useNavigate();

  const handleExploreClick = () => {
    // 可以导航到该领域的专门页面，或者滚动到该领域
    // 这里暂时不做处理，或者可以添加一个路由
  };

  // 合并原有的企业大学和额外的卡片
  const allUniversities = [...domain.universities, ...additionalUniversities];

  return (
    <section id={domain.id} className="mb-16">
      {/* 标题区域 */}
      <div className="mb-6 flex items-start justify-between gap-4 border-b border-gray-200 pb-4">
        <div className="flex-1">
          <h2 className="mb-2 text-3xl font-bold text-slate-900">
            {domain.name}
          </h2>
          <p className="text-base text-slate-600 max-w-2xl">
            {domain.description}
          </p>
        </div>
      </div>

      {/* 横向滚动卡片列表 */}
      <div className="domain-scroll-container overflow-x-auto pb-4">
        <div className="flex gap-6 px-1">
          {allUniversities.map((university, index) => (
            <UniversityCard
              key={university.id}
              university={university}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

