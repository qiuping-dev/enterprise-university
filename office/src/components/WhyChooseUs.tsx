import { GraduationCap, Briefcase, Award, Heart } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ImageWithFallback } from '../pages/figma/ImageWithFallback';
import zImage from '../assets/images/z.png';
import sImage from '../assets/images/s.png';
import jImage from '../assets/images/j.png';
import zsImage from '../assets/images/zs.png';

interface WhyChooseUsProps {
  universityName?: string;
}

type WhyChooseUsSection = {
  id: string;
  title: string;
  subtitle: string;
  question: string;
  description: string;
  imagePosition: 'left' | 'right';
};

type WhyChooseUsContent = {
  cover: {
    defaultUniversityName: string;
    titleSuffix: string;
    subtitle: string;
  };
  sections: WhyChooseUsSection[];
};

export default function WhyChooseUs({ universityName }: WhyChooseUsProps) {
  const { t, i18n } = useTranslation();
  const content = useMemo(
    () =>
      t('pages.whyChooseUs', {
        returnObjects: true,
      }) as WhyChooseUsContent,
    [i18n.resolvedLanguage, t],
  );

  const sectionVisuals = useMemo(
    () => [
      { image: jImage, icon: GraduationCap },
      { image: zImage, icon: Briefcase },
      { image: zsImage, icon: Award },
      { image: sImage, icon: Heart },
    ],
    [],
  );

  const sections = content.sections.map((section, index) => ({
    ...section,
    image: sectionVisuals[index]?.image ?? jImage,
    icon: sectionVisuals[index]?.icon ?? GraduationCap,
  }));

  const displayUniversityName = (universityName || content.cover.defaultUniversityName).split('—')[0];

  return (
    <div className="min-h-screen bg-white">
      {/* 封面页 */}
      <div className="h-screen flex items-center justify-center relative px-16 py-8">
        <div className="text-center">
          <h1 
            className="text-slate-900 mb-4 tracking-tight font-black text-center"
            style={{ 
              fontSize: 'clamp(2.5rem, 5vw, 4rem)',
              textShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}
          >
            {displayUniversityName}<br/>{content.cover.titleSuffix}
          </h1>
          <p className="text-3xl text-slate-500 tracking-wide">{content.cover.subtitle}</p>
        </div>
        <div className="absolute bottom-16 right-16 text-right">
          <p className="text-sm text-slate-400">2025</p>
        </div>
      </div>

      {/* 内容页面 */}
      {sections.map((section, index) => {
        const Icon = section.icon;
        return (
          <div key={index} className="min-h-screen flex">
            {section.imagePosition === 'left' ? (
              <>
                {/* 左侧图片 */}
                <div className="w-3/5 relative overflow-hidden">
                  <ImageWithFallback 
                    src={section.image} 
                    alt={section.title}
                    className="w-full h-screen object-cover"
                  />
                  <div className="absolute bottom-12 left-12 text-white">
                    <div className="bg-white/10 backdrop-blur-sm px-6 py-3 inline-block">
                      <span className="text-sm uppercase tracking-widest">{section.id}</span>
                    </div>
                  </div>
                </div>
                {/* 右侧内容 */}
                <div className="w-2/5 flex items-center px-16 py-24">
                  <div>
                    <div className="mb-8">
                      <Icon className="w-12 h-12 text-slate-300" strokeWidth={1} />
                    </div>
                    <h2 className="text-5xl text-slate-900 mb-4 leading-tight">
                      {section.title}
                    </h2>
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-400 mb-12">
                      {section.subtitle}
                    </p>
                    <div className="space-y-6">
                      <h3 className="text-2xl text-slate-800">{section.question}</h3>
                      <p className="text-slate-600 leading-loose">
                        {section.description}
                      </p>
                    </div>
                    <div className="mt-12 flex items-center gap-4">
                      <div className="w-12 h-px bg-slate-300"></div>
                      <span className="text-xs text-slate-400">{section.id}</span>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* 左侧内容 */}
                <div className="w-2/5 flex items-center px-16 py-24">
                  <div>
                    <div className="mb-8">
                      <Icon className="w-12 h-12 text-slate-300" strokeWidth={1} />
                    </div>
                    <h2 className="text-5xl text-slate-900 mb-4 leading-tight">
                      {section.title}
                    </h2>
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-400 mb-12">
                      {section.subtitle}
                    </p>
                    <div className="space-y-6">
                      <h3 className="text-2xl text-slate-800">{section.question}</h3>
                      <p className="text-slate-600 leading-loose">
                        {section.description}
                      </p>
                    </div>
                    <div className="mt-12 flex items-center gap-4">
                      <div className="w-12 h-px bg-slate-300"></div>
                      <span className="text-xs text-slate-400">{section.id}</span>
                    </div>
                  </div>
                </div>
                {/* 右侧图片 */}
                <div className="w-3/5 relative overflow-hidden">
                  <ImageWithFallback 
                    src={section.image} 
                    alt={section.title}
                    className="w-full h-screen object-cover"
                  />
                  <div className="absolute bottom-12 right-12 text-white">
                    <div className="bg-white/10 backdrop-blur-sm px-6 py-3 inline-block">
                      <span className="text-sm uppercase tracking-widest">{section.id}</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        );
      })}

    </div>
  );
}

