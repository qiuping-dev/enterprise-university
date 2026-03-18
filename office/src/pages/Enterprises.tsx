import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Building2,
  Globe2,
  Trophy,
  Users,
  FileText,
  Handshake,
  GraduationCap,
  PenTool,
  Award,
  BookOpen,
  LineChart,
  CheckCircle,
  Rocket,
  Factory,
  MessageCircle,
  Settings,
  BarChart3,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Twitter,
  Facebook,
  Instagram,
  ArrowRight,
  Zap,
  MonitorPlay,
  BrainCircuit,
  Scale,
  Network,
  UserCog,
  Lightbulb,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Layout } from './Layout';
import enterpriseVideo from '../assets/images/enterprise.mp4';
import { getEnterpriseValueDetails } from '../data/valueProps';

// Circular Arc Component
function CircularArc({ color }: { color: string }) {
  return (
    <svg 
      className="absolute inset-0 w-full h-full" 
      viewBox="0 0 120 120"
    >
      {/* Top arc */}
      <path
        d="M 85 25 Q 105 35 105 55"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.5"
      />
      {/* Middle arc */}
      <path
        d="M 90 20 Q 115 30 115 55"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.3"
      />
      {/* Bottom arc */}
      <path
        d="M 85 85 Q 105 75 105 55"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.5"
      />
      {/* Bottom middle arc */}
      <path
        d="M 90 90 Q 115 80 115 55"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.3"
      />
    </svg>
  );
}

// Advantage Item Component
interface AdvantageItemProps {
  number: number;
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  isLast?: boolean;
  isZh?: boolean;
}

function AdvantageItem({ number, title, description, icon: Icon, color, isLast, isZh }: AdvantageItemProps) {
  const proseAlignClass = isZh ? 'text-justify' : 'text-left';
  const titleWrapClass = isZh ? 'whitespace-nowrap' : '';
  return (
    <div className="relative">
      <div className="flex items-center gap-6">
        {/* Number Circle with Arcs */}
        <div className="relative shrink-0">
          {/* Circular Arcs */}
          <div className="absolute -right-4 -top-4 w-32 h-32 pointer-events-none">
            <CircularArc color={color} />
          </div>

          {/* Circle */}
          <div 
            className="relative z-10 w-20 h-20 rounded-full bg-white flex items-center justify-center shadow-xl"
            style={{ 
              boxShadow: `0 8px 30px ${color}40, 0 4px 12px ${color}20`
            }}
          >
            <span 
              className="text-4xl font-bold"
              style={{ color }}
            >
              {number.toString().padStart(2, '0')}
            </span>
          </div>

          {/* Dotted connector line */}
          {!isLast && (
            <div className="absolute left-1/2 top-full -translate-x-1/2 h-12 flex flex-col items-center gap-1 py-2">
              {[...Array(6)].map((_, i) => (
                <div 
                  key={i} 
                  className="w-1 h-1 rounded-full" 
                  style={{ backgroundColor: color, opacity: 0.3 }}
                ></div>
              ))}
            </div>
          )}
        </div>

        {/* Content with Icon */}
        <div className="flex-1 flex items-start gap-4">
          <div className="flex-1">
            <h3 className={`text-gray-800 font-semibold mb-1 text-lg ${titleWrapClass}`}>{title}</h3>
            <p className={`text-gray-600 text-sm leading-relaxed ${proseAlignClass}`}>{description}</p>
          </div>
          <div className="shrink-0">
            <Icon className="w-7 h-7 text-gray-300" strokeWidth={1.5} />
          </div>
        </div>
      </div>
    </div>
  );
}

// Process Step Component
interface ProcessStepProps {
  number: number;
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  isLast?: boolean;
  isZh?: boolean;
}

