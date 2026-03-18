import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Layout } from './Layout';
import tuImage from '../assets/images/tu.jpg';
import { Leaf, GraduationCap, Handshake, Radar, ChevronRight } from 'lucide-react';

export function AiLibrary() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'student' | 'entrepreneur'>('student');
  const [counters, setCounters] = useState({
    resources: 0,
    users: 0,
    satisfaction: 0,
    industries: 0
  });
  const observerRef = useRef<IntersectionObserver | null>(null);
  const counterSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    // Load Inter font
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);

    return () => {
      document.head.removeChild(link);
    };
  }, []);

  useEffect(() => {
    const animateCounter = (key: keyof typeof counters, target: number, duration: number = 2000) => {
      const start = 0;
      const increment = target / (duration / 16);
      let current = start;
      
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          clearInterval(timer);
          current = target;
        }
        setCounters(prev => ({ ...prev, [key]: current }));
      }, 16);
    };

    observerRef.current = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter('resources', 1000);
          animateCounter('users', 20, 2000); // 20万
          animateCounter('satisfaction', 98);
          animateCounter('industries', 50);
          observerRef.current?.disconnect();
        }
      });
    }, { threshold: 0.5 });

    if (counterSectionRef.current) {
      observerRef.current.observe(counterSectionRef.current);
    }

    return () => {
      observerRef.current?.disconnect();
    };
  }, []);

  return (
    <Layout>
      <div className="font-sans text-[#1D2129] antialiased" style={{ fontFamily: "'Inter', sans-serif" }}>
        <style>{`
          .content-auto { content-visibility: auto; }
          .text-shadow { text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1); }
          .bg-gradient-primary { background: linear-gradient(135deg, #060d3d 0%, #0f1a5a 100%); }
          .bg-gradient-card { background: linear-gradient(180deg, rgba(255, 255, 255, 0.8) 0%, rgba(255, 255, 255, 0.6) 100%); backdrop-filter: blur(8px); }
          .scrollbar-hide::-webkit-scrollbar { display: none; }
          .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
          
          @keyframes float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-10px); }
          }
          .animate-float { animation: float 3s ease-in-out infinite; }
          
          @keyframes fadeIn {
            0% { opacity: 0; }
            100% { opacity: 1; }
          }
          .animate-fade-in { animation: fadeIn 0.8s ease-in-out; }
          
          @keyframes slideUp {
            0% { transform: translateY(30px); opacity: 0; }
            100% { transform: translateY(0); opacity: 1; }
          }
          .animate-slide-up { animation: slideUp 0.6s ease-out; }
          
          .shadow-soft { box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05); }
          .shadow-hover:hover { box-shadow: 0 8px 30px rgba(6, 13, 61, 0.15); }
          
          .text-primary { color: #060d3d; }
          .bg-primary { background-color: #060d3d; }
          .border-primary { border-color: #060d3d; }
          .bg-primary\\/5 { background-color: rgba(6, 13, 61, 0.05); }
          .bg-primary\\/10 { background-color: rgba(6, 13, 61, 0.1); }
          .bg-primary\\/20 { background-color: rgba(6, 13, 61, 0.2); }
          .focus\\:ring-primary\\/20:focus { box-shadow: 0 0 0 2px rgba(6, 13, 61, 0.2); }
          
          .text-secondary { color: #0f1a5a; }
          .hover\\:text-secondary:hover { color: #0f1a5a; }
          .hover\\:bg-secondary:hover { background-color: #0f1a5a; }
          
          .text-accent { color: #1a2347; }
          .bg-accent { background-color: #1a2347; }
          .bg-accent\\/10 { background-color: rgba(26, 35, 71, 0.1); }
          
          .text-dark { color: #1D2129; }
          .bg-dark { background-color: #1D2129; }
          
          /* Custom gray overrides for this page scope */
          .ai-lib-bg-gray-100 { background-color: #F7F8FA; }
          .ai-lib-bg-gray-50 { background-color: #F9FAFB; }
        `}</style>

        <main className="">
          {/* 英雄区域 */}
          <section id="home" className="relative h-screen min-h-[600px] flex items-center overflow-hidden">
            {/* Background Image - Full Screen */}
            <div className="absolute inset-0 z-0">
               <img 
                 src={tuImage} 
                 alt="AI图书馆展示" 
                 className="w-full h-full object-cover animate-fade-in" 
               />
               {/* Dark overlay for text readability - No blur, just dimming */}
               <div className="absolute inset-0 bg-black/40"></div>
            </div>

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="w-full lg:w-2/3">
                  <div className="animate-slide-up">
                   
                    
                    <h1 className="text-[clamp(2.5rem,5vw,4.5rem)] font-bold leading-tight text-white mb-6 text-shadow">
                      {t('pages.aiLibrary.heroTitle')}
                    </h1>
                    
                    <p className="text-white/90 text-lg md:text-xl mb-10 leading-relaxed max-w-2xl text-shadow">
                      {t('pages.aiLibrary.heroSubtitle')}
                    </p>
                    
                    <div className="flex flex-wrap gap-6 items-center">
                       {/* Stats - Adjusted for dark background */}
                       <div className="flex items-center space-x-4 bg-black/30 backdrop-blur-md p-2 rounded-full pr-6 border border-white/10 hover:bg-black/40 transition-colors cursor-default">
                          <div className="flex -space-x-3 pl-1">
                            {[64, 65, 66, 67].map((id) => (
                              <img key={id} src={`https://picsum.photos/id/${id}/100/100`} alt="用户" className="w-10 h-10 rounded-full border-2 border-white/20" />
                            ))}
                          </div>
                          <div className="flex flex-col">
                            <div className="flex text-yellow-300 text-xs space-x-0.5">
                              {[1,2,3,4,5].map(i => <i key={i} className="fa fa-star"></i>)}
                            </div>
                            <span className="text-xs text-white/80 font-medium mt-0.5">{t('pages.aiLibrary.userRating')}</span>
                          </div>
                       </div>
                    </div>
                  </div>
                </div>
            </div>
          </section>
          
          {/* 核心功能与生态支持区 */}
          <section id="features" className="py-24 bg-gray-50">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              {/* 第一部分：AI核心功能 */}
              <div className="mb-24">
                <div className="text-center mb-16">
                  <span className="text-primary font-semibold tracking-wider uppercase text-sm mb-3 block">{t('pages.aiLibrary.coreCapabilities.eyebrow')}</span>
                  <h2 className="text-[clamp(2rem,3.5vw,3rem)] font-bold text-dark mb-6 tracking-tight">{t('pages.aiLibrary.coreCapabilities.title')}</h2>
                  <p className="text-gray-500 max-w-2xl mx-auto text-lg">{t('pages.aiLibrary.coreCapabilities.description')}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {(() => {
                    const features = t('pages.aiLibrary.coreCapabilities.features', { returnObjects: true }) as Array<{title: string, description: string}>;
                    const images = [
                      'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80',
                      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
                      'https://images.unsplash.com/photo-1518186285589-2f7649de83e0?auto=format&fit=crop&w=800&q=80',
                      'https://images.unsplash.com/photo-1553484771-371a605b060b?auto=format&fit=crop&w=800&q=80'
                    ];
                    const icons = ['fa-globe', 'fa-bar-chart', 'fa-cogs', 'fa-chess'];
                    const links = ['/global-resources', '/data-analysis', '/enterprise-model', '/strategy-simulation'];
                    return features.map((feature, index) => ({
                      image: images[index],
                      title: feature.title,
                      desc: feature.description,
                      link: links[index],
                      icon: icons[index]
                    }));
                  })().map((feature, index) => (
                    <Link 
                      key={index} 
                      to={feature.link}
                      className="group flex flex-col bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-gray-100 h-full transform hover:-translate-y-2"
                    >
                      <div className="relative h-56 overflow-hidden">
                        <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-300 z-10"></div>
                        <div className="absolute top-4 right-4 z-20 w-10 h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center shadow-md">
                          <i className={`fa ${feature.icon} text-primary text-lg`}></i>
                        </div>
                        <img 
                          src={feature.image} 
                          alt={feature.title} 
                          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 ease-out"
                        />
                      </div>
                      
                      <div className="p-8 flex flex-col grow relative">
                        <h3 className="text-xl font-bold text-dark mb-3 group-hover:text-primary transition-colors">
                          {feature.title}
                        </h3>
                        <p className="text-gray-500 text-sm leading-relaxed mb-6 grow">
                          {feature.desc}
                        </p>
                        <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between text-sm">
                          <span className="font-bold text-gray-300 group-hover:text-primary transition-colors">0{index + 1}</span>
                          <span className="text-primary font-medium flex items-center">
                            {t('pages.aiLibrary.coreCapabilities.exploreFeature')} <i className="fa fa-long-arrow-right ml-2 transform group-hover:translate-x-1 transition-transform"></i>
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* 第二部分：生态赋能服务 */}
              <div className="relative">
                {/* 背景装饰 */}
                <div className="absolute inset-0 bg-white rounded-[3rem] shadow-soft -z-10 transform -skew-y-1 origin-left"></div>
                
                <div className="py-16 px-4 md:px-12">
                  <div className="flex flex-col md:flex-row justify-between items-end mb-12">
                    <div className="md:w-2/3">
                      <span className="text-primary font-semibold tracking-wider uppercase text-sm mb-3 block">{t('pages.aiLibrary.ecosystem.eyebrow')}</span>
                      <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-bold text-dark mb-4">{t('pages.aiLibrary.ecosystem.title')}</h2>
                      <p className="text-gray-500 text-lg">{t('pages.aiLibrary.ecosystem.description')}</p>
                    </div>
                   
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {(() => {
                      const services = t('pages.aiLibrary.ecosystem.services', { returnObjects: true }) as Array<{title: string, subtitle: string, description: string}>;
                      const links = ['/innovation-cases', '/academic-research', '/collaboration', '/news'];
                      const Icons = [Leaf, GraduationCap, Handshake, Radar];
                      return services.map((service, idx) => ({
                        title: service.title,
                        subtitle: service.subtitle,
                        desc: service.description,
                        link: links[idx],
                        color: 'bg-gray-100 text-gray-700',
                        Icon: Icons[idx]
                      }));
                    })().map((item, idx) => (
                      <Link 
                        key={idx} 
                        to={item.link}
                        className="group flex items-start p-6 rounded-2xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-100 hover:shadow-xl transition-all duration-300"
                      >
                        <div className={`w-16 h-16 rounded-2xl ${item.color} flex items-center justify-center text-2xl shrink-0 mr-6 group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
                          <item.Icon size={32} />
                        </div>
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="text-xl font-bold text-dark group-hover:text-primary transition-colors">{item.title}</h3>
                            <span className="text-xs font-bold text-gray-300 uppercase tracking-wider group-hover:text-gray-400 transition-colors">{item.subtitle}</span>
                          </div>
                          <p className="text-gray-500 text-sm leading-relaxed mb-0 group-hover:text-gray-600">
                            {item.desc}
                          </p>
                        </div>
                        <div className="ml-auto self-center opacity-0 group-hover:opacity-100 transform translate-x-[-10px] group-hover:translate-x-0 transition-all duration-300">
                          <ChevronRight className="text-gray-300 hover:text-primary" size={20} />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
          
          {/* 场景切换区 */}
          <section id="scenarios" className="py-16 bg-white">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-bold text-dark mb-4">{t('pages.aiLibrary.scenarios.title')}</h2>
                <p className="text-gray-500 max-w-2xl mx-auto">{t('pages.aiLibrary.scenarios.description')}</p>
              </div>
              
              <div className="max-w-4xl mx-auto">
                {/* 场景切换选项卡 */}
                <div className="flex border-b border-gray-200 mb-8">
                  <button 
                    onClick={() => setActiveTab('student')}
                    className={`scenario-tab py-4 px-6 font-medium ${activeTab === 'student' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700 transition-colors'}`}
                  >
                    {t('pages.aiLibrary.tabStudent')}
                  </button>
                  <button 
                    onClick={() => setActiveTab('entrepreneur')}
                    className={`scenario-tab py-4 px-6 font-medium ${activeTab === 'entrepreneur' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700 transition-colors'}`}
                  >
                    {t('pages.aiLibrary.tabEntrepreneur')}
                  </button>
                </div>
                
                {/* 学生场景内容 */}
                <div className={`scenario-content ${activeTab === 'student' ? '' : 'hidden'}`}>
                  <div className="ai-lib-bg-gray-50 rounded-xl p-8 shadow-soft">
                    <div className="flex flex-col md:flex-row items-center">
                      <div className="w-full md:w-1/2 mb-8 md:mb-0 md:pr-8">
                        <h3 className="text-2xl font-bold text-dark mb-4">{t('pages.aiLibrary.scenarios.student.title')}</h3>
                        <ul className="space-y-4">
                          {(t('pages.aiLibrary.scenarios.student.features', { returnObjects: true }) as string[]).map((feature, idx) => (
                            <li key={idx} className="flex items-start">
                              <i className="fa fa-check-circle text-primary mt-1 mr-3"></i>
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                        <Link to="/contact?type=individual" className="mt-8 inline-block bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-secondary transition-colors">
                          {t('pages.aiLibrary.scenarios.student.cta')}
                        </Link>
                      </div>
                      <div className="w-full md:w-1/2">
                        <div className="rounded-xl overflow-hidden shadow-lg">
                          <img src="https://cdn.pixabay.com/photo/2023/01/26/02/15/books-7744938_640.jpg" alt="学生场景展示" className="w-full h-auto" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* 企业家场景内容 */}
                <div className={`scenario-content ${activeTab === 'entrepreneur' ? '' : 'hidden'}`}>
                  <div className="ai-lib-bg-gray-50 rounded-xl p-8 shadow-soft">
                    <div className="flex flex-col md:flex-row items-center">
                      <div className="w-full md:w-1/2 mb-8 md:mb-0 md:pr-8">
                        <h3 className="text-2xl font-bold text-dark mb-4">{t('pages.aiLibrary.scenarios.entrepreneur.title')}</h3>
                        <ul className="space-y-4">
                          {(t('pages.aiLibrary.scenarios.entrepreneur.features', { returnObjects: true }) as string[]).map((feature, idx) => (
                            <li key={idx} className="flex items-start">
                              <i className="fa fa-check-circle text-primary mt-1 mr-3"></i>
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                        <Link to="/contact?type=corporate" className="mt-8 inline-block bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-secondary transition-colors">
                          {t('pages.aiLibrary.scenarios.entrepreneur.cta')}
                        </Link>
                      </div>
                      <div className="w-full md:w-1/2">
                        <div className="rounded-xl overflow-hidden shadow-lg">
                          <img src="https://cdn.pixabay.com/photo/2020/11/01/21/45/architecture-5705042_640.jpg" alt="企业家场景展示" className="w-full h-auto" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
          
          {/* 热门资源区 */}
          <section id="resources" className="py-16 ai-lib-bg-gray-50">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
                <div>
                  <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-bold text-dark mb-4">{t('pages.aiLibrary.resources.title')}</h2>
                  <p className="text-gray-500 max-w-2xl">{t('pages.aiLibrary.resources.description')}</p>
                </div>
                <Link to="/resource-library" className="text-primary font-medium flex items-center hover:text-secondary transition-colors mt-4 md:mt-0">
                  {t('pages.aiLibrary.resources.viewAll')} <i className="fa fa-arrow-right ml-2"></i>
                </Link>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {(t('pages.aiLibrary.resources.items', { returnObjects: true }) as Array<{title: string, description: string, type: string, date: string, views: string}>).map((resource, idx) => {
                  const images = [
                    'https://picsum.photos/id/28/600/400',
                    'https://picsum.photos/id/42/600/400',
                    'https://picsum.photos/id/65/600/400'
                  ];
                  const resourceTypeKey = `pages.aiLibrary.resources.resourceTypes.${resource.type}`;
                  return (
                    <div key={idx} className="bg-white rounded-xl shadow-soft overflow-hidden hover:shadow-hover transition-all duration-300">
                      <div className="h-48 overflow-hidden">
                        <img src={images[idx]} alt={resource.title} className="w-full h-full object-cover transition-transform duration-500 hover:scale-110" />
                      </div>
                      <div className="p-6">
                        <div className="flex items-center mb-3">
                          <span className="bg-primary/10 text-primary text-xs px-3 py-1 rounded-full">{t(resourceTypeKey)}</span>
                          <span className="ml-2 text-gray-400 text-sm">{resource.date}</span>
                        </div>
                        <h3 className="text-xl font-bold text-dark mb-2 line-clamp-2">{resource.title}</h3>
                        <p className="text-gray-500 text-sm mb-4 line-clamp-2">{resource.description}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <i className="fa fa-eye text-gray-400 mr-1"></i>
                            <span className="text-gray-400 text-sm">{resource.views}{t('pages.aiLibrary.resources.views')}</span>
                          </div>
                          <button className="text-primary font-medium text-sm hover:text-secondary transition-colors">
                            {t('pages.aiLibrary.resources.freeDownload')}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
          
          {/* 数据统计区 */}
          <section className="py-16 bg-gradient-primary text-white" ref={counterSectionRef}>
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                <div className="p-4">
                  <div className="text-4xl md:text-5xl font-bold mb-2">{Math.floor(counters.resources)}+</div>
                  <p className="text-white/80">{t('pages.aiLibrary.stats.resources')}</p>
                </div>
                <div className="p-4">
                  <div className="text-4xl md:text-5xl font-bold mb-2">{Math.floor(counters.users)}万+</div>
                  <p className="text-white/80">{t('pages.aiLibrary.stats.users')}</p>
                </div>
                <div className="p-4">
                  <div className="text-4xl md:text-5xl font-bold mb-2">{Math.floor(counters.satisfaction)}%</div>
                  <p className="text-white/80">{t('pages.aiLibrary.stats.satisfaction')}</p>
                </div>
                <div className="p-4">
                  <div className="text-4xl md:text-5xl font-bold mb-2">{Math.floor(counters.industries)}+</div>
                  <p className="text-white/80">{t('pages.aiLibrary.stats.industries')}</p>
                </div>
              </div>
            </div>
          </section>
          
          {/* 用户评价区 */}
          <section className="py-16 bg-white">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-bold text-dark mb-4">{t('pages.aiLibrary.reviews.title')}</h2>
                <p className="text-gray-500 max-w-2xl mx-auto">{t('pages.aiLibrary.reviews.description')}</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {(t('pages.aiLibrary.reviews.items', { returnObjects: true }) as Array<{name: string, role: string, rating: number, comment: string}>).map((review, idx) => {
                  const images = [
                    'https://picsum.photos/id/64/100/100',
                    'https://picsum.photos/id/65/100/100',
                    'https://picsum.photos/id/66/100/100'
                  ];
                  return (
                    <div key={idx} className="ai-lib-bg-gray-50 rounded-xl p-6 shadow-soft">
                      <div className="flex items-center mb-4">
                        <img src={images[idx]} alt="用户头像" className="w-12 h-12 rounded-full mr-4" />
                        <div>
                          <h4 className="font-bold text-dark">{review.name}</h4>
                          <p className="text-gray-400 text-sm">{review.role}</p>
                        </div>
                      </div>
                      <div className="flex mb-3">
                        {[1, 2, 3, 4, 5].map(i => (
                          <i key={i} className={`fa ${i <= Math.floor(review.rating) ? 'fa-star' : i === Math.ceil(review.rating) && review.rating % 1 !== 0 ? 'fa-star-half-o' : 'fa-star-o'} text-yellow-300`}></i>
                        ))}
                      </div>
                      <p className="text-gray-500">"{review.comment}"</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
          
          {/* 行动召唤区 */}
          <section className="py-16 ai-lib-bg-gray-50">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="bg-gradient-primary rounded-3xl overflow-hidden shadow-xl">
                <div className="flex flex-col md:flex-row items-center">
                  <div className="w-full md:w-2/3 p-8 md:p-12 text-white">
                    <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-bold mb-4">{t('pages.aiLibrary.cta.title')}</h2>
                    <p className="text-white/80 text-lg mb-8 max-w-xl">
                      {t('pages.aiLibrary.cta.description')}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4">
                      <button className="bg-white text-primary px-8 py-3 rounded-lg font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 flex items-center justify-center">
                        <i className="fa fa-user-plus mr-2"></i> {t('pages.aiLibrary.cta.register')}
                      </button>
                      <button className="bg-transparent text-white border border-white/30 px-8 py-3 rounded-lg font-medium hover:bg-white/10 transition-all duration-300 flex items-center justify-center">
                        <i className="fa fa-calendar mr-2"></i> {t('pages.aiLibrary.cta.demo')}
                      </button>
                    </div>
                  </div>
                  <div className="w-full md:w-1/3 relative h-64 md:h-auto">
                    <img src="https://picsum.photos/id/119/600/800" alt="AI图书馆" className="absolute inset-0 w-full h-full object-cover" />
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </Layout>
  );
}

