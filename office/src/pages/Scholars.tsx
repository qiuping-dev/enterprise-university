import { useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import whyImage from '../assets/images/why.png';
import {
  Award,
  BookOpen,
  ChevronRight,
  Cpu,
  Database,
  FileText,
  FlaskConical,
  Globe2,
  GraduationCap,
  Handshake,
  Laptop,
  MessageSquare,
  PenTool,
  Quote,
  Trophy,
  Users,
} from 'lucide-react';
import { Layout } from './Layout';
import scholarBgVideo from '../assets/images/scholars.mp4';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const imageCardVariants = {
  hidden: {
    opacity: 0,
    y: 48,
    scale: 1.08,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 1.1,
      ease: [0.19, 1, 0.22, 1] as const,
    },
  },
};

const reducedMotionVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.45 },
  },
};

type ScholarsPageContent = {
  hero: {
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
  };
  whyChooseUs: {
    headingPieces: Array<{
      text: string;
      rotation: number;
      offsetX: string;
    }>;
    description: string;
    imageAlt: string;
  };
  coreValues: {
    eyebrow: string;
    titleLead: string;
    titleHighlight: string;
    description: string;
    items: Array<{
      title: string;
      description: string;
      imageAlt: string;
    }>;
  };
  services: {
    title: string;
    description: string;
    items: Array<{
      title: string;
      description: string;
    }>;
    imageAlt: string;
    testimonial: {
      title: string;
      quote: string;
      author: string;
    };
    stat: {
      value: string;
      label: string;
    };
  };
  resources: {
    title: string;
    description: string;
    matrixTitle: string;
    matrixItems: Array<{
      title: string;
      value: string;
      progress: string;
    }>;
    chartTitle: string;
    chartTooltipLabel: string;
    chartData: Array<{
      name: string;
      value: number;
      color: string;
    }>;
    categories: Array<{
      title: string;
      items: string[];
    }>;
  };
  crisisOpportunity: {
    title: string;
    description: string;
    overview: string;
    modules: Array<{
      title: string;
      description: string;
      imageAlt: string;
    }>;
  };
  success: {
    title: string;
    description: string;
    items: Array<{
      name: string;
      role: string;
      description: string;
      achievement: string;
      imageAlt: string;
    }>;
  };
  join: {
    title: string;
    description: string;
    cardDescription: string;
    button: string;
    helperText: string;
  };
};

const coreValueIcons = [Award, Globe2, Cpu, GraduationCap, PenTool, Users] as const;
const coreValueImages = [
  'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=800&q=80',
] as const;
const serviceIcons = [
  BookOpen,
  FlaskConical,
  FileText,
  MessageSquare,
  Trophy,
] as const;
const resourceMatrixIcons = [
  BookOpen,
  FileText,
  Handshake,
  Users,
  Database,
] as const;
const resourceCategoryIcons = [Laptop, BookOpen, Globe2] as const;
const crisisImages = [
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=800&q=80',
] as const;
const successImages = [
  'https://picsum.photos/id/1005/100/100',
  'https://picsum.photos/id/1000/100/100',
  'https://picsum.photos/id/1012/100/100',
] as const;
const scholarServiceImage = 'https://picsum.photos/id/180/800/600';

