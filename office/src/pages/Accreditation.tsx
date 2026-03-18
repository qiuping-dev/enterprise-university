import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Shield, Globe, University, Book, User, 
  CheckCircle, LineChart, ArrowLeftRight, Lock, RefreshCw, 
  Award, ArrowRight, Mail, Phone, MapPin, Clock,
  Linkedin, Twitter, Facebook, Instagram
} from 'lucide-react';
import bqVideo from '../assets/images/rz.mp4';
import bacLogo from '../assets/images/logo.png';

export function Accreditation() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  
  // Scroll handling for hash links
  useEffect(() => {
    const handleHashScroll = () => {
      const hash = window.location.hash;
      if (hash) {
        const targetId = hash.substring(1);
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };

    // Handle initial load
    handleHashScroll();

    // Add event listener for hash changes
    window.addEventListener('hashchange', handleHashScroll);
    return () => window.removeEventListener('hashchange', handleHashScroll);
  }, []);

  return (
    <div className="font-serif text-[#1A1A2E] bg-[#F8F9FA]">
      {/* 英雄区（视频背景） */}
      <section className="relative h-[100vh] w-full overflow-hidden flex items-center justify-center">
        {/* 视频背景容器 */}
        <div className="absolute top-0 left-0 w-full h-full z-0">
          <video 
            className="w-full h-full object-cover" 
            autoPlay 
            muted 
            loop 
            playsInline
          >
            <source src={bqVideo} type="video/mp4" />
          </video>
          {/* 遮罩层 - 确保在视频之上 */}
          <div className="absolute top-0 left-0 w-full h-full"></div>
        </div>
        
        <div className="container mx-auto px-4 text-center relative z-10 max-w-4xl text-white">
          <div className="absolute -top-[30px] left-1/2 -translate-x-1/2 w-[80px] h-[3px] bg-[#D4AF37]"></div>
          
          <div className="mb-8 opacity-90 flex justify-center">
            <div className="flex items-center gap-4 bg-white/10 px-6 py-3 rounded-full backdrop-blur-md border border-white/20">
              <img src={bacLogo} alt="British Accreditation Council Logo" className="w-12 h-auto object-contain drop-shadow-lg opacity-90" />
              <span className="text-lg font-semibold tracking-wide text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]" style={{ WebkitTextStroke: '1px rgba(255,255,255,0.5)', textStroke: '1px rgba(255,255,255,0.5)' } as React.CSSProperties}>{t('accreditation.hero.bacName')}</span>
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold mb-7 tracking-tight drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)] text-white" style={{ WebkitTextStroke: '2px rgba(255,255,255,0.6)', textStroke: '2px rgba(255,255,255,0.6)' } as React.CSSProperties}>
            {t('accreditation.hero.title')}
          </h1>
          <p className="text-xl md:text-2xl mb-10 opacity-100 leading-relaxed font-medium drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] text-white text-center" style={{ WebkitTextStroke: '1px rgba(255,255,255,0.5)', textStroke: '1px rgba(255,255,255,0.5)' } as React.CSSProperties}>
            {t('accreditation.hero.subtitle')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="#bac-accreditation" className="px-8 py-3 bg-white text-[#0A2463] font-bold rounded-md hover:bg-[#F8F9FA] hover:-translate-y-1 shadow-lg transition-all duration-300">
              {t('accreditation.hero.cta')}
            </a>
           
          </div>
        </div>
      </section>

      {/* BAC 认证详情 */}
      <section id="bac-accreditation" className="py-32 relative">
        <div className="absolute top-0 left-0 w-full h-[5px] bg-gradient-to-r from-[#0A2463] via-[#D4AF37] to-[#0A2463]"></div>
        <div className="container mx-auto px-4">
          <div className="text-center mb-20 relative">
            <div className="flex justify-center mb-8">
               <img src={bacLogo} alt="BAC Logo" className="h-20 w-auto object-contain" />
            </div>
            <div className="inline-flex items-center justify-center gap-3 mb-6 bg-[#0A2463]/5 px-6 py-2 rounded-full border border-[#0A2463]/10">
              <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse"></span>
              <span className="text-[#0A2463] font-bold tracking-wide uppercase text-sm">{t('accreditation.bacAccreditation.globalStandard')}</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-[#0A2463] inline-block relative px-5 pb-4 leading-tight">
              {t('accreditation.bacAccreditation.title')}
              <span className="absolute bottom-[-15px] left-1/2 -translate-x-1/2 w-[100px] h-[4px] bg-[#D4AF37] rounded-sm"></span>
            </h2>
            <p className="max-w-4xl mx-auto mt-8 text-[#555555] text-lg leading-relaxed">
              {t('accreditation.bacAccreditation.description')}
            </p>
          </div>

          {/* BAC 核心价值网格 */}
          <div className="relative py-24 mb-16 overflow-hidden">
             {/* Connecting Arc SVG */}
             <div className="absolute top-1/2 left-0 w-full -translate-y-[60%] z-0 flex justify-center pointer-events-none">
               <svg width="1200" height="300" viewBox="0 0 1200 300" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full max-w-6xl">
                 <path 
                   d="M100,200 C250,50 350,50 500,200 C650,350 750,350 900,200 C1050,50 1150,50 1300,200" 
                   stroke="url(#arc-gradient)" 
                   strokeWidth="3" 
                   strokeLinecap="round"
                 />
                 <defs>
                   <linearGradient id="arc-gradient" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
                     <stop offset="0%" stopColor="#4361EE" stopOpacity="0.5" />
                     <stop offset="50%" stopColor="#4CC9F0" stopOpacity="0.5" />
                     <stop offset="100%" stopColor="#F72585" stopOpacity="0.5" />
                   </linearGradient>
                 </defs>
               </svg>
             </div>

             <div className="container mx-auto px-4 relative z-10">
                <div className="flex flex-col md:flex-row justify-center items-center gap-8 md:gap-16">
                  {[
                    { 
                      icon: Shield,
                      titleKey: "authority",
                      color: "from-[#4361EE] to-[#3A0CA3]", // Blue gradient
                      shadow: "shadow-[0_20px_50px_-12px_rgba(67,97,238,0.5)]"
                    },
                    { 
                      icon: Globe,
                      titleKey: "global",
                      color: "from-[#4CC9F0] to-[#4895EF]", // Light Blue gradient
                      shadow: "shadow-[0_20px_50px_-12px_rgba(76,201,240,0.5)]"
                    },
                    { 
                      icon: University,
                      titleKey: "excellence",
                      color: "from-[#F72585] to-[#B5179E]", // Pink gradient
                      shadow: "shadow-[0_20px_50px_-12px_rgba(247,37,133,0.5)]"
                    }
                  ].map((item, index) => {
                    const coreValue = t(`accreditation.bacAccreditation.coreValues.${item.titleKey}`, { returnObjects: true }) as { title: string; subtitle: string; desc: string };
                    return (
                    <div key={index} className={`group flex flex-col items-center text-center max-w-[320px] ${index === 1 ? 'md:mt-24' : 'md:-mt-8'}`}>
                      {/* Hexagon-like Container */}
                      <div 
                        className={`w-64 h-64 rounded-[3rem] bg-gradient-to-br ${item.color} p-1 flex flex-col items-center justify-center text-white relative transition-transform duration-500 hover:-translate-y-4 hover:scale-105 ${item.shadow}`}
                      >
                         <div className="bg-white/10 backdrop-blur-sm w-full h-full rounded-[2.8rem] flex flex-col items-center justify-center p-6 border border-white/20">
                            <div className="mb-4 p-4 bg-white/20 rounded-2xl">
                              <item.icon size={40} className="text-white" />
                            </div>
                            <h3 className="text-2xl font-bold mb-1">{coreValue.title}</h3>
                            <p className="text-sm font-medium opacity-80 tracking-wider mb-4 uppercase">{coreValue.subtitle}</p>
                         </div>
                      </div>
                      
                      {/* Text Description */}
                      <div className="mt-8 px-4">
                         <h4 className="font-bold text-[#0A2463] text-lg mb-2">{coreValue.title}</h4>
                         <p className="text-gray-500 text-base leading-relaxed">
                           {coreValue.desc}
                         </p>
                      </div>
                    </div>
                  );
                  })}
                </div>
             </div>
          </div>

          {/* 认证标准细节 - 左右布局 */}
          <div className="bg-[#0A2463] rounded-3xl overflow-hidden shadow-2xl relative">
            <div className="absolute top-0 right-0 w-1/2 h-full bg-[#D4AF37]/10 skew-x-12 transform origin-bottom"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
              <div className="p-12 md:p-16 flex flex-col justify-center relative z-10">
                <div className="inline-block bg-[#D4AF37] text-white px-4 py-1 rounded-sm text-xs font-bold tracking-widest mb-6 w-fit">{t('accreditation.bacAccreditation.standards.badge')}</div>
                <h3 className="text-3xl md:text-4xl font-bold text-white mb-8">
                  {t('accreditation.bacAccreditation.standards.title')}
                </h3>
                <div className="space-y-8">
                  {(t('accreditation.bacAccreditation.standards.items', { returnObjects: true }) as Array<{ title: string; desc: string }>).map((item, idx) => (
                    <div key={idx} className="flex items-start group">
                      <div className="mt-1 mr-4 p-1 bg-[#D4AF37] rounded-full group-hover:scale-125 transition-transform duration-300">
                        <CheckCircle className="w-4 h-4 text-[#0A2463]" />
                      </div>
                      <div>
                        <h4 className="text-xl font-bold text-white mb-1">{item.title}</h4>
                        <p className="text-white/70 text-sm">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-10 pt-10 border-t border-white/10">
                  <p className="text-white/80 italic text-lg">
                    "{t('accreditation.bacAccreditation.standards.quote')}"
                  </p>
                </div>
              </div>
              <div className="bg-[#F8F9FA] p-12 md:p-16 flex flex-col justify-center relative">
                <div className="space-y-6">
                  <div className="bg-white p-8 rounded-xl shadow-md border-l-4 border-[#0A2463]">
                    <h4 className="text-[#0A2463] font-bold text-xl mb-3 flex items-center">
                      <LineChart className="w-5 h-5 mr-2 text-[#D4AF37]" />
                      {t('accreditation.bacAccreditation.standards.supervision.title')}
                    </h4>
                    <p className="text-gray-600">
                      {t('accreditation.bacAccreditation.standards.supervision.desc')}
                    </p>
                  </div>
                  <div className="bg-white p-8 rounded-xl shadow-md border-l-4 border-[#D4AF37]">
                    <h4 className="text-[#0A2463] font-bold text-xl mb-3 flex items-center">
                      <Book className="w-5 h-5 mr-2 text-[#D4AF37]" />
                      {t('accreditation.bacAccreditation.standards.coverage.title')}
                    </h4>
                    <p className="text-gray-600">
                      {t('accreditation.bacAccreditation.standards.coverage.desc')}
                    </p>
                  </div>
                  <div className="mt-8 text-center">
                    <p className="text-sm text-gray-500 mb-4">{t('accreditation.bacAccreditation.standards.verifyText')}</p>
                    <a 
                      href="https://www.the-bac.org/" 
                      target="_blank" 
                      rel="noreferrer" 
                      className="inline-flex items-center justify-center px-8 py-3 bg-white border-2 border-[#0A2463] text-[#0A2463] font-bold rounded-md hover:bg-[#0A2463] hover:text-white transition-all duration-300"
                    >
                      {t('accreditation.bacAccreditation.standards.visitBac')}
                      <ArrowLeftRight className="w-4 h-4 ml-2" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 认证体系 */}
      <section id="accreditation" className="py-32 bg-[#F8F9FA] relative border-t border-gray-200">
        <div className="absolute top-0 left-0 w-full h-[5px] bg-gradient-to-r from-[#0A2463] via-[#D4AF37] to-[#0A2463]"></div>
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold text-[#0A2463] inline-block relative px-5 pb-4">
              {t('accreditation.qualitySystem.title')}
              <span className="absolute bottom-[-15px] left-1/2 -translate-x-1/2 w-[100px] h-[4px] bg-[#D4AF37] rounded-sm"></span>
            </h2>
            <p className="max-w-3xl mx-auto mt-8 text-[#555555] text-lg leading-relaxed">
              {t('accreditation.qualitySystem.description')}
            </p>
          </div>

          {/* 认证范围 */}
          <div className="mb-20">
            <div className="max-w-4xl mx-auto">
              <div className="bg-white rounded-lg shadow-xl p-12 text-center relative overflow-hidden group hover:-translate-y-3 transition-all duration-400">
                 <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-[#0A2463] to-[#D4AF37] scale-x-0 group-hover:scale-x-100 transition-transform duration-400 origin-left"></div>
                <h3 className="text-3xl font-bold text-[#0A2463] mb-4 relative inline-block pb-3 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-[#D4AF37]">
                  {t('accreditation.qualitySystem.scope.title')}
                </h3>
                <p className="mb-10 text-lg text-[#555555]">{t('accreditation.qualitySystem.scope.subtitle')}</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {[
                    { icon: University, index: 0 },
                    { icon: Book, index: 1 },
                    { icon: User, index: 2 }
                  ].map((item, idx) => {
                    const scopeItem = (t('accreditation.qualitySystem.scope.items', { returnObjects: true }) as Array<{ title: string; desc: string }>)[item.index];
                    return (
                    <div key={idx} className="p-8 bg-[#F8F9FA] rounded-lg border border-gray-100 hover:shadow-md transition-shadow">
                      <item.icon className="w-10 h-10 text-[#0A2463] mx-auto mb-4" />
                      <h5 className="font-bold text-xl mb-2 text-[#0A2463]">{scopeItem.title}</h5>
                      <p className="text-sm text-[#555555]">{scopeItem.desc}</p>
                    </div>
                  );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* 认证流程 */}
          <div className="relative py-16">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 relative z-10">
              {(t('accreditation.qualitySystem.process.items', { returnObjects: true }) as Array<{ step: string; title: string; desc: string }>).map((item, idx) => {
                const colors = ["#00BCD4", "#8BC34A", "#F44336"]; // Cyan, Light Green, Red
                const itemColor = colors[idx];
                return (
                <div key={idx} className="relative flex flex-col items-center group">
                   {/* Circular Dashed Border Container */}
                   <div 
                     className="w-56 h-56 sm:w-64 sm:h-64 md:w-72 md:h-72 rounded-full border-2 md:border-4 border-dashed border-gray-200 flex flex-col items-center justify-center relative bg-white transition-all duration-500 group-hover:border-solid group-hover:scale-105 group-hover:shadow-xl z-10 min-h-56 sm:min-h-64 md:min-h-72"
                     style={{ borderColor: idx === 1 ? itemColor : undefined }} // Middle one can be active by default or on hover
                   >
                      {/* Hover effect to change border color */}
                      <div className={`absolute inset-0 rounded-full border-2 md:border-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500`} style={{ borderColor: itemColor }}></div>

                      <div className="mb-2 sm:mb-3 md:mb-4">
                        {idx === 0 && <Book size={24} className="sm:w-7 sm:h-7 md:w-8 md:h-8" style={{ color: itemColor }} />}
                        {idx === 1 && <User size={24} className="sm:w-7 sm:h-7 md:w-8 md:h-8" style={{ color: itemColor }} />}
                        {idx === 2 && <Award size={24} className="sm:w-7 sm:h-7 md:w-8 md:h-8" style={{ color: itemColor }} />}
                      </div>

                      <h3 className="text-base sm:text-lg md:text-xl font-bold text-[#0A2463] mb-1 sm:mb-2 px-2 sm:px-3 md:px-4 text-center leading-tight">{item.title}</h3>
                      
                      <p className="text-gray-500 text-xs sm:text-sm px-3 sm:px-4 md:px-6 text-center leading-relaxed transition-all line-clamp-4 sm:line-clamp-none">
                        {item.desc}
                      </p>

                      <div className="absolute -bottom-4 sm:-bottom-5 md:-bottom-6 bg-white px-2 sm:px-3 md:px-4">
                         <span className="text-2xl sm:text-3xl md:text-4xl font-black text-gray-200 group-hover:text-gray-800 transition-colors duration-300">{item.step}</span>
                      </div>
                   </div>

                   {/* Connecting Arrows (Desktop only) */}
                   {idx < 2 && (
                     <div className="hidden md:block absolute top-1/2 -right-[35%] w-[70%] h-16 z-0 transform -translate-y-1/2 opacity-100">
                        <svg width="100%" height="100%" viewBox="0 0 100 40" preserveAspectRatio="none" style={{ overflow: 'visible' }}>
                           <path 
                             d="M0,20 Q50,5 100,20" 
                             fill="none" 
                             stroke={idx === 0 ? "#00BCD4" : "#8BC34A"} 
                             strokeWidth="4" 
                             strokeDasharray="6,4"
                             strokeLinecap="round"
                             markerEnd={`url(#arrowhead-${idx})`}
                           />
                           <defs>
                             <marker id={`arrowhead-${idx}`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                               <path d="M0,0 L8,4 L0,8" fill="none" stroke={idx === 0 ? "#00BCD4" : "#8BC34A"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                             </marker>
                           </defs>
                        </svg>
                     </div>
                   )}
                </div>
              );
              })}
            </div>
          </div>

          {/* 质量保障 */}
          <div className="mt-24">
            <h3 className="text-center mb-12 text-3xl font-bold text-[#0A2463]">{t('accreditation.qualitySystem.assurance.title')}</h3>
            <div className="flex flex-wrap gap-12 justify-center">
              {[
                { icon: CheckCircle, index: 0 },
                { icon: LineChart, index: 1 },
                { icon: ArrowLeftRight, index: 2 },
                { icon: Lock, index: 3 },
                { icon: RefreshCw, index: 4 }
              ].map((item, idx) => {
                const assuranceItem = (t('accreditation.qualitySystem.assurance.items', { returnObjects: true }) as Array<{ text: string }>)[item.index];
                return (
                <div key={idx} className="text-center group w-[160px] transition-all duration-400 hover:-translate-y-2">
                  <div className="w-[110px] h-[110px] bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg border border-[#0A2463]/10 transition-all duration-400 group-hover:bg-[#0A2463]">
                    <item.icon className="w-12 h-12 text-[#0A2463] transition-all duration-400 group-hover:text-white group-hover:scale-110" />
                  </div>
                  <p className="font-semibold text-[#0A2463] text-lg">{assuranceItem.text}</p>
                </div>
              );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 联系我们 */}
      <section id="contact" className="py-32 bg-[#F8F9FA] relative">
        <div className="absolute top-0 left-0 w-full h-[5px] bg-gradient-to-r from-[#0A2463] via-[#D4AF37] to-[#0A2463]"></div>
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold text-[#0A2463] inline-block relative px-5 pb-4">
              {t('accreditation.contact.title')}
              <span className="absolute bottom-[-15px] left-1/2 -translate-x-1/2 w-[100px] h-[4px] bg-[#D4AF37] rounded-sm"></span>
            </h2>
            <p className="max-w-3xl mx-auto mt-8 text-[#555555] text-lg leading-relaxed">
              {t('accreditation.contact.description')}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="bg-white rounded-lg p-12 shadow-xl h-full hover:-translate-y-2 transition-transform relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-[#0A2463] to-[#D4AF37]"></div>
              <h3 className="text-2xl font-bold text-[#0A2463] mb-8 relative inline-block pb-3 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-[50px] after:h-[2px] after:bg-[#D4AF37]">
                {t('accreditation.contact.methods.title')}
              </h3>
              <div className="space-y-6 mb-10">
                <p className="flex items-center text-[#555555] text-lg">
                  <Mail className="w-5 h-5 text-[#D4AF37] mr-4" />
                  {t('accreditation.contact.methods.email')}
                </p>
                <p className="flex items-center text-[#555555] text-lg">
                  <Phone className="w-5 h-5 text-[#D4AF37] mr-4" />
                  {t('accreditation.contact.methods.phone')}
                </p>
                <p className="flex items-center text-[#555555] text-lg">
                  <MapPin className="w-5 h-5 text-[#D4AF37] mr-4" />
                  {t('accreditation.contact.methods.address')}
                </p>
                <p className="flex items-center text-[#555555] text-lg">
                  <Clock className="w-5 h-5 text-[#D4AF37] mr-4" />
                  {t('accreditation.contact.methods.hours')}
                </p>
              </div>
              <div className="pt-8 border-t border-gray-100">
                <h4 className="text-xl font-bold text-[#0A2463] mb-6">{t('accreditation.contact.methods.followUs')}</h4>
                <div className="flex gap-6">
                  {[Linkedin, Twitter, Facebook, Instagram].map((Icon, idx) => (
                    <a key={idx} href="#" className="w-12 h-12 rounded-full bg-[#0A2463] text-white flex items-center justify-center hover:bg-[#081e4d] hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
                      <Icon className="w-5 h-5" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-12 shadow-xl h-full hover:-translate-y-2 transition-transform relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-[#0A2463] to-[#D4AF37]"></div>
              <h3 className="text-2xl font-bold text-[#0A2463] mb-8 relative inline-block pb-3 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-[50px] after:h-[2px] after:bg-[#D4AF37]">
                {t('accreditation.contact.join.title')}
              </h3>
              <div className="space-y-6">
                <p className="text-gray-600 leading-relaxed">
                  {t('accreditation.contact.join.description')}
                </p>
                <button 
                  onClick={() => navigate('/contact?type=individual')}
                  className="w-full py-4 bg-[#0A2463] text-white font-bold rounded-md hover:bg-[#081e4d] hover:-translate-y-1 hover:shadow-lg transition-all duration-300 text-lg tracking-wide flex items-center justify-center gap-2"
                >
                  {t('accreditation.contact.join.cta')}
                  <ArrowRight className="w-5 h-5" />
                </button>
                <p className="text-center text-gray-500 text-sm">
                  {t('accreditation.contact.join.note')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
