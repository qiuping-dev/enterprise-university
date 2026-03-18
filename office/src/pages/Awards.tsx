import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Mail, Phone, MapPin, Clock, 
  Linkedin, Twitter, Facebook, Instagram, Medal, Globe, Lightbulb, Heart, Crown, ArrowRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import bqVideo from '../assets/images/bq.mp4';

export function Awards() {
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
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#0A2463]/60 to-[#1E3A8A]/55"></div>
        </div>
        
        <div className="container mx-auto px-4 text-center relative z-10 max-w-4xl text-white">
          <div className="absolute -top-[30px] left-1/2 -translate-x-1/2 w-[80px] h-[3px] bg-[#D4AF37]"></div>
          
          <div className="mb-8 opacity-90 flex justify-center">
           
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold mb-7 tracking-tight drop-shadow-lg">
            {t('awards.hero.title')}
          </h1>
          <p className="text-xl md:text-2xl mb-10 opacity-95 leading-relaxed font-light text-center whitespace-pre-line">
            {t('awards.hero.subtitle')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
           
            <a href="#awards" className="px-8 py-3 bg-white text-[#0A2463] font-bold rounded-md hover:bg-gray-100 hover:-translate-y-1 shadow-lg transition-all duration-300">
              {t('awards.hero.cta')}
            </a>
          </div>
        </div>
      </section>

      {/* 荣誉奖项 */}
      <section id="awards" className="py-32 relative">
        <div className="absolute top-0 left-0 w-full h-[5px] bg-gradient-to-r from-[#0A2463] via-[#D4AF37] to-[#0A2463]"></div>
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold text-[#0A2463] inline-block relative px-5 pb-4">
              {t('awards.hero.title')}
              <span className="absolute bottom-[-15px] left-1/2 -translate-x-1/2 w-[100px] h-[4px] bg-[#D4AF37] rounded-sm"></span>
            </h2>
            <p className="max-w-3xl mx-auto mt-8 text-[#555555] text-lg leading-relaxed">
              {t('awards.hero.subtitle').replace(/\n/g, ' ')}
            </p>
          </div>

          {/* 总奖项：全球绿智 AI 商业运用创新大奖 */}
          <div className="mb-20">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="max-w-4xl mx-auto"
            >
              <div className="relative bg-gradient-to-br from-[#0A2463] to-[#1E3A8A] rounded-2xl p-10 md:p-16 shadow-2xl overflow-hidden border-2 border-[#D4AF37]">
                {/* 背景装饰 */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute top-10 left-10 w-32 h-32 border-2 border-[#D4AF37] rounded-full"></div>
                  <div className="absolute bottom-10 right-10 w-24 h-24 border-2 border-[#D4AF37] rounded-full"></div>
                </div>
                
                <div className="relative z-10 text-center text-white">
                  {/* 顶部图标 */}
                  <div className="mb-6 flex justify-center">
                    <div className="relative">
                      <Crown className="w-16 h-16 text-[#D4AF37] drop-shadow-lg" strokeWidth={1.5} />
                      <div className="absolute -top-2 -right-2 w-6 h-6 bg-[#D4AF37] rounded-full flex items-center justify-center">
                        <Lightbulb className="w-4 h-4 text-[#0A2463]" />
                      </div>
                    </div>
                  </div>
                  
                  {/* 主标题 */}
                  <h3 className="text-3xl md:text-4xl font-bold mb-4 font-serif tracking-wide">
                    {t('awards.mainAward.title')}
                  </h3>
                  <p className="text-sm md:text-base font-medium text-gray-300 uppercase tracking-[0.2em] mb-8">
                    {t('awards.mainAward.subtitle')}
                  </p>
                  
                  {/* 分割线 */}
                  <div className="w-full flex items-center justify-center gap-4 mb-8">
                    <div className="h-[2px] w-16 bg-gradient-to-r from-transparent to-[#D4AF37]"></div>
                    <div className="w-2 h-2 rounded-full bg-[#D4AF37]"></div>
                    <div className="h-[2px] w-16 bg-gradient-to-l from-transparent to-[#D4AF37]"></div>
                  </div>
                  
                  {/* 描述内容 */}
                  <div className="space-y-6 text-left max-w-3xl mx-auto">
                    <p className="text-lg md:text-xl leading-relaxed text-gray-100">
                      {t('awards.mainAward.description')}
                    </p>
                    
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-[#D4AF37]/30">
                      <p className="text-[#D4AF37] font-bold mb-3 text-sm uppercase tracking-wider">{t('awards.mainAward.positioning.label')}</p>
                      <p className="text-base text-gray-200 leading-relaxed">
                        {t('awards.mainAward.positioning.text')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* 子奖项标题 */}
          <div className="text-center mb-12">
            <h3 className="text-2xl md:text-3xl font-bold text-[#0A2463] mb-3">{t('awards.subAwards.title')}</h3>
            <p className="text-gray-600 text-base">{t('awards.subAwards.description')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            {(t('awards.subAwards.items', { returnObjects: true }) as Array<{
              title: string;
              subtitle: string;
              target: string;
              desc: string;
              criteria: string[];
            }>).map((award, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="relative group h-full"
              >
                {/* 纸质卡片主体 */}
                <div className="relative h-full bg-white rounded-xl p-8 md:p-10 shadow-xl hover:shadow-2xl transition-all duration-500 flex flex-col items-center text-center border border-[#D4AF37]/20 overflow-hidden">
                  
                  {/* 背景纹理 - 纸张质感 */}
                  <div className="absolute inset-0 bg-[#FAFAFA] opacity-50 pattern-grid-lg"></div>

                  {/* 顶部皇冠 */}
                  <div className="relative z-10 mb-6">
                     <Crown className="w-10 h-10 text-[#D4AF37] drop-shadow-sm" strokeWidth={1.5} />
                  </div>

                  {/* 左侧麦穗 */}
                  <div className="absolute left-2 top-1/2 -translate-y-1/2 w-12 h-3/4 pointer-events-none opacity-40 group-hover:opacity-60 transition-opacity duration-500">
                    <svg viewBox="0 0 60 200" className="w-full h-full fill-none stroke-[#D4AF37]" strokeWidth="1.5" strokeLinecap="round">
                       <path d="M 40 190 Q 10 100 40 10" />
                       {/* 叶子 */}
                       {[...Array(8)].map((_, i) => (
                          <path key={i} d={`M 38 ${170 - i * 20} Q 10 ${160 - i * 20} 15 ${150 - i * 20}`} className="origin-right scale-x-90" />
                       ))}
                       {[...Array(8)].map((_, i) => (
                          <path key={`r-${i}`} d={`M 38 ${170 - i * 20} Q 60 ${160 - i * 20} 55 ${150 - i * 20}`} className="origin-left scale-x-50 opacity-50" />
                       ))}
                    </svg>
                  </div>

                  {/* 右侧麦穗 */}
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 w-12 h-3/4 pointer-events-none opacity-40 group-hover:opacity-60 transition-opacity duration-500 transform scale-x-[-1]">
                    <svg viewBox="0 0 60 200" className="w-full h-full fill-none stroke-[#D4AF37]" strokeWidth="1.5" strokeLinecap="round">
                       <path d="M 40 190 Q 10 100 40 10" />
                       {/* 叶子 */}
                       {[...Array(8)].map((_, i) => (
                          <path key={i} d={`M 38 ${170 - i * 20} Q 10 ${160 - i * 20} 15 ${150 - i * 20}`} className="origin-right scale-x-90" />
                       ))}
                       {[...Array(8)].map((_, i) => (
                          <path key={`r-${i}`} d={`M 38 ${170 - i * 20} Q 60 ${160 - i * 20} 55 ${150 - i * 20}`} className="origin-left scale-x-50 opacity-50" />
                       ))}
                    </svg>
                  </div>

                  {/* 标题区域 */}
                  <div className="relative z-10 space-y-2 mb-6 px-4">
                    <h3 className="text-2xl md:text-3xl font-bold text-[#0A2463] font-serif tracking-wide">
                      {award.title}
                    </h3>
                    <p className="text-xs md:text-sm font-medium text-gray-400 uppercase tracking-[0.2em]">
                      {award.subtitle}
                    </p>
                  </div>

                  {/* 分割线装饰 */}
                  <div className="relative z-10 w-full flex items-center justify-center gap-4 mb-6">
                     <div className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#D4AF37]"></div>
                     <div className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]"></div>
                     <div className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#D4AF37]"></div>
                  </div>

                  {/* 内容区域 */}
                  <div className="relative z-10 space-y-6 px-6 md:px-8 grow flex flex-col justify-center">
                    <div>
                      <p className="text-[#D4AF37] font-bold mb-2 text-sm">{t('awards.subAwards.targetLabel')}</p>
                      <p className="text-[#0A2463] font-semibold text-lg">
                        {award.target}
                      </p>
                    </div>

                    <p className="text-gray-500 text-sm leading-relaxed">
                      {award.desc}
                    </p>

                    <div className="pt-4 border-t border-gray-100">
                       <p className="text-xs text-gray-400 mb-3 uppercase tracking-wider">{t('awards.subAwards.criteriaLabel')}</p>
                       <div className="space-y-2">
                         {award.criteria.map((crit, cIdx) => (
                           <div key={cIdx} className="text-sm text-[#555555] font-medium flex items-center justify-center gap-2">
                              <span className="w-1 h-1 rounded-full bg-[#D4AF37]"></span>
                              {crit}
                              <span className="w-1 h-1 rounded-full bg-[#D4AF37]"></span>
                           </div>
                         ))}
                       </div>
                    </div>
                  </div>
                  
                  {/* 底部装饰 */}
                  <div className="relative z-10 mt-8 opacity-50">
                     <Crown className="w-4 h-4 text-[#D4AF37]" />
                  </div>

                </div>
              </motion.div>
            ))}
          </div>

          {/* 奖项特色 */}
          <div className="mt-24">
             <div className="max-w-5xl mx-auto">
              <div className="bg-white rounded-lg shadow-xl p-12 text-center relative overflow-hidden hover:-translate-y-2 transition-transform">
                <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-[#0A2463] to-[#D4AF37]"></div>
                <h3 className="text-3xl font-bold text-[#0A2463] mb-12">{t('awards.coreValues.title')}</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
                  {(t('awards.coreValues.items', { returnObjects: true }) as Array<{
                    title: string;
                    desc: string;
                  }>).map((item, idx) => {
                    const icons = [Medal, Globe, Lightbulb, Heart];
                    const Icon = icons[idx];
                    return (
                      <div key={idx} className="text-center">
                        <Icon className="w-12 h-12 text-[#D4AF37] mx-auto mb-4" />
                        <h5 className="font-bold text-xl mb-2 text-[#0A2463]">{item.title}</h5>
                        <p className="text-sm text-[#555555]">{item.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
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
              {t('awards.contact.title')}
              <span className="absolute bottom-[-15px] left-1/2 -translate-x-1/2 w-[100px] h-[4px] bg-[#D4AF37] rounded-sm"></span>
            </h2>
            <p className="max-w-3xl mx-auto mt-8 text-[#555555] text-lg leading-relaxed">
              {t('awards.contact.description')}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="bg-white rounded-lg p-12 shadow-xl h-full hover:-translate-y-2 transition-transform relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-[#0A2463] to-[#D4AF37]"></div>
              <h3 className="text-2xl font-bold text-[#0A2463] mb-8 relative inline-block pb-3 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-[50px] after:h-[2px] after:bg-[#D4AF37]">
                {t('awards.contact.methods.title')}
              </h3>
              <div className="space-y-6 mb-10">
                <p className="flex items-center text-[#555555] text-lg">
                  <Mail className="w-5 h-5 text-[#D4AF37] mr-4" />
                  {t('awards.contact.methods.email')}
                </p>
                <p className="flex items-center text-[#555555] text-lg">
                  <Phone className="w-5 h-5 text-[#D4AF37] mr-4" />
                  {t('awards.contact.methods.phone')}
                </p>
                <p className="flex items-center text-[#555555] text-lg">
                  <MapPin className="w-5 h-5 text-[#D4AF37] mr-4" />
                  {t('awards.contact.methods.address')}
                </p>
                <p className="flex items-center text-[#555555] text-lg">
                  <Clock className="w-5 h-5 text-[#D4AF37] mr-4" />
                  {t('awards.contact.methods.hours')}
                </p>
              </div>
              <div className="pt-8 border-t border-gray-100">
                <h4 className="text-xl font-bold text-[#0A2463] mb-6">{t('awards.contact.methods.followUs')}</h4>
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
                {t('awards.contact.join.title')}
              </h3>
              <div className="space-y-6">
                <p className="text-gray-600 leading-relaxed">
                  {t('awards.contact.join.description')}
                </p>
                <button 
                  onClick={() => navigate('/contact?type=individual')}
                  className="w-full py-4 bg-[#0A2463] text-white font-bold rounded-md hover:bg-[#081e4d] hover:-translate-y-1 hover:shadow-lg transition-all duration-300 text-lg tracking-wide flex items-center justify-center gap-2"
                >
                  {t('awards.contact.join.cta')}
                  <ArrowRight className="w-5 h-5" />
                </button>
                <p className="text-center text-gray-500 text-sm">
                  {t('awards.contact.join.note')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