export function Scholars() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const imageCardRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  const isImageInView = useInView(imageCardRef, { amount: 0.4, once: true });
  const pageContent = t('pages.scholars', {
    returnObjects: true,
  }) as ScholarsPageContent;

  const scrollToSection = useCallback((target: string) => {
    const id = target.startsWith('#') ? target.slice(1) : target;
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -96;
      const y =
        element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }, []);

  const chartData = pageContent.resources.chartData;

  const CustomTooltip = ({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: Array<{ value: number }>;
    label?: string;
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 shadow-lg rounded-lg">
          <p className="font-medium text-gray-900">{label}</p>
          <p className="text-[#060d3d]">
            {pageContent.resources.chartTooltipLabel}: {payload[0].value}%
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Layout>
      {/* Video Hero Section - Kept from original */}
      <section className="relative min-h-screen flex items-center">
        <div className="absolute inset-0">
          <video
            src={scholarBgVideo}
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full object-cover"
          />
          {/* Video Overlay */}
          <div className="absolute inset-0 bg-black/50" />
        </div>
        <div className="relative z-10 container mx-auto px-4 lg:px-8 py-24 lg:py-32 text-white">
          <div className="max-w-3xl space-y-8">
            <h1
             
              className="text-5xl lg:text-7xl font-bold leading-tight"
            >
              {pageContent.hero.title}
            </h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-xl text-white/90 leading-relaxed"
            >
              {pageContent.hero.subtitle}
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 pt-4"
            >
                <button onClick={() => scrollToSection('join')} className="bg-white text-[#060d3d] px-8 py-3 rounded-lg font-semibold text-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1">
                    {pageContent.hero.primaryCta}
                </button>
                <button onClick={() => navigate('/course-library')} className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-lg font-semibold text-lg hover:bg-white/10 transition-all">
                    {pageContent.hero.secondaryCta}
                </button>
            </motion.div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 w-full h-16 bg-gradient-to-t from-white to-transparent"></div>
      </section>

      {/* Why Choose Us Section from WhyChooseUs.tsx */}
      <section className="relative isolate overflow-hidden px-6 py-16 text-black sm:px-10 lg:py-24 bg-white">
        <div className="mx-auto w-full max-w-6xl">
          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-6 left-0 -z-10 w-[92%]  rounded-[26px] bg-why-cream shadow-[0_60px_140px_rgba(105,63,3,0.35)] sm:inset-y-8 sm:w-[86%] lg:w-[70%]"
            />

            <div className="relative z-10 grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-[1.05fr_0.85fr] lg:items-center">
              <div className="flex flex-col">
                <h1
                  className="flex flex-col gap-2 font-black tracking-(--letter-spacing-body) text-black m-10 p-6"
                  style={{
                    fontSize: 'clamp(3.75rem, 9vw, 8.5rem)',
                    lineHeight: 1,
                    letterSpacing: '-0.01em',
                  }}
                >
                  {pageContent.whyChooseUs.headingPieces.map(({ text, rotation, offsetX }) => (
                    <span
                      key={`${text}-${rotation}`}
                      className="drop-shadow-[0_18px_35px_rgba(0,0,0,0.4)]"
                      style={{
                        display: 'block',
                        transform: `rotate(${rotation}deg) translateX(${offsetX})`,
                      }}
                    >
                      {text}
                    </span>
                  ))}
                </h1>

                <p className=" max-w-2xl text-lg leading-relaxed text-black/85 lg:text-xl ml-10 mb-16">
                  {pageContent.whyChooseUs.description}
                </p>
              </div>

              <div className="relative flex justify-center lg:justify-end">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-6 -right-6 hidden h-48 w-48 rounded-[32px] bg-gray-200 blur-2xl lg:block"
                />

              <div className="w-full max-w-md sm:max-w-lg md:max-w-xl lg:h-[700px] lg:w-[580px] lg:max-w-none lg:translate-x-[10%]">
                <motion.div
                  ref={imageCardRef}
                  className="relative  w-full overflow-hidden rounded-[32px] shadow-[0_35px_90px_rgba(15,23,42,0.35)] will-change-transform"
                  variants={reduceMotion ? reducedMotionVariants : imageCardVariants}
                  initial="hidden"
                  animate={isImageInView || reduceMotion ? 'visible' : 'hidden'}
                >
                  <motion.img
                    src={whyImage}
                    alt={pageContent.whyChooseUs.imageAlt}
                      className="h-full w-full object-cover"
                      initial={{ scale: 1.15 }}
                      animate={isImageInView || reduceMotion ? { scale: 1 } : { scale: 1.15 }}
                      transition={{ duration: 1.4, ease: [0.19, 1, 0.22, 1] as const }}
                    />
                    <div className="pointer-events-none absolute inset-0  from-black/65 via-transparent to-transparent" />
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 核心价值 (#value) */}
      <section id="value" className="py-24 md:py-32 bg-white overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          
          {/* 背景装饰 */}
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-gray-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-gray-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
          <div className="absolute -bottom-32 left-1/3 w-96 h-96 bg-gray-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000" />

          <div className="text-center max-w-3xl mx-auto mb-24 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-[#060d3d] font-semibold tracking-wider uppercase mb-2 block">
                {pageContent.coreValues.eyebrow}
              </span>
              <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900 tracking-tight leading-tight">
                {pageContent.coreValues.titleLead}
                <br/>
                <span className="text-[#060d3d]">
                  {pageContent.coreValues.titleHighlight}
                </span>
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                {pageContent.coreValues.description}
              </p>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10">
            {pageContent.coreValues.items.map((item, index) => {
              const Icon = coreValueIcons[index];
              const image = coreValueImages[index];

              return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                whileHover={{ y: -8 }}
                className="group relative bg-white rounded-[2rem] overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100"
              >
                {/* 图片区域 - 缩小高度 */}
                <div className="relative h-48 overflow-hidden">
                    <img 
                        src={image}
                        alt={item.imageAlt}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-80" />
                    
                    {/* 炫酷流光效果 */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out z-20" />

                    {/* 图标悬浮在图片上 */}
                    <div className="absolute bottom-4 left-6 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center shadow-lg group-hover:bg-[#060d3d]/80 group-hover:border-[#060d3d] transition-all duration-300">
                        <Icon className="w-6 h-6 text-white" />
                    </div>
                </div>

                {/* 内容区域 - 常驻显示 */}
                <div className="p-6 pt-6 relative bg-white">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-2xl font-bold text-gray-900 group-hover:text-[#060d3d] transition-colors duration-300">
                            {item.title}
                        </h3>
                        <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-gray-100 transition-colors">
                             <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#060d3d] transition-colors" />
                        </div>
                    </div>

                    {/* 装饰条 */}
                    <div className="w-12 h-1 bg-[#060d3d] rounded-full mb-4 group-hover:w-full transition-all duration-500 ease-out opacity-80" />

                    <p className="text-gray-600 leading-relaxed text-sm md:text-base font-medium">
                        {item.description}
                    </p>
                </div>
              </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 专属服务 (#services) */}
      <section id="services" className="py-16 md:py-24 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
                <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900">{pageContent.services.title}</h2>
                <p className="text-xl text-gray-600">{pageContent.services.description}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <div className="order-2 lg:order-1">
                    <div className="space-y-8">
                        {pageContent.services.items.map((item, index) => {
                          const Icon = serviceIcons[index];

                          return (
                            <motion.div 
                                key={item.title}
                                initial={{ opacity: 0, x: -20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.1 + index * 0.1 }}
                                className="flex gap-6"
                            >
                                <div className="w-12 h-12 bg-[#060d3d] rounded-lg flex items-center justify-center flex-shrink-0">
                                    <Icon className="text-white w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold mb-2 text-gray-900">{item.title}</h3>
                                    <p className="text-gray-600">{item.description}</p>
                                </div>
                            </motion.div>
                          );
                        })}
                    </div>
                </div>

                <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 }}
                    className="order-1 lg:order-2"
                >
                    <div className="relative">
                        <div className="bg-white rounded-2xl shadow-xl p-1">
                            <img src={scholarServiceImage} alt={pageContent.services.imageAlt} className="rounded-xl w-full h-auto" />
                        </div>
                        <div className="absolute -bottom-6 -left-6 bg-[#060d3d] text-white p-6 rounded-xl shadow-lg max-w-xs hidden sm:block">
                            <div className="flex items-center mb-2">
                                <Quote className="w-6 h-6 mr-2 text-white/80" />
                                <span className="font-bold text-lg">{pageContent.services.testimonial.title}</span>
                            </div>
                            <p className="italic text-sm text-white/90">
                                {pageContent.services.testimonial.quote}
                            </p>
                            <div className="mt-4 font-semibold text-sm">—— {pageContent.services.testimonial.author}</div>
                        </div>
                        <div className="absolute -top-6 -right-6 bg-gray-100 text-[#060d3d] p-4 rounded-xl shadow-md">
                            <div className="text-center">
                                <div className="text-3xl font-bold">{pageContent.services.stat.value}</div>
                                <div className="text-sm font-medium">{pageContent.services.stat.label}</div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
      </section>

      {/* 资源优势 (#resources) */}
      <section id="resources" className="py-16 md:py-24 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
                <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900">{pageContent.resources.title}</h2>
                <p className="text-xl text-gray-600">{pageContent.resources.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="bg-gray-50 rounded-2xl p-8 shadow-md"
                >
                    <h3 className="text-2xl font-bold mb-6 text-gray-900">{pageContent.resources.matrixTitle}</h3>
                    <div className="space-y-6">
                        {pageContent.resources.matrixItems.map((item, index) => {
                          const Icon = resourceMatrixIcons[index];

                          return (
                            <div key={item.title} className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-4">
                                            <Icon className="text-[#060d3d] w-5 h-5" />
                                        </div>
                                        <span className="text-lg font-medium text-gray-800">{item.title}</span>
                                    </div>
                                    <span className="text-2xl font-bold text-[#060d3d]">{item.value}</span>
                                </div>
                                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                                    <div className="h-full bg-[#060d3d] rounded-full" style={{ width: item.progress }}></div>
                                </div>
                            </div>
                          );
                        })}
                    </div>
                </motion.div>

                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 }}
                >
                    <h3 className="text-2xl font-bold mb-6 text-gray-900">{pageContent.resources.chartTitle}</h3>
                    <div className="bg-gray-50 rounded-2xl p-6 shadow-md h-[400px] flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#4B5563', fontSize: 12 }} interval={0} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#4B5563' }} unit="%" />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
                                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {pageContent.resources.categories.map((category, index) => {
                  const Icon = resourceCategoryIcons[index];

                  return (
                    <motion.div 
                        key={category.title}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 + index * 0.1 }}
                        className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-8 shadow-md hover:-translate-y-2 hover:shadow-xl transition-all duration-300"
                    >
                        <div className="w-14 h-14 bg-[#060d3d] rounded-xl flex items-center justify-center mb-6">
                            <Icon className="text-white w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-bold mb-3 text-gray-900">{category.title}</h3>
                        <ul className="space-y-3 text-gray-700">
                            {category.items.map((item) => (
                              <li key={item} className="flex items-start">
                                  <ChevronRight className="text-[#060d3d] mt-1 mr-2 w-4 h-4" />
                                  <span>{item}</span>
                              </li>
                            ))}
                        </ul>
                    </motion.div>
                  );
                })}
            </div>
        </div>
      </section>

      {/* 高阶企业指导班 (#crisis-opportunity) */}
      <section id="crisis-opportunity" className="py-16 md:py-24 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-4xl mx-auto mb-12">
                <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900">{pageContent.crisisOpportunity.title}</h2>
                <p className="text-xl text-gray-600">{pageContent.crisisOpportunity.description}</p>
            </div>

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="max-w-5xl mx-auto bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-8 md:p-12 shadow-xl mb-12"
            >
                <div className="space-y-6">
                    <p className="text-lg leading-relaxed text-gray-700">
                        {pageContent.crisisOpportunity.overview}
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                        {pageContent.crisisOpportunity.modules.map((item, index) => (
                          <div key={item.title} className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300">
                              <div className="relative h-48 overflow-hidden">
                                  <img 
                                      src={crisisImages[index]} 
                                      alt={item.imageAlt}
                                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                                  />
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                              </div>
                              <div className="p-6">
                                  <h3 className="text-xl font-bold mb-3 text-gray-900">{item.title}</h3>
                                  <p className="text-gray-600 text-sm leading-relaxed">{item.description}</p>
                              </div>
                          </div>
                        ))}
                    </div>
                </div>
            </motion.div>
        </div>
      </section>

      {/* 成功案例 (#success) */}
      <section id="success" className="py-16 md:py-24 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
                <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900">{pageContent.success.title}</h2>
                <p className="text-xl text-gray-600">{pageContent.success.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {pageContent.success.items.map((item, index) => (
                  <motion.div 
                      key={item.name}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.1 + index * 0.1 }}
                      className="bg-white rounded-2xl p-8 shadow-md hover:-translate-y-2 hover:shadow-xl transition-all duration-300"
                  >
                      <div className="flex items-center mb-6">
                          <img src={successImages[index]} alt={item.imageAlt} className="w-16 h-16 rounded-full object-cover mr-4" />
                          <div>
                              <h4 className="text-xl font-bold text-gray-900">{item.name}</h4>
                              <p className="text-gray-600">{item.role}</p>
                          </div>
                      </div>
                      <p className="text-gray-700 mb-4">{item.description}</p>
                      <div className="flex items-center text-[#060d3d] font-medium">
                          <span>{item.achievement}</span>
                      </div>
                  </motion.div>
                ))}
            </div>
        </div>
      </section>

      {/* 加入我们 (#join) */}
      <section id="join" className="py-16 md:py-24 bg-[#060d3d] text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold mb-4">{pageContent.join.title}</h2>
                <p className="text-xl text-white/90">{pageContent.join.description}</p>
            </div>

            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 max-w-4xl mx-auto"
            >
                <div className="text-center space-y-6">
                    <p className="text-gray-700 text-lg">
                        {pageContent.join.cardDescription}
                    </p>
                    <button 
                        onClick={() => navigate('/contact?type=individual')}
                        className="w-full bg-[#060d3d] hover:bg-[#050a2e] text-white font-bold py-3 px-6 rounded-lg transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center justify-center gap-2"
                    >
                        {pageContent.join.button}
                        <ChevronRight className="w-5 h-5" />
                    </button>
                    <p className="text-center text-gray-600 text-sm">
                        {pageContent.join.helperText}
                    </p>
                </div>
            </motion.div>
        </div>
      </section>
    </Layout>
  );
}
