import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { FileText, Download, Folder, Archive } from 'lucide-react';

export function DocumentLibrary() {
  const { t, i18n } = useTranslation();
  const content = useMemo(
    () =>
      t('pages.documentLibrary', {
        returnObjects: true,
      }) as {
        badge: string;
        title: string;
        categories: Array<{
          title: string;
          count: string;
        }>;
      },
    [i18n.resolvedLanguage, t],
  );

  const categories = [
    {
      icon: FileText,
      title: '课程资料',
      count: '500+',
      gradient: 'from-blue-600 to-cyan-600',
    },
    {
      icon: Archive,
      title: '研究报告',
      count: '200+',
      gradient: 'from-purple-600 to-pink-600',
    },
    {
      icon: Folder,
      title: '政策文件',
      count: '150+',
      gradient: 'from-orange-600 to-red-600',
    },
    {
      icon: Download,
      title: '认证模板',
      count: '100+',
      gradient: 'from-green-600 to-emerald-600',
    },
  ];

  return (
    <section id="document-library" className="relative py-32 bg-white overflow-hidden">
      {/* Animated Background */}
      <motion.div
        className="absolute top-1/4 left-0 w-[500px] h-[500px] bg-gradient-to-br from-purple-200/30 to-pink-200/30 rounded-full blur-3xl"
        animate={{
          scale: [1, 1.3, 1],
          y: [0, -50, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
        }}
      />

      <div className="container mx-auto px-4 lg:px-8 relative">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            whileInView={{ scale: 1, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 200 }}
            className="inline-block mb-6"
          >
            <div className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-full border-2 border-blue-100 shadow-lg">
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Folder className="w-5 h-5 text-blue-600" />
              </motion.div>
              <span className="text-gray-800">{content.badge}</span>
            </div>
          </motion.div>
          <h2 className="text-6xl md:text-7xl text-gray-900 mb-8">
            <span className="text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text">
              {content.title}
            </span>
          </h2>
        </motion.div>

        {/* Categories Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
          {content.categories.map((category, index) => {
            const iconMap = [FileText, Archive, Folder, Download];
            const Icon = iconMap[index] || FileText;
            return (
            <motion.div
              key={category.title}
              initial={{ opacity: 0, y: 50, scale: 0.8 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.6, type: 'spring' }}
              whileHover={{ y: -15, scale: 1.05 }}
              className="group relative cursor-pointer"
            >
              {/* Glow */}
              <motion.div
                className={`absolute -inset-3 bg-gradient-to-r ${category.gradient} rounded-3xl opacity-20 group-hover:opacity-50 blur-2xl transition-all duration-700`}
                animate={{
                  scale: [1, 1.1, 1],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  delay: index * 0.3,
                }}
              />

              {/* Card */}
              <div className="relative bg-white rounded-3xl p-10 shadow-xl text-center border border-gray-100">
                <motion.div
                  whileHover={{ rotate: 360, scale: 1.3 }}
                  transition={{ duration: 0.6 }}
                  className={`inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br ${['from-blue-600 to-cyan-600', 'from-purple-600 to-pink-600', 'from-orange-600 to-red-600', 'from-green-600 to-emerald-600'][index]} rounded-full mb-6 shadow-2xl`}
                >
                  <Icon className="w-12 h-12 text-white" />
                </motion.div>
                <h3 className="text-2xl text-gray-900 mb-2">{category.title}</h3>
                <div className={`text-4xl bg-gradient-to-r ${['from-blue-600 to-cyan-600', 'from-purple-600 to-pink-600', 'from-orange-600 to-red-600', 'from-green-600 to-emerald-600'][index]} bg-clip-text text-transparent`}>
                  {category.count}
                </div>
              </div>
            </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
