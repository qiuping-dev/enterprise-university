import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Layout } from './Layout';
import { cn } from './ui/utils';
import { 
  Book, 
  Award, 
  FileText, 
  Calendar, 
  ArrowRight, 
  User, 
  Send, 
  CalendarCheck 
} from 'lucide-react';

// 动画观察钩子 - 仅触发一次
function useAnimateOnView(options = { threshold: 0.1 }) {
  const ref = useRef<HTMLDivElement>(null);
  const [hasTriggered, setHasTriggered] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setHasTriggered(true);
        observer.unobserve(element);
      }
    }, options);

    observer.observe(element);

    return () => {
      if (element) observer.unobserve(element);
    };
  }, [options]);

  return [ref, hasTriggered] as const;
}

// 动画包装组件
const AnimatedSection = ({ 
  children, 
  className, 
  animation = "animate-fade-in", 
  delay = "0s" 
}: { 
  children: React.ReactNode; 
  className?: string; 
  animation?: string; 
  delay?: string;
}) => {
  const [ref, triggered] = useAnimateOnView();
  
  return (
    <div 
      ref={ref} 
      className={cn(className, triggered ? animation : "opacity-0")}
      style={{ animationDelay: delay }}
    >
      {children}
    </div>
  );
};

export function NewsInsightsPage() {
  const { t } = useTranslation();
  
  return (
    <Layout>
      {/* 自定义样式 - 保持原有动画效果 */}
      <style>{`
        @keyframes fadeIn {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        @keyframes slideUp {
          0% { transform: translateY(20px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        .animate-fade-in {
          animation: fadeIn 0.8s ease-in-out forwards;
        }
        .animate-slide-up {
          animation: slideUp 0.6s ease-out forwards;
        }
        /* 补充工具类 */
        .content-auto {
          content-visibility: auto;
        }
      `}</style>

      <div className="font-sans text-gray-800 bg-white">
        
        {/* 页面标题区 */}
        <section className="bg-linear-to-r from-[#0F4C81] to-[#3B82F6] text-white pt-60 pb-32 min-h-[60vh]">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <AnimatedSection animation="animate-slide-up" className="max-w-3xl mx-auto text-center">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">{t('newsInsights.hero.title')}</h1>
              <p className="text-lg sm:text-xl opacity-90">{t('newsInsights.hero.subtitle')}</p>
            </AnimatedSection>
          </div>
        </section>

        {/* 主要内容区 */}
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          
          {/* 最新公告板块 */}
          <section className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F4C81]">{t('newsInsights.announcements.title')}</h2>
              <a href="#" className="text-[#3B82F6] hover:text-[#0F4C81] transition-colors flex items-center">
                {t('newsInsights.announcements.viewAll')} <ArrowRight className="ml-2 w-4 h-4" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {(t('newsInsights.announcements.items', { returnObjects: true }) as Array<{
                category: string;
                title: string;
                description: string;
                date: string;
                viewDetails: string;
              }>).map((item, index) => {
                const icons = [Book, Award, FileText];
                const Icon = icons[index];
                return (
                  <AnimatedSection 
                    key={index}
                    delay={`${(index + 1) * 0.1}s`} 
                    className="bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-2"
                  >
                    <div className="p-6">
                      <div className="flex items-center text-[#F59E0B] mb-4">
                        <Icon className="w-5 h-5 mr-3" />
                        <span className="font-medium">{item.category}</span>
                      </div>
                      <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                      <p className="text-gray-600 mb-4 text-justify">{item.description}</p>
                      <div className="flex justify-between items-center text-sm text-gray-500">
                        <span>{item.date}</span>
                        <a href="#" className="text-[#0F4C81] hover:text-[#3B82F6] transition-colors">{item.viewDetails}</a>
                      </div>
                    </div>
                  </AnimatedSection>
                );
              })}
            </div>
          </section>

          {/* 活动预告板块 */}
          <section className="mb-16 bg-[#F3F4F6] rounded-2xl p-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F4C81] mb-4 sm:mb-0">{t('newsInsights.events.title')}</h2>
              <a href="#" className="text-[#3B82F6] hover:text-[#0F4C81] transition-colors flex items-center">
                {t('newsInsights.events.register')} <CalendarCheck className="ml-2 w-4 h-4" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(t('newsInsights.events.items', { returnObjects: true }) as Array<{
                type: string;
                date: string;
                title: string;
                description: string;
                button: string;
              }>).map((event, index) => {
                const typeColors = [
                  { bg: 'bg-blue-100', text: 'text-[#3B82F6]' },
                  { bg: 'bg-green-100', text: 'text-green-600' },
                  { bg: 'bg-purple-100', text: 'text-purple-600' },
                ];
                const colors = typeColors[index];
                return (
                  <AnimatedSection 
                    key={index}
                    delay={`${(index + 1) * 0.1}s`} 
                    className="bg-white rounded-xl shadow-md p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-2"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className={`${colors.bg} ${colors.text} rounded-lg px-3 py-1 text-sm font-medium`}>
                        {event.type}
                      </div>
                      <span className="text-gray-500 text-sm">{event.date}</span>
                    </div>
                    <h3 className="text-lg font-bold mb-3">{event.title}</h3>
                    <p className="text-gray-600 text-sm mb-4 text-justify">{event.description}</p>
                    <button className="w-full bg-[#0F4C81] text-white px-6 py-2 rounded-lg transition-all duration-300 hover:bg-[#0F4C81]/90 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/50 text-center">
                      {event.button}
                    </button>
                  </AnimatedSection>
                );
              })}
            </div>
          </section>

          {/* 精选洞见板块 */}
          <section className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F4C81]">{t('newsInsights.insights.title')}</h2>
              <a href="#" className="text-[#3B82F6] hover:text-[#0F4C81] transition-colors flex items-center">
                {t('newsInsights.insights.more')} <ArrowRight className="ml-2 w-4 h-4" />
              </a>
            </div>

            <div className="grid grid-cols-1 gap-8">
              {(t('newsInsights.insights.items', { returnObjects: true }) as Array<{
                author: string;
                date: string;
                title: string;
                description: string;
                readMore: string;
                imageAlt: string;
              }>).map((insight, index) => {
                const imageIds = [180, 48];
                const bgColors = ['bg-[#0F4C81]/10', 'bg-[#3B82F6]/10'];
                return (
                  <AnimatedSection 
                    key={index}
                    delay={`${(index + 1) * 0.1}s`} 
                    className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col md:flex-row transition-all duration-300 hover:shadow-xl hover:-translate-y-2"
                  >
                    <div className={`md:w-2/5 h-48 md:h-auto ${bgColors[index]} overflow-hidden shrink-0`}>
                      <img 
                        src={`https://picsum.photos/id/${imageIds[index]}/600/400`} 
                        alt={insight.imageAlt} 
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-110" 
                      />
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <div className="flex items-center text-gray-500 text-sm mb-3">
                        <span className="flex items-center mr-4"><User className="w-4 h-4 mr-1" /> {insight.author}</span>
                        <span className="flex items-center"><Calendar className="w-4 h-4 mr-1" /> {insight.date}</span>
                      </div>
                      <h3 className="text-xl font-bold mb-3 text-[#0F4C81]">{insight.title}</h3>
                      <p className="text-gray-600 mb-4 grow text-justify">{insight.description}</p>
                      <a href="#" className="text-[#3B82F6] hover:text-[#0F4C81] transition-colors font-medium flex items-center self-start">
                        {insight.readMore} <ArrowRight className="ml-2 w-4 h-4" />
                      </a>
                    </div>
                  </AnimatedSection>
                );
              })}
            </div>
          </section>

          {/* 订阅板块 */}
          <section className="bg-linear-to-r from-[#0F4C81] to-[#3B82F6] rounded-2xl p-8 sm:p-12 text-white">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="text-2xl sm:text-3xl font-bold mb-4">{t('newsInsights.newsletter.title')}</h2>
              <p className="mb-8 opacity-90">{t('newsInsights.newsletter.description')}</p>
              <form className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto" onSubmit={(e) => e.preventDefault()}>
                <input 
                  type="email" 
                  placeholder={t('newsInsights.newsletter.emailPlaceholder')} 
                  className="grow px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-white/50 text-gray-800"
                  required
                />
                <button type="submit" className="bg-[#F59E0B] text-white px-6 py-2 rounded-lg transition-all duration-300 hover:bg-[#F59E0B]/90 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/50 whitespace-nowrap flex items-center justify-center">
                  {t('newsInsights.newsletter.subscribe')} <Send className="ml-2 w-4 h-4" />
                </button>
              </form>
              <p className="text-sm mt-4 opacity-80">{t('newsInsights.newsletter.privacy')}</p>
            </div>
          </section>
        </main>
      </div>
    </Layout>
  );
}