function ProcessStep({ number, title, description, icon: Icon, color, isLast, isZh }: ProcessStepProps) {
  const proseAlignClass = isZh ? 'text-justify' : 'text-left';
  const titleWrapClass = isZh ? 'whitespace-nowrap' : '';
  return (
    <div className="relative">
      <div className="flex items-center gap-6">
        {/* Number Circle with Arcs (mirrored) */}
        <div className="relative shrink-0">
          {/* Circular Arcs - mirrored */}
          <div className="absolute -left-4 -top-4 w-32 h-32 pointer-events-none" style={{ transform: 'scaleX(-1)' }}>
            <CircularArc color={color} />
          </div>

          {/* Circle */}
          <div 
            className="relative z-10 w-20 h-20 rounded-full bg-white flex items-center justify-center shadow-xl"
            style={{ 
              boxShadow: `0 8px 30px ${color}40, 0 4px 12px ${color}20`
            }}
          >
            <span 
              className="text-4xl font-bold"
              style={{ color }}
            >
              {number.toString().padStart(2, '0')}
            </span>
          </div>

          {/* Dotted connector line */}
          {!isLast && (
            <div className="absolute left-1/2 top-full -translate-x-1/2 h-12 flex flex-col items-center gap-1 py-2">
              {[...Array(6)].map((_, i) => (
                <div 
                  key={i} 
                  className="w-1 h-1 rounded-full" 
                  style={{ backgroundColor: color, opacity: 0.3 }}
                ></div>
              ))}
            </div>
          )}
        </div>

        {/* Content with Icon */}
        <div className="flex-1 flex items-start gap-4">
          <div className="shrink-0">
            <Icon className="w-7 h-7 text-gray-300" strokeWidth={1.5} />
          </div>
          <div className="flex-1">
            <h3 className={`text-gray-800 font-semibold mb-1 text-lg ${titleWrapClass}`}>{title}</h3>
            <p className={`text-gray-600 text-sm leading-relaxed ${proseAlignClass}`}>{description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

const iconMap: Record<string, LucideIcon> = {
  'strategic-leadership': Trophy,
  'standardized-training': Building2,
  'practical-immersion': Rocket,
  'global-expansion': Globe2,
  'strategic-insight': LineChart,
  'authority-accreditation': Award,
  'global-experts': Users,
  'digital-transformation': Zap,
};

export function Enterprises() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const isZh = (i18n.resolvedLanguage || i18n.language).startsWith('zh');
  const proseAlignClass = isZh ? 'text-justify' : 'text-left';
  const titleWrapClass = isZh ? 'whitespace-nowrap' : '';
  const singleLineClass = isZh ? 'whitespace-nowrap' : '';
  const enterpriseValueDetails = useMemo(() => getEnterpriseValueDetails(), [i18n.language]);
  const heroMetrics = t('pages.enterprises.heroMetrics', {
    returnObjects: true,
  }) as Array<{ value: string; label: string }>;
  const comparisonCards = t('pages.enterprises.newStandard.comparisonCards', {
    returnObjects: true,
  }) as Array<{
    title: string;
    subtitle: string;
    description?: string;
    descriptionPoints?: string[];
  }>;
  const engineSteps = t('pages.enterprises.newStandard.engine.steps', {
    returnObjects: true,
  }) as Array<{ step: string; title: string; desc: string; highlight?: boolean }>;
  const ecosystemRoles = t('pages.enterprises.newStandard.ecosystem.roles', {
    returnObjects: true,
  }) as Array<{ title: string; description: string }>;
  const services = t('pages.enterprises.services.items', {
    returnObjects: true,
  }) as Array<{ title: string; desc: string }>;
  const serviceHighlights = t('pages.enterprises.services.highlights.items', {
    returnObjects: true,
  }) as Array<{ title: string; description: string }>;
  const presidentCoreValues = t('pages.enterprises.presidentCircle.coreValue.items', {
    returnObjects: true,
  }) as string[];
  const apelStats = t('pages.enterprises.presidentCircle.apelCard.stats', {
    returnObjects: true,
  }) as Array<{ value: string; label: string }>;
  const apelAdvantages = t('pages.enterprises.presidentCircle.advantages.items', {
    returnObjects: true,
  }) as Array<{ title: string; description: string }>;
  const applicationSteps = t('pages.enterprises.presidentCircle.applicationFlow.items', {
    returnObjects: true,
  }) as Array<{ step: string; title: string; description: string }>;
  const presidentSuccessStories = t('pages.enterprises.presidentCircle.successStories.items', {
    returnObjects: true,
  }) as Array<{ name: string; title: string; achievement: string }>;
  const presidentStats = t('pages.enterprises.presidentCircle.stats.items', {
    returnObjects: true,
  }) as Array<{ value: string; label: string }>;
  const caseStudyCards = t('pages.enterprises.caseStudies.cards', {
    returnObjects: true,
  }) as Array<{
    company: string;
    industry: string;
    program: string;
    challenge: string;
    result: string;
  }>;
  const caseStudyStats = t('pages.enterprises.caseStudies.stats', {
    returnObjects: true,
  }) as Array<{ value: string; label: string }>;
  const advantageItems = t('pages.enterprises.advantages.leftItems', {
    returnObjects: true,
  }) as Array<{ number: number; title: string; description: string }>;
  const processItems = t('pages.enterprises.advantages.rightItems', {
    returnObjects: true,
  }) as Array<{ number: number; title: string; description: string }>;
  const contactItems = t('pages.enterprises.contact.items', {
    returnObjects: true,
  }) as Array<{ title: string; content: string }>;

  return (
    <Layout>
      {/* 保留的视频背景 Hero 区域 */}
      <section className="relative min-h-screen overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <video
            className="h-full w-full object-cover"
            src={enterpriseVideo}
            autoPlay
            loop
            muted
            playsInline
            poster="https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=2000&q=80"
          />
          {/* 视频遮罩层 */}
          <div className="absolute inset-0 bg-black/50" />
        </div>

        <div className="relative z-10 flex min-h-screen items-center">
          <div className="container mx-auto px-4 lg:px-8 py-24 lg:py-32 text-white">
            <div className="max-w-3xl space-y-8">
             
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-4xl lg:text-6xl font-bold leading-tight"
              >
                {t('pages.enterprises.heroTitle')}
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className={`text-lg text-white/80 leading-relaxed max-w-2xl ${proseAlignClass}`}
              >
                {t('pages.enterprises.heroSubtitle')}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="grid gap-4 pt-4 sm:grid-cols-3"
              >
                {heroMetrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl bg-white/10 px-5 py-4 backdrop-blur-md border border-white/10"
                  >
                    <p className="text-3xl font-semibold text-white">
                      {metric.value}
                    </p>
                    <p className="text-sm text-white/70 mt-1">{metric.label}</p>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* NEW SECTION: Core Value Proposition - Unified & Minimalist */}
      <section className="py-24 bg-white relative overflow-hidden">
        <div className="container mx-auto px-4 md:px-8 relative z-10">
          
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-20">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-gray-500 font-bold tracking-widest uppercase text-xs mb-4 block"
            >
              {t('pages.enterprises.newStandard.eyebrow')}
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-3xl md:text-4xl font-bold text-[#060d3d] mb-6"
            >
              {t('pages.enterprises.newStandard.title')}
            </motion.h2>
            <p className="text-slate-600 text-lg max-w-2xl mx-auto leading-relaxed">
              {t('pages.enterprises.newStandard.description')}
            </p>
          </div>

          <div className="max-w-6xl mx-auto space-y-12">
            
            {/* 1. Comparison Cards (Positioning) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
               {/* Traditional */}
               <motion.div 
                 initial={{ opacity: 0, y: 20 }}
                 whileInView={{ opacity: 1, y: 0 }}
                 viewport={{ once: true }}
                 className="bg-slate-50 rounded-3xl p-8 flex flex-col items-center text-center border border-slate-100 hover:shadow-md transition-all"
               >
                  <Building2 className="w-10 h-10 text-slate-400 mb-4 opacity-60" />
                  <h3 className="font-bold text-slate-600 mb-2">{comparisonCards[0]?.title}</h3>
                  <p className="text-xs text-slate-400 uppercase tracking-wider mb-4">{comparisonCards[0]?.subtitle}</p>
                  <p className="text-sm text-slate-500">{comparisonCards[0]?.description}</p>
               </motion.div>

               {/* WCU - Center */}
               <motion.div 
                 initial={{ opacity: 0, y: 20 }}
                 whileInView={{ opacity: 1, y: 0 }}
                 viewport={{ once: true }}
                 transition={{ delay: 0.1 }}
                 className="bg-[#060d3d] rounded-3xl p-8 flex flex-col items-center text-center text-white shadow-xl transform md:scale-110 z-10 relative overflow-hidden"
               >
                  <div className="absolute inset-0 bg-linear-to-b from-white/5 to-transparent pointer-events-none" />
                  <Scale className="w-12 h-12 text-gray-300 mb-4" />
                  <h3 className={`text-xl font-bold text-white mb-2 ${titleWrapClass}`}>{comparisonCards[1]?.title}</h3>
                  <p className={`text-xs text-gray-300 font-bold uppercase tracking-wider mb-6 ${singleLineClass}`}>{comparisonCards[1]?.subtitle}</p>
                  <div className="space-y-2 text-sm opacity-90">
                    {comparisonCards[1]?.descriptionPoints?.map((point) => (
                      <p key={point}>{point}</p>
                    ))}
                  </div>
               </motion.div>

               {/* Platform */}
               <motion.div 
                 initial={{ opacity: 0, y: 20 }}
                 whileInView={{ opacity: 1, y: 0 }}
                 viewport={{ once: true }}
                 transition={{ delay: 0.2 }}
                 className="bg-slate-50 rounded-3xl p-8 flex flex-col items-center text-center border border-slate-100 hover:shadow-md transition-all"
               >
                  <MonitorPlay className="w-10 h-10 text-slate-400 mb-4 opacity-60" />
                  <h3 className="font-bold text-slate-600 mb-2">{comparisonCards[2]?.title}</h3>
                  <p className="text-xs text-slate-400 uppercase tracking-wider mb-4">{comparisonCards[2]?.subtitle}</p>
                  <p className="text-sm text-slate-500">{comparisonCards[2]?.description}</p>
               </motion.div>
            </div>

            {/* 2. The 3-Stage Model & Ecosystem (Horizontal Layout) */}
            <div className="bg-slate-50 rounded-[2.5rem] p-8 md:p-12 border border-slate-100 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-64 h-64 bg-[#060d3d]/5 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />
               
               <div className="grid md:grid-cols-2 gap-12 items-center relative z-10">
                  
                  {/* Left: 3-Stage Process */}
                  <div>
                    <h3 className="text-xl font-bold text-[#060d3d] mb-8 flex items-center gap-2">
                      <BrainCircuit className="w-6 h-6 text-gray-500" />
                      {t('pages.enterprises.newStandard.engine.title')}
                    </h3>
                    <div className="space-y-6">
                       {[
                         Factory,
                         Scale,
                         Globe2,
                       ].map((Icon, i) => {
                         const item = engineSteps[i];
                         if (!item) return null;
                         return (
                         <div key={i} className={`flex items-center gap-4 p-4 rounded-xl border ${item.highlight ? 'bg-white border-gray-200 shadow-sm' : 'border-transparent'}`}>
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${item.highlight ? 'bg-[#060d3d] text-white' : 'bg-slate-200 text-slate-500'}`}>
                              <Icon className="w-5 h-5" />
                            </div>
                            <div>
                              <div className={`text-xs font-bold text-slate-400 uppercase tracking-wider ${singleLineClass}`}>{item.step}</div>
                              <div className={`font-bold text-[#060d3d] ${proseAlignClass}`}>{item.title} <span className="font-normal text-slate-500 text-sm">· {item.desc}</span></div>
                            </div>
                         </div>
                       )})}
                    </div>
                  </div>

                  {/* Right: Ecosystem Roles */}
                  <div className="border-t md:border-t-0 md:border-l border-slate-200 md:pl-12 pt-12 md:pt-0">
                    <h3 className="text-xl font-bold text-[#060d3d] mb-8 flex items-center gap-2">
                      <Network className="w-6 h-6 text-gray-500" />
                      {t('pages.enterprises.newStandard.ecosystem.title')}
                    </h3>
                    
                    <div className="space-y-8">
                      {ecosystemRoles.map((role, index) => (
                        <div key={role.title} className="flex gap-4">
                           <div className={`w-1 rounded-full h-full min-h-[40px] ${index === 0 ? 'bg-[#060d3d]' : index === 1 ? 'bg-gray-400' : 'bg-slate-300'}`}></div>
                           <div>
                             <h4 className={`font-bold text-[#060d3d] ${titleWrapClass}`}>{role.title}</h4>
                             <p className={`text-sm text-slate-600 mt-1 ${proseAlignClass}`}>{role.description}</p>
                           </div>
                        </div>
                      ))}
                    </div>

                  </div>
               </div>

               {/* Unified CTA */}
               <div className="mt-12 text-center pt-8 border-t border-slate-200">
                  <Link 
                    to="/enterprise-standards"
                    className={`inline-flex items-center gap-2 px-8 py-4 bg-[#060d3d] text-white font-bold rounded-full hover:bg-[#050a2e] transition-all shadow-lg hover:shadow-xl group ${singleLineClass}`}
                  >
                    {t('pages.enterprises.newStandard.cta')} <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
               </div>
            </div>

          </div>
        </div>
      </section>

      {/* 痛点与解决方案区 (#solutions) - Replaces #value */}
      <section id="solutions" className="py-24 bg-gray-50 relative overflow-hidden border-t border-gray-100">
        {/* CSS for Marquee Animation */}
        <style>{`
          @keyframes marquee {
            0% { transform: translate3d(0, 0, 0); }
            100% { transform: translate3d(-50%, 0, 0); }
          }
          .animate-marquee {
            display: flex;
            width: max-content;
            animation: marquee 60s linear infinite;
            will-change: transform;
            align-items: stretch;
          }
          /* Hover to pause */
          .marquee-wrapper:hover .animate-marquee {
            animation-play-state: paused;
          }
          /* Hardware acceleration and flicker prevention */
          .marquee-item {
            flex: 0 0 auto;
            transform: translate3d(0, 0, 0);
            -webkit-transform: translate3d(0, 0, 0);
            backface-visibility: hidden;
            -webkit-backface-visibility: hidden;
            perspective: 1000px;
            -webkit-perspective: 1000px;
          }
          /* Crucial for preventing image flicker during translate */
          .marquee-item img {
            transform: translate3d(0, 0, 0);
            -webkit-transform: translate3d(0, 0, 0);
            backface-visibility: hidden;
            -webkit-backface-visibility: hidden;
          }
        `}</style>

        <div className="container mx-auto px-4 md:px-8 relative z-10 mb-12">
          <div className="text-center max-w-3xl mx-auto">
            <motion.h2 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-bold text-[#060d3d] mt-6 mb-6"
            >
              {t('pages.enterprises.solutions.title')}
            </motion.h2>
            <p className="text-gray-600 text-lg">
              {t('pages.enterprises.solutions.description')}
            </p>
          </div>
        </div>

        {/* Full Width Marquee Container */}
        <div className="marquee-wrapper relative w-full overflow-hidden py-8">
           {/* Side Gradient Masks */}
           <div className="absolute left-0 top-0 bottom-0 w-20 md:w-40 bg-linear-to-r from-gray-50 to-transparent z-20 pointer-events-none" />
           <div className="absolute right-0 top-0 bottom-0 w-20 md:w-40 bg-linear-to-l from-gray-50 to-transparent z-20 pointer-events-none" />

           <div className="animate-marquee flex gap-8 px-8">
            {/* Duplicate data for seamless loop */}
            {[...enterpriseValueDetails, ...enterpriseValueDetails].map((item, index) => (
              <div
                key={`${item.slug}-${index}`}
                className="marquee-item group relative flex flex-col w-[340px] md:w-[380px] h-[480px] rounded-2xl overflow-hidden bg-white shadow-lg hover:shadow-xl transition-all duration-500 border border-gray-100"
              >
                {/* Image Section */}
                <div className="relative h-52 shrink-0 overflow-hidden">
                  <div className="absolute inset-0 bg-gray-100 animate-pulse" />
                  <img 
                    src={item.image} 
                    alt={item.title}
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
                    loading="eager"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-[#060d3d]/90 via-transparent to-transparent opacity-70 group-hover:opacity-50 transition-opacity duration-300" />
                  
                  {/* Icon Badge */}
                  <div className="absolute top-4 right-4">
                    <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/30 border border-white/40 text-white shadow-sm">
                       {(() => {
                          const Icon = iconMap[item.slug] || CheckCircle;
                          return <Icon className="w-5 h-5" />;
                       })()}
                    </div>
                  </div>
                </div>
                
                {/* Content Section */}
                <div className="flex flex-col grow p-6 relative bg-white">
                  <h3 className="text-xl font-bold text-[#060d3d] mb-3 group-hover:text-[#050a2e] transition-colors line-clamp-1">
                    {item.title}
                  </h3>
                  <p className={`text-gray-600 text-sm leading-relaxed mb-6 line-clamp-3 ${proseAlignClass}`}>
                    {item.summary}
                  </p>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-gray-50 mt-auto">
                    <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">{t('pages.enterprises.solutions.exploreLabel')}</span>
                    <Link 
                      to={`/enterprises/${item.slug}`} 
                      className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-[#060d3d] hover:bg-[#060d3d] hover:text-white transition-colors"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 专属服务区 (#services) */}
      <section id="services" className="py-24 bg-white relative overflow-hidden">
        <div className="container mx-auto px-4 md:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-bold text-[#060d3d] mb-6"
            >
              {t('pages.enterprises.services.title')}
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className={`text-gray-600 text-lg leading-relaxed ${singleLineClass}`}
            >
              {t('pages.enterprises.services.description')}
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {services.map((service, index) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group relative h-[360px] rounded-2xl overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-all duration-500 bg-[#060d3d]"
              >
                {/* Default Background / Fallback */}
                <div className="absolute inset-0 bg-linear-to-br from-[#060d3d] to-[#0a1538]" />

                {/* Background Image */}
                <img 
                  src={[
                    "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1529400971008-f566de0e6dfc?q=80&w=800&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800&auto=format&fit=crop",
                  ][index]} 
                  alt={service.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
                
                {/* Gradient Overlay - Stronger for better text readability */}
                <div className="absolute inset-0 bg-linear-to-t from-[#030510] via-[#060d3d]/70 to-transparent opacity-90 group-hover:opacity-95 transition-opacity duration-500" />
                
                {/* Content Container */}
                <div className="absolute inset-0 p-6 flex flex-col justify-end z-10">
                  {/* Icon Container */}
                  <div className="absolute top-5 right-5 w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 group-hover:bg-white/30 group-hover:border-white/40 transition-all duration-500 transform group-hover:rotate-12">
                    {[BookOpen, Award, Globe2, BarChart3][index] && (() => {
                      const ServiceIcon = [BookOpen, Award, Globe2, BarChart3][index];
                      return <ServiceIcon className="w-6 h-6 text-white transition-colors duration-300" />;
                    })()}
                  </div>

                  {/* Text Content */}
                  <div className="transform transition-transform duration-500 translate-y-2 group-hover:-translate-y-1">
                    <h3 className={`text-xl font-bold text-white mb-2 transition-colors ${titleWrapClass}`}>
                      {service.title}
                    </h3>
                    
                    <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-[grid-template-rows] duration-500 ease-in-out">
                      <div className="overflow-hidden">
                        <p className={`text-white/90 text-sm leading-relaxed pt-2 border-t border-white/20 mt-2 ${proseAlignClass}`}>
                          {service.desc}
                        </p>
                      </div>
                    </div>

                    {/* Decorative Line (Initial State) */}
                    <div className="w-12 h-1 bg-white/40 mt-3 rounded-full group-hover:w-0 group-hover:opacity-0 transition-all duration-500" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* 服务亮点 */}
          <div className="mt-20 bg-white rounded-2xl shadow-xl p-8 md:p-12 border-l-4 border-[#060d3d]">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="md:w-1/3">
                <h3 className="text-2xl font-bold text-[#060d3d] mb-4">{t('pages.enterprises.services.highlights.title')}</h3>
                <p className={`text-gray-600 ${proseAlignClass}`}>{t('pages.enterprises.services.highlights.description')}</p>
              </div>
              <div className="md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {serviceHighlights.map((item) => (
                  <div key={item.title} className="flex items-start gap-3">
                    <CheckCircle className="text-gray-500 w-6 h-6 mt-1" />
                    <div>
                      <h4 className={`font-semibold text-[#060d3d] ${titleWrapClass}`}>{item.title}</h4>
                      <p className={`text-gray-600 text-sm ${proseAlignClass}`}>{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WCU 校长圈区 (#president-circle) */}
      <section id="president-circle" className="py-24 bg-white relative overflow-hidden">
        {/* Background Decoration */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gray-200/5 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#060d3d]/5 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
        </div>

        <div className="container mx-auto px-4 md:px-8 relative z-10">
          {/* Header Section */}
          <div className="text-center max-w-4xl mx-auto mb-16">
            <motion.span 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-gray-500 font-bold tracking-wider uppercase text-sm bg-gray-100 px-4 py-1 rounded-full inline-block mb-4"
            >
              {t('pages.enterprises.presidentCircle.badge')}
            </motion.span>
            <motion.h2 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-3xl md:text-5xl font-bold text-[#060d3d] mt-6 mb-6"
            >
              {t('pages.enterprises.presidentCircle.title')}
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className={`text-gray-600 text-lg md:text-xl leading-relaxed ${proseAlignClass}`}
            >
              {t('pages.enterprises.presidentCircle.description').split('\n').map((line, index, arr) => (
                <span key={line}>
                  {line}
                  {index < arr.length - 1 && <><br className="hidden md:block" /></>}
                </span>
              ))}
            </motion.p>
          </div>

          {/* Hero Section with Image */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1200&auto=format&fit=crop"
                  alt={t('pages.enterprises.presidentCircle.imageTitle')}
                  className="w-full h-[500px] object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#060d3d]/80 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                  <h3 className={`text-2xl font-bold mb-2 ${titleWrapClass}`}>{t('pages.enterprises.presidentCircle.imageTitle')}</h3>
                  <p className={`text-white/90 ${proseAlignClass}`}>{t('pages.enterprises.presidentCircle.imageDescription')}</p>
                </div>
              </div>
              {/* Decorative Elements */}
              <div className="absolute -z-10 -bottom-6 -right-6 w-64 h-64 bg-gray-300/20 rounded-full blur-3xl"></div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="space-y-6"
            >
              <div className="bg-linear-to-br from-[#060d3d] to-[#0a1538] rounded-2xl p-8 text-white shadow-xl">
                <div className="flex items-center gap-3 mb-4">
                  <GraduationCap className="w-8 h-8 text-gray-300" />
                  <h3 className={`text-2xl font-bold ${titleWrapClass}`}>{t('pages.enterprises.presidentCircle.apelCard.title')}</h3>
                </div>
                <p className={`text-white/90 leading-relaxed mb-6 ${proseAlignClass}`}>
                  {t('pages.enterprises.presidentCircle.apelCard.description')}
                </p>
                <div className="grid grid-cols-2 gap-4">
                  {apelStats.map((stat) => (
                    <div key={stat.label} className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                      <div className="text-3xl font-bold text-gray-300 mb-1 whitespace-nowrap">{stat.value}</div>
                      <div className="text-sm text-white/80">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                <h4 className="font-bold text-[#060d3d] mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-gray-500" />
                  {t('pages.enterprises.presidentCircle.coreValue.title')}
                </h4>
                <ul className="space-y-3">
                  {presidentCoreValues.map((item, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-gray-500 mt-0.5 shrink-0" />
                      <span className={`text-gray-700 text-sm ${proseAlignClass}`}>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </div>

          {/* APEL 优势展示 */}
          <div className="mb-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h3 className="text-2xl md:text-3xl font-bold text-[#060d3d] mb-4">
                {t('pages.enterprises.presidentCircle.advantages.title')}
              </h3>
              <p className={`text-gray-600 max-w-2xl mx-auto ${singleLineClass}`}>
                {t('pages.enterprises.presidentCircle.advantages.description')}
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {apelAdvantages.map((advantage, index) => (
                <motion.div
                  key={advantage.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15 }}
                  className="group relative bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100"
                >
                  {/* Image Background */}
                  <div className="relative h-48 overflow-hidden">
                    <img 
                      src={[
                        "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=800&auto=format&fit=crop",
                        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop",
                        "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=800&auto=format&fit=crop",
                      ][index]}
                      alt={advantage.title}
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                    />
                    
                    {/* Icon Badge */}
                    <div className="absolute top-4 right-4">
                      <div className="w-14 h-14 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg">
                        {(() => {
                          const AdvantageIcon = [Award, Zap, Globe2][index];
                          return <AdvantageIcon className="w-7 h-7 text-[#060d3d]" />;
                        })()}
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <h4 className={`text-xl font-bold text-[#060d3d] mb-3 group-hover:text-[#050a2e] transition-colors ${titleWrapClass}`}>
                      {advantage.title}
                    </h4>
                    <p className={`text-gray-600 leading-relaxed text-sm ${proseAlignClass}`}>
                      {advantage.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* 申请流程 */}
          <div className="mb-20 bg-linear-to-br from-slate-50 to-white rounded-3xl p-8 md:p-12 border border-slate-200">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h3 className="text-2xl md:text-3xl font-bold text-[#060d3d] mb-4">
                {t('pages.enterprises.presidentCircle.applicationFlow.title')}
              </h3>
              <p className="text-gray-600 max-w-2xl mx-auto">
                {t('pages.enterprises.presidentCircle.applicationFlow.description')}
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-6 max-w-6xl mx-auto">
              {applicationSteps.map((step, index) => (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="relative"
                >
                  {/* Connector Line */}
                  {index < 4 && (
                    <div className="hidden md:block absolute top-12 left-full w-full h-0.5 bg-linear-to-r from-gray-400 to-transparent z-0" style={{ width: 'calc(100% - 3rem)' }}>
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-gray-400 rounded-full"></div>
                    </div>
                  )}

                  <div className="relative bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 group">
                    {/* Step Number */}
                    <div className="absolute -top-4 left-6">
                      <div className="w-12 h-12 bg-linear-to-br from-[#060d3d] to-[#0a1538] rounded-full flex items-center justify-center shadow-lg">
                        <span className="text-white font-bold text-sm whitespace-nowrap">{step.step}</span>
                      </div>
                    </div>

                    {/* Icon */}
                    <div className="mb-4 mt-4">
                      <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center group-hover:bg-gray-200 transition-colors">
                        {(() => {
                          const StepIcon = [FileText, BookOpen, Scale, PenTool, GraduationCap][index];
                          return <StepIcon className="w-8 h-8 text-gray-500" />;
                        })()}
                      </div>
                    </div>

                    {/* Content */}
                    <h4 className={`font-bold text-[#060d3d] mb-2 text-lg ${titleWrapClass}`}>{step.title}</h4>
                    <p className={`text-gray-600 text-sm leading-relaxed ${proseAlignClass}`}>{step.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* 成功案例与数据 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
            {/* 成功案例 */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-2xl p-8 shadow-xl border border-gray-100"
            >
              <div className="flex items-center gap-3 mb-6">
                <Trophy className="w-8 h-8 text-gray-500" />
                <h3 className="text-2xl font-bold text-[#060d3d]">{t('pages.enterprises.presidentCircle.successStories.title')}</h3>
              </div>
              
              <div className="space-y-6">
                {presidentSuccessStories.map((caseItem, index) => (
                  <div key={index} className="flex gap-4 p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                    <img 
                      src={[
                        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop",
                        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200&auto=format&fit=crop",
                      ][index]}
                      alt={caseItem.name}
                      className="w-16 h-16 rounded-full object-cover shrink-0"
                    />
                    <div className="flex-1">
                      <h4 className={`font-bold text-[#060d3d] mb-1 ${titleWrapClass}`}>{caseItem.name}</h4>
                      <p className={`text-sm text-gray-500 mb-2 ${titleWrapClass}`}>{caseItem.title}</p>
                      <p className={`text-sm text-gray-600 leading-relaxed ${proseAlignClass}`}>{caseItem.achievement}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* 数据统计 */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-linear-to-br from-[#060d3d] to-[#0a1538] rounded-2xl p-8 text-white shadow-xl relative overflow-hidden"
            >
              {/* Background Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-64 h-64 bg-gray-300 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-gray-400 rounded-full blur-3xl"></div>
              </div>

              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-8">
                  <BarChart3 className="w-8 h-8 text-gray-300" />
                  <h3 className="text-2xl font-bold">{t('pages.enterprises.presidentCircle.stats.title')}</h3>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  {presidentStats.map((stat, index) => (
                    <div key={index} className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                      {(() => {
                        const StatIcon = [Users, GraduationCap, CheckCircle, Zap][index];
                        return <StatIcon className="w-6 h-6 text-gray-300 mb-2" />;
                      })()}
                      <div className="text-3xl font-bold text-white mb-1 whitespace-nowrap">{stat.value}</div>
                      <div className="text-sm text-white/80">{stat.label}</div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 pt-6 border-t border-white/20">
                  <p className={`text-white/90 text-sm leading-relaxed ${proseAlignClass}`}>
                    {t('pages.enterprises.presidentCircle.stats.description')}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
         
        </div>
      </section>

      {/* 成功案例区 (#cases) */}
      <section id="cases" className="py-24 bg-[#F8FAFC] relative overflow-hidden">
        {/* Background Decoration */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
           <div className="absolute -top-24 -left-24 w-96 h-96 bg-gray-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
           <div className="absolute top-0 -right-4 w-72 h-72 bg-gray-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        </div>

        <div className="container mx-auto px-4 md:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <motion.span 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-gray-500 font-bold tracking-wider uppercase text-sm bg-gray-100 px-4 py-1 rounded-full"
            >
              {t('pages.enterprises.caseStudies.badge')}
            </motion.span>
            <motion.h2 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-3xl md:text-4xl font-bold text-[#060d3d] mt-6 mb-6"
            >
              {t('pages.enterprises.caseStudies.title')}
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className={`text-gray-600 text-lg leading-relaxed ${singleLineClass}`}
            >
              {t('pages.enterprises.caseStudies.description')}
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {caseStudyCards.map((item, index) => (
              <motion.div
                key={`${item.company}-${index}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="group relative bg-white rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-500 flex flex-col h-full"
              >
                {/* Image Header Area */}
                <div className="relative h-56 overflow-hidden">
                   <div className="absolute inset-0 bg-linear-to-r from-gray-600 to-gray-700 opacity-90 mix-blend-multiply z-10" />
                   <img 
                    src={[
                      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=800&auto=format&fit=crop",
                      "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=800&auto=format&fit=crop",
                      "https://images.unsplash.com/photo-1573164713988-8665fc963095?q=80&w=800&auto=format&fit=crop",
                    ][index]} 
                    alt={item.company} 
                    className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                   />
                   
                   {/* Badge */}
                   <div className="absolute top-4 left-4 z-20">
                     <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md text-white text-xs font-semibold tracking-wider rounded-full border border-white/30">
                       {item.industry}
                     </span>
                   </div>

                   {/* Content Overlay */}
                   <div className="absolute bottom-0 left-0 w-full p-6 z-20 text-white">
                     <h3 className="text-xl font-bold mb-1 group-hover:translate-x-1 transition-transform duration-300">
                       {item.company}
                     </h3>
                     <p className="text-white/80 text-sm font-light">
                       {item.program}
                     </p>
                   </div>
                </div>

                {/* Card Body */}
                <div className="p-6 flex flex-col grow">
                  <div className="space-y-4 grow">
                    {/* Challenge */}
                    <div className="flex gap-3">
                      <div className="shrink-0 w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                        <Zap className="w-5 h-5 text-gray-600" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 whitespace-nowrap">{t('pages.enterprises.caseStudies.challengeLabel')}</h4>
                        <p className={`text-gray-700 text-sm leading-relaxed ${proseAlignClass}`}>
                          {item.challenge}
                        </p>
                      </div>
                    </div>

                    {/* Result */}
                    <div className="flex gap-3">
                      <div className="shrink-0 w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                        <Trophy className="w-5 h-5 text-gray-600" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 whitespace-nowrap">{t('pages.enterprises.caseStudies.resultLabel')}</h4>
                        <p className={`text-gray-900 font-semibold text-sm leading-relaxed ${proseAlignClass}`}>
                          {item.result}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Action Footer */}
                  <div className="mt-8 pt-6 border-t border-gray-100">
                    <Link 
                      to={`/case-studies/${['global-tech', 'manufacturing-group', 'ngo-org'][index]}`}
                      className="flex items-center justify-between w-full group/btn"
                    >
                      <span className={`text-[#060d3d] font-semibold group-hover/btn:text-[#050a2e] transition-colors ${singleLineClass}`}>
                        {t('pages.enterprises.caseStudies.readFullCase')}
                      </span>
                      <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center group-hover/btn:bg-[#060d3d] group-hover/btn:text-white transition-all duration-300">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* 案例数据 */}
          <div className="mt-16 bg-[#060d3d]/5 rounded-2xl p-8 md:p-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {caseStudyStats.map((stat) => (
                <div key={stat.label}>
                  <div className="text-4xl md:text-5xl font-bold text-[#060d3d] mb-2 whitespace-nowrap">{stat.value}</div>
                  <p className="text-gray-600">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 合作优势区 (#advantages) */}
      <section id="advantages" className="py-20 bg-linear-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4 md:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#060d3d] mb-4">{t('pages.enterprises.advantages.title')}</h2>
            <p className="text-gray-600 text-lg">{t('pages.enterprises.advantages.description')}</p>
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-20 max-w-7xl mx-auto">
            {/* Left Column - Advantages */}
            <div>
              <div className="mb-12">
                <h3 className="text-3xl text-[#060d3d] mb-2 tracking-wide font-bold">{t('pages.enterprises.advantages.leftTitle')}</h3>
                <div className="h-1 w-20 bg-linear-to-r from-gray-400 to-[#060d3d] rounded-full"></div>
                <p className={`text-gray-500 text-sm mt-3 ${proseAlignClass}`}>{t('pages.enterprises.advantages.leftDescription')}</p>
              </div>

              <div className="space-y-0">
                {advantageItems.map((advantage, index) => (
                  <AdvantageItem
                    key={advantage.number}
                    {...advantage}
                    icon={[Globe2, UserCog, Award, Zap][index]}
                    color="#060d3d"
                    isLast={index === 3}
                    isZh={isZh}
                  />
                ))}
              </div>
            </div>

            {/* Right Column - Process */}
            <div>
              <div className="mb-12">
                <h3 className="text-3xl text-[#060d3d] mb-2 tracking-wide font-bold">{t('pages.enterprises.advantages.rightTitle')}</h3>
                <div className="h-1 w-20 bg-linear-to-r from-[#060d3d] to-gray-400 rounded-full"></div>
                <p className={`text-gray-500 text-sm mt-3 ${proseAlignClass}`}>{t('pages.enterprises.advantages.rightDescription')}</p>
              </div>

              <div className="space-y-0">
                {processItems.map((process, index) => (
                  <ProcessStep
                    key={process.number}
                    {...process}
                    icon={[MessageCircle, FileText, Handshake, Settings, BarChart3][index]}
                    color="#060d3d"
                    isLast={index === 4}
                    isZh={isZh}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 联系合作区 (#contact) */}
      <section id="contact" className="py-20 bg-linear-to-br from-[#060d3d] to-[#030510] text-white">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">{t('pages.enterprises.contact.title')}</h2>
              <p className={`text-white/80 text-lg mb-8 leading-relaxed ${proseAlignClass}`}>
                {t('pages.enterprises.contact.description')}
              </p>

              <div className="space-y-6 mb-8">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center shrink-0">
                    <Mail className="text-gray-300 w-5 h-5" />
                  </div>
                  <div>
                    <h4 className={`font-semibold text-white mb-1 ${titleWrapClass}`}>{contactItems[0]?.title}</h4>
                    <p className={`text-white/70 ${singleLineClass}`}>{contactItems[0]?.content}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center shrink-0">
                    <Phone className="text-gray-300 w-5 h-5" />
                  </div>
                  <div>
                    <h4 className={`font-semibold text-white mb-1 ${titleWrapClass}`}>{contactItems[1]?.title}</h4>
                    <p className={`text-white/70 ${singleLineClass}`}>{contactItems[1]?.content}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center shrink-0">
                    <MapPin className="text-gray-300 w-5 h-5" />
                  </div>
                  <div>
                    <h4 className={`font-semibold text-white mb-1 ${titleWrapClass}`}>{contactItems[2]?.title}</h4>
                    <p className={`text-white/70 ${proseAlignClass}`}>{contactItems[2]?.content}</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <a href="#" className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
                  <Linkedin className="text-white w-5 h-5" />
                </a>
                <a href="#" className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
                  <Twitter className="text-white w-5 h-5" />
                </a>
                <a href="#" className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
                  <Facebook className="text-white w-5 h-5" />
                </a>
                <a href="#" className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
                  <Instagram className="text-white w-5 h-5" />
                </a>
              </div>
            </div>

            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-8 border border-white/10">
              <h3 className="text-2xl font-semibold text-white mb-6">{t('pages.enterprises.contact.formTitle')}</h3>
              <p className={`text-white/80 mb-6 ${proseAlignClass}`}>
                {t('pages.enterprises.contact.formDescription')}
              </p>
              <button 
                onClick={() => navigate('/contact?type=corporate')}
                className={`w-full bg-white hover:bg-gray-100 text-[#060d3d] font-semibold py-3 rounded-lg transition-all hover:shadow-lg flex items-center justify-center gap-2 ${singleLineClass}`}
              >
                {t('pages.enterprises.contact.formButton')}
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
