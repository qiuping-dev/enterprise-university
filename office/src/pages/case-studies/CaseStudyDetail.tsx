import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Layout } from '../Layout';
import { 
  ArrowLeft, 
  CheckCircle, 
  Users, 
  Target, 
  Clock, 
  Award,
  Quote,
  BarChart3,
  Globe
} from 'lucide-react';

type CaseStudyModule = {
  title: string;
  desc: string;
};

type CaseStudyResult = {
  label: string;
  value: string;
  desc: string;
};

type CaseStudyRecord = {
  title: string;
  company: string;
  industry: string;
  location: string;
  duration: string;
  bgImage: string;
  challenge: {
    summary: string;
    points: string[];
  };
  solution: {
    summary: string;
    modules: CaseStudyModule[];
  };
  results: CaseStudyResult[];
  testimonial: {
    quote: string;
    author: string;
    role: string;
  };
};

type CaseStudyPageCopy = {
  notFoundTitle: string;
  backHome: string;
  backToList: string;
  durationLabel: string;
  challengeTitle: string;
  solutionTitle: string;
  resultsTitle: string;
  ctaTitle: string;
  ctaDescription: string;
  ctaButton: string;
  caseStudies: Record<string, CaseStudyRecord>;
};

export function CaseStudyDetail() {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // 确保页面加载时滚动到顶部
  React.useEffect(() => {
    scrollToTop();
  }, [id]);

  const pageCopy = t('pages.caseStudyDetail', {
    returnObjects: true,
  }) as CaseStudyPageCopy;
  const data = id ? pageCopy.caseStudies[id] : undefined;

  if (!data) {
    return (
      <Layout>
        <div className="min-h-screen flex flex-col items-center justify-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">{pageCopy.notFoundTitle}</h2>
          <Link to="/enterprises" className="text-blue-600 hover:underline flex items-center">
            <ArrowLeft className="w-4 h-4 mr-2" /> {pageCopy.backHome}
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Hero Section */}
      <div className="relative h-[60vh] min-h-[500px] flex items-center">
        <div className="absolute inset-0">
          <img 
            src={data.bgImage} 
            alt={data.title} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0A2463]/80 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A2463] via-transparent to-transparent" />
        </div>

        <div className="container mx-auto px-4 md:px-8 relative z-10 pt-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            <Link 
              to="/enterprises" 
              className="inline-flex items-center text-white/80 hover:text-[#D4AF37] transition-colors mb-8 group"
            >
              <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
              {pageCopy.backToList}
            </Link>
            <div className="flex items-center gap-4 mb-6">
              <span className="px-4 py-1.5 bg-[#D4AF37] text-[#0A2463] font-bold text-sm rounded-full uppercase tracking-wider">
                {data.industry}
              </span>
              <span className="text-white/80 flex items-center text-sm">
                <Clock className="w-4 h-4 mr-1.5" />
                {pageCopy.durationLabel}{data.duration}
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              {data.title}
            </h1>
            <div className="flex items-center gap-6 text-white/90">
              <div className="flex items-center">
                <Users className="w-5 h-5 mr-2 text-[#D4AF37]" />
                <span>{data.company}</span>
              </div>
              <div className="hidden md:flex items-center">
                <Globe className="w-5 h-5 mr-2 text-[#D4AF37]" />
                <span>{data.location}</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white py-20">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Left Column: Challenge & Solution */}
            <div className="lg:col-span-8 space-y-16">
              {/* Challenge Section */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
                    <Target className="w-6 h-6 text-red-500" />
                  </div>
                  <h2 className="text-3xl font-bold text-[#0A2463]">{pageCopy.challengeTitle}</h2>
                </div>
                <div className="prose prose-lg text-gray-600 max-w-none">
                  <p className="mb-6 text-xl leading-relaxed font-light text-gray-800">
                    {data.challenge.summary}
                  </p>
                  <ul className="space-y-4 list-none pl-0 mt-8">
                    {data.challenge.points.map((point, index) => (
                      <li key={index} className="flex items-start gap-4 bg-red-50/50 p-4 rounded-lg border-l-4 border-red-200">
                        <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-red-500 font-bold text-sm shadow-sm shrink-0">
                          {index + 1}
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.section>

              {/* Solution Section */}
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
                    <Award className="w-6 h-6 text-blue-600" />
                  </div>
                  <h2 className="text-3xl font-bold text-[#0A2463]">{pageCopy.solutionTitle}</h2>
                </div>
                <p className="text-xl text-gray-600 mb-10 leading-relaxed">
                  {data.solution.summary}
                </p>
                <div className="grid gap-6">
                  {data.solution.modules.map((module, index) => (
                    <div key={index} className="bg-white border border-gray-100 rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
                      <h3 className="text-xl font-bold text-[#0A2463] mb-3 flex items-center">
                        <CheckCircle className="w-5 h-5 text-[#D4AF37] mr-3" />
                        {module.title}
                      </h3>
                      <p className="text-gray-600 pl-8">
                        {module.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.section>
            </div>

            {/* Right Column: Results & Testimonial */}
            <div className="lg:col-span-4 space-y-10">
              {/* Results Card */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="bg-[#0A2463] rounded-2xl p-8 text-white shadow-2xl relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4AF37]/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                
                <div className="flex items-center gap-3 mb-8 relative z-10">
                  <BarChart3 className="w-6 h-6 text-[#D4AF37]" />
                  <h3 className="text-2xl font-bold">{pageCopy.resultsTitle}</h3>
                </div>

                <div className="space-y-8 relative z-10">
                  {data.results.map((result, index) => (
                    <div key={index} className="border-b border-white/10 pb-6 last:border-0 last:pb-0">
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="text-4xl font-bold text-[#D4AF37]">{result.value}</span>
                        <span className="text-sm text-white/60 uppercase tracking-wider">{result.label}</span>
                      </div>
                      <p className="text-white/80 text-sm leading-relaxed">
                        {result.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Testimonial Card */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="bg-[#F8FAFC] rounded-2xl p-8 border border-gray-200 relative"
              >
                <Quote className="w-10 h-10 text-gray-200 absolute top-6 right-6" />
                <blockquote className="text-gray-600 italic text-lg mb-6 relative z-10 leading-relaxed">
                  "{data.testimonial.quote}"
                </blockquote>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-gray-500 font-bold text-xl">
                    {data.testimonial.author.charAt(0)}
                  </div>
                  <div>
                    <div className="font-bold text-[#0A2463]">{data.testimonial.author}</div>
                    <div className="text-sm text-gray-500">{data.testimonial.role}</div>
                  </div>
                </div>
              </motion.div>

              {/* CTA Box */}
              <div className="bg-[#D4AF37]/10 rounded-2xl p-6 text-center border border-[#D4AF37]/20">
                <h4 className="font-bold text-[#0A2463] mb-2">{pageCopy.ctaTitle}</h4>
                <p className="text-sm text-gray-600 mb-4">
                  {pageCopy.ctaDescription}
                </p>
                <button 
                  onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                  className="w-full py-3 bg-[#0A2463] text-white rounded-lg font-semibold hover:bg-[#0A2463]/90 transition-colors"
                >
                  {pageCopy.ctaButton}
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </Layout>
  );
}

