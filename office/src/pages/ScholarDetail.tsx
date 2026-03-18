import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRightCircle, CheckCircle, ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Layout } from './Layout';
import { Button } from './ui/button';
import { getScholarValueDetails } from '../data/valueProps';

type ScholarDetailPageContent = {
  notFoundTitle: string;
  notFoundDescription: string;
  backHome: string;
  highlightsTitle: string;
  questionsTitle: string;
  moreDirectionsTitle: string;
  learnMore: string;
  backToValue: string;
};

export function ScholarDetail() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const scholarValueDetails = useMemo(() => getScholarValueDetails(), [i18n.language]);
  const pageContent = t('pages.scholarDetail', {
    returnObjects: true,
  }) as ScholarDetailPageContent;

  const detail = useMemo(
    () => scholarValueDetails.find((item) => item.slug === slug),
    [scholarValueDetails, slug],
  );

  if (!detail) {
    return (
      <Layout>
        <div className="container mx-auto px-4 lg:px-8 py-32">
          <div className="max-w-xl mx-auto text-center space-y-6">
            <h1 className="text-3xl font-semibold text-slate-900">
              {pageContent.notFoundTitle}
            </h1>
            <p className="text-slate-600">
              {pageContent.notFoundDescription}
            </p>
            <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white">
              <Link to="/scholars">{pageContent.backHome}</Link>
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  const ctaLink = useMemo(() => {
    if (!detail.ctaTarget) {
      return undefined;
    }
    if (detail.ctaTarget.startsWith('/')) {
      return detail.ctaTarget;
    }
    if (detail.ctaTarget.startsWith('#')) {
      return `/${detail.ctaTarget}`;
    }
    return detail.ctaTarget;
  }, [detail.ctaTarget]);

  const otherHighlights = scholarValueDetails.filter(
    (item) => item.slug !== detail.slug,
  );

  return (
    <Layout>
       <section className="relative min-h-[70vh] flex items-center overflow-hidden mb-10">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-900/95 via-purple-900/90 to-pink-900/95 z-10" />
          <motion.img
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.5 }}
            src={detail.image}
            alt={detail.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Animated Background Elements */}
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl z-10"
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 50, 0],
            y: [0, -30, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
          }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-400/20 rounded-full blur-3xl z-10"
          animate={{
            scale: [1, 1.3, 1],
            x: [0, -40, 0],
            y: [0, 40, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
          }}
        />

        {/* Content */}
        <div className="container mx-auto px-4 lg:px-8 relative z-20 py-20">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl"
          >
            {/* Breadcrumb */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-2 text-white/70 mb-24"
            >
             
            </motion.div>

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-5xl md:text-7xl text-white mb-6 leading-tight"
            >
              {detail.title}
            </motion.h1>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-xl md:text-2xl text-white/90 mb-8 leading-relaxed max-w-3xl"
            >
              {detail.description}
            </motion.p>

            {/* CTA Button */}
            {ctaLink && detail.ctaLabel && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Link to={ctaLink}>
                  <Button
                    size="lg"
                    className="bg-white text-blue-900 hover:bg-blue-50 shadow-2xl text-lg px-8 py-6 rounded-full group mb-10"
                  >
                    <span>{detail.ctaLabel}</span>
                    <ExternalLink className="w-5 h-5 ml-2 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </Button>
                </Link>
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
        >
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex items-start justify-center p-2">
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-1.5 h-1.5 bg-white rounded-full"
            />
          </div>
        </motion.div>
      </section>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[2fr,1fr]">
            <div className="space-y-10">
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-slate-900">{pageContent.highlightsTitle}</h2>
                <p className="text-slate-600 leading-relaxed">{detail.summary}</p>
                <div className="grid gap-4 mb-6">
                  {detail.highlights.map((highlight) => (
                    <div
                      key={highlight}
                      className="flex items-start gap-3 rounded-2xl bg-slate-50 border border-slate-100 p-6"
                    >
                      <CheckCircle className="w-5 h-5 text-purple-500 mt-1" />
                      <span className="text-slate-700 leading-relaxed">
                        {highlight}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {detail.sections && (
                <div className="space-y-10 mb-6">
                  {detail.sections.map((section) => (
                    <div
                      key={section.title}
                      className="rounded-3xl border border-slate-100 bg-slate-50 p-8 shadow-sm"
                    >
                      <h3 className="text-xl font-semibold text-slate-900 mb-4">
                        {section.title}
                      </h3>
                      <ul className="space-y-3 text-slate-600">
                        {section.items.map((item) => (
                          <li key={item} className="flex items-start gap-3">
                            <ArrowRightCircle className="w-5 h-5 text-blue-500 mt-1" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-8">
              {detail.questions && (
                <div className="rounded-3xl border border-purple-100 bg-purple-50 p-6 space-y-4">
                  <h3 className="text-lg font-semibold text-purple-900">
                    {pageContent.questionsTitle}
                  </h3>
                  <ul className="space-y-3 text-purple-900/80 text-sm leading-relaxed">
                    {detail.questions.map((question) => (
                      <li key={question} className="flex items-start gap-3">
                        <ArrowRightCircle className="w-4 h-4 mt-1 text-purple-500" />
                        {question}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="rounded-3xl border border-slate-100 bg-slate-50 p-6 space-y-6">
                <h3 className="text-lg font-semibold text-slate-900">
                  {pageContent.moreDirectionsTitle}
                </h3>
                <div className="grid gap-4">
                  {otherHighlights.slice(0, 3).map((solution) => (
                    <Link
                      key={solution.slug}
                      to={`/scholars/${solution.slug}`}
                      className="group rounded-2xl border border-transparent bg-white p-6 shadow-sm transition hover:border-purple-200 hover:shadow-md"
                    >
                      <h4 className="text-sm font-semibold text-slate-900 group-hover:text-blue-600">
                        {solution.title}
                      </h4>
                      <p className="text-xs text-slate-600 mt-1">
                        {solution.summary}
                      </p>
                      <div className="mt-3 inline-flex items-center gap-1 text-blue-500 text-xs">
                        {pageContent.learnMore}
                        <ArrowRightCircle className="w-3 h-3" />
                      </div>
                    </Link>
                  ))}
                </div>
                <Button variant="ghost" className="text-blue-600" asChild>
                  <Link to="/scholars">{pageContent.backToValue}</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}

