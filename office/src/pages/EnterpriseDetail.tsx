import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Target,
  Zap,
  Award,
  Users,
  TrendingUp,
  ExternalLink,
  AlertCircle,
  Lightbulb,
  BarChart3,
  Globe2,
  ShieldCheck
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Layout } from './Layout';
import { Button } from './ui/button';
import { getEnterpriseValueDetails, type AlumniStory } from '../data/valueProps';

export function EnterpriseDetail() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const enterpriseValueDetails = useMemo(() => getEnterpriseValueDetails(), [i18n.language]);
  const defaultAlumniStories = t('pages.enterpriseDetail.defaultAlumniStories', {
    returnObjects: true,
  }) as Array<Omit<AlumniStory, 'image'>>;

  const detail = useMemo(
    () => enterpriseValueDetails.find((item) => item.slug === slug),
    [enterpriseValueDetails, slug],
  );

  // Determine CTA link
  const ctaLink = useMemo(() => {
    if (!detail?.ctaTarget) return undefined;
    if (detail.ctaTarget.startsWith('/') || detail.ctaTarget.startsWith('#')) {
      return detail.ctaTarget;
    }
    return `/${detail.ctaTarget}`;
  }, [detail]);

  // Get other solutions for the sidebar/bottom
  const otherSolutions = useMemo(
    () =>
      enterpriseValueDetails
        .filter((item) => item.slug !== detail?.slug)
        .slice(0, 3),
    [detail, enterpriseValueDetails],
  );

  // Alumni stories (fallback to default if specific ones aren't provided)
  const alumniStories = useMemo(() => {
    if (detail?.alumniStories && detail.alumniStories.length > 0) {
      return detail.alumniStories.slice(0, 2);
    }
    return defaultAlumniStories.map((story, index) => ({
      ...story,
      image: [
        'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
      ][index],
    }));
  }, [defaultAlumniStories, detail]);

  if (!detail) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-6 px-4"
          >
            <div className="w-24 h-24 mx-auto bg-blue-50 rounded-full flex items-center justify-center">
              <Target className="w-12 h-12 text-blue-600" />
            </div>
            <h1 className="text-4xl font-bold text-slate-900">
              {t('pages.enterpriseDetail.notFoundTitle')}
            </h1>
            <p className="text-lg text-slate-600 max-w-md mx-auto">
              {t('pages.enterpriseDetail.notFoundDescription')}
            </p>
            <Button
              asChild
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-8"
            >
              <Link to="/enterprises">{t('pages.enterpriseDetail.backHome')}</Link>
            </Button>
          </motion.div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* --- Hero Section --- */}
      <section className="relative h-[85vh] min-h-[600px] flex items-center overflow-hidden">
        {/* Background Image with Parallax & Overlay */}
        <div className="absolute inset-0 z-0">
          <motion.div
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            className="w-full h-full"
          >
            <img
              src={detail.image}
              alt={detail.title}
              className="w-full h-full object-cover"
            />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2463]/95 via-[#0A2463]/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A2463] via-transparent to-transparent opacity-90" />
        </div>

        {/* Animated Abstract Shapes */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <motion.div
            className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[100px]"
            animate={{
              y: [0, -50, 0],
              scale: [1, 1.2, 1],
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-[80px]"
            animate={{
              y: [0, 50, 0],
              scale: [1, 1.3, 1],
            }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>

        {/* Hero Content */}
        <div className="container mx-auto px-4 lg:px-8 relative z-10 pt-20">
          <div className="max-w-4xl">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="flex items-center gap-2 text-blue-300 mb-6 font-medium tracking-wide uppercase"
            >
              <Link to="/enterprises" className="hover:text-white transition-colors">
                {t('pages.enterpriseDetail.breadcrumbRoot')}
              </Link>
              <span>/</span>
              <span className="text-white/80">{detail.title}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-8 leading-[1.1]"
            >
              {detail.title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-xl md:text-2xl text-gray-200 mb-10 leading-relaxed max-w-2xl"
            >
              {detail.summary}
            </motion.p>

            {/* Key Highlight Tags */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="flex flex-wrap gap-3 mb-12"
            >
              {detail.highlights.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white text-sm font-medium"
                >
                  {tag}
                </span>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/50"
        >
          <span className="text-xs uppercase tracking-widest">{t('pages.enterpriseDetail.scroll')}</span>
          <div className="w-[1px] h-12 bg-gradient-to-b from-white/0 via-white/50 to-white/0" />
        </motion.div>
      </section>

      {/* --- Pain Point vs Solution Section --- */}
      <section className="py-24 bg-white relative z-10 -mt-20 rounded-t-[3rem]">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-stretch">
            
            {/* Pain Point Card */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-red-50/50 rounded-3xl p-8 lg:p-10 border border-red-100 relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                <AlertCircle className="w-32 h-32 text-red-600" />
              </div>
              <div className="relative z-10">
                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mb-6 text-red-600">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{t('pages.enterpriseDetail.painPointTitle')}</h3>
                <p className="text-lg text-gray-700 leading-relaxed">
                  {detail.painPoint || t('pages.enterpriseDetail.painPointFallback')}
                </p>
              </div>
            </motion.div>

            {/* Solution Card */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-[#0A2463] rounded-3xl p-8 lg:p-10 text-white relative overflow-hidden group shadow-2xl shadow-blue-900/20"
            >
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                <Lightbulb className="w-32 h-32 text-yellow-400" />
              </div>
              <div className="relative z-10">
                <div className="w-12 h-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center mb-6 text-yellow-400">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold mb-4">{t('pages.enterpriseDetail.solutionTitle')}</h3>
                <p className="text-lg text-white/90 leading-relaxed">
                  {detail.solution || t('pages.enterpriseDetail.solutionFallback')}
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* --- Main Content Split --- */}
      <section className="pb-24 bg-white">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-[1fr,380px] gap-16">
            
            {/* LEFT COLUMN: Deep Dive Content */}
            <div className="space-y-16">
              
              {/* Introduction */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="text-3xl font-bold text-gray-900 mb-6">{t('pages.enterpriseDetail.deepDiveTitle')}</h2>
                <p className="text-xl text-gray-600 leading-relaxed">
                  {detail.description}
                </p>
              </motion.div>

              {/* Detailed Sections (The "How") */}
              {detail.sections && detail.sections.map((section, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="border-t border-gray-100 pt-10"
                >
                  <div className="flex flex-col md:flex-row gap-6 md:gap-10">
                    <div className="md:w-1/3 flex-shrink-0">
                      <h3 className="text-2xl font-bold text-[#0A2463] mb-2">
                        {section.title}
                      </h3>
                      <div className="h-1 w-12 bg-blue-600 rounded-full" />
                    </div>
                    <div className="md:w-2/3">
                      <ul className="space-y-6">
                        {section.items.map((item, i) => (
                          <li key={i} className="flex items-start gap-4">
                            <div className="w-6 h-6 rounded-full bg-green-50 flex items-center justify-center flex-shrink-0 mt-1">
                              <CheckCircle2 className="w-4 h-4 text-green-600" />
                            </div>
                            <span className="text-gray-700 text-lg">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              ))}

              {/* Impact/Alumni Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-gray-50 rounded-3xl p-8 md:p-12"
              >
                <div className="flex items-center gap-4 mb-8">
                  <div className="p-3 bg-white rounded-xl shadow-sm">
                    <TrendingUp className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">{t('pages.enterpriseDetail.impactTitle')}</h3>
                </div>
                
                <div className="grid md:grid-cols-2 gap-8">
                  {alumniStories.map((story, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                      <div className="flex items-center gap-4 mb-4">
                        <img 
                          src={story.image} 
                          alt={story.name} 
                          className="w-12 h-12 rounded-full object-cover"
                        />
                        <div>
                          <div className="font-bold text-gray-900">{story.name}</div>
                          <div className="text-xs text-gray-500">{story.role}</div>
                        </div>
                      </div>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                        "{story.description}"
                      </p>
                      <div className="text-sm font-semibold text-blue-700 flex items-center gap-2">
                        <Award className="w-4 h-4" />
                        {story.achievement}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

            </div>

            {/* RIGHT COLUMN: Sidebar (Sticky) */}
            <div className="lg:sticky lg:top-32 h-fit space-y-8">
              
              {/* CTA Card */}
              <div className="bg-gradient-to-br from-[#0A2463] to-[#1E3A8A] rounded-3xl p-8 text-white shadow-xl">
                <h3 className="text-2xl font-bold mb-4">{t('pages.enterpriseDetail.ctaTitle')}</h3>
                <p className="text-white/80 mb-8">
                  {t('pages.enterpriseDetail.ctaDescription')}
                </p>
                {ctaLink && (
                  <Button asChild size="lg" className="w-full bg-white text-blue-900 hover:bg-blue-50 font-semibold h-12 rounded-xl">
                    <Link to={ctaLink}>
                      {detail.ctaLabel || t('pages.enterpriseDetail.defaultCtaLabel')} <ArrowRight className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>
                )}
                <div className="mt-6 flex items-center justify-center gap-4 text-sm text-white/60">
                  <div className="flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4" /> {t('pages.enterpriseDetail.certificationBadge')}
                  </div>
                  <div className="flex items-center gap-1">
                    <Globe2 className="w-4 h-4" /> {t('pages.enterpriseDetail.globalSupportBadge')}
                  </div>
                </div>
              </div>

              {/* FAQ / Questions */}
              {detail.questions && detail.questions.length > 0 && (
                <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm">
                  <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-yellow-500" />
                    {t('pages.enterpriseDetail.questionsTitle')}
                  </h3>
                  <ul className="space-y-4">
                    {detail.questions.map((q, i) => (
                      <li key={i} className="flex gap-3 text-gray-700 text-sm">
                        <span className="text-blue-200 font-bold text-lg leading-none">?</span>
                        {q}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Other Solutions */}
              <div>
                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
                  {t('pages.enterpriseDetail.moreSolutionsTitle')}
                </h4>
                <div className="space-y-3">
                  {otherSolutions.map((sol) => (
                    <Link 
                      key={sol.slug} 
                      to={`/enterprises/${sol.slug}`}
                      className="block bg-gray-50 hover:bg-blue-50 p-4 rounded-xl transition-colors border border-transparent hover:border-blue-100 group"
                    >
                      <div className="font-bold text-gray-900 group-hover:text-blue-700 transition-colors">
                        {sol.title}
                      </div>
                      <div className="text-xs text-gray-500 mt-1 truncate">
                        {sol.summary}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
