import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Briefcase, Code, Users, TrendingUp, Award, Sparkles } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

export function Courses() {
  const { t, i18n } = useTranslation();
  const content = useMemo(
    () =>
      t('pages.courses', {
        returnObjects: true,
      }) as {
        badge: string;
        title: string;
        subtitle: string;
        categories: Array<{
          title: string;
          courses: string;
          explore: string;
        }>;
        features: Array<{
          icon: string;
          title: string;
          desc: string;
        }>;
        cta: string;
      },
    [i18n.resolvedLanguage, t],
  );

  const categoryConfig = [
    {
      icon: Briefcase,
      gradient: 'from-blue-600 to-cyan-600',
      image: 'https://images.unsplash.com/photo-1650978810653-112cb6018092?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMHN0cmF0ZWd5fGVufDF8fHx8MTc2MjkyMzg0M3ww&ixlib=rb-4.1.0&q=80&w=1080',
    },
    {
      icon: Code,
      gradient: 'from-purple-600 to-pink-600',
      image: 'https://images.unsplash.com/photo-1573757056004-065ad36e2cf4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaWdpdGFsJTIwdGVjaG5vbG9neSUyMGlubm92YXRpb258ZW58MXx8fHwxNzYyOTkwOTI0fDA&ixlib=rb-4.1.0&q=80&w=1080',
    },
    {
      icon: Users,
      gradient: 'from-orange-600 to-red-600',
      image: 'https://images.unsplash.com/photo-1600880292089-90a7e086ee0c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsZWFkZXJzaGlwJTIwdGVhbXxlbnwxfHx8fDE3NjI5NjQ3OTR8MA&ixlib=rb-4.1.0&q=80&w=1080',
    },
    {
      icon: TrendingUp,
      gradient: 'from-green-600 to-emerald-600',
      image: 'https://images.unsplash.com/photo-1738996747326-65b5d7d7fe9b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaW5hbmNlJTIwYW5hbHl0aWNzfGVufDF8fHx8MTc2MzAwMTQ3OHww&ixlib=rb-4.1.0&q=80&w=1080',
    },
  ];

  const categories = content.categories.map((cat, index) => ({
    ...cat,
    ...categoryConfig[index],
  }));

  return (
    <section id="courses" className="relative py-32 bg-gradient-to-b from-gray-50 to-white overflow-hidden">
      {/* Animated Background */}
      <motion.div
        className="absolute top-0 left-1/2 w-[600px] h-[600px] bg-gradient-to-br from-blue-200/30 to-purple-200/30 rounded-full blur-3xl"
        animate={{
          x: [-300, -200, -300],
          y: [0, 100, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 25,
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
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              >
                <Sparkles className="w-5 h-5 text-purple-600" />
              </motion.div>
              <span className="text-gray-800">{content.badge}</span>
            </div>
          </motion.div>
          <h2 className="text-6xl md:text-7xl text-gray-900 mb-8">
            <span className="text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text">
              {content.title}
            </span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            {content.subtitle}
          </p>
        </motion.div>

        {/* Course Categories Grid */}
        <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto mb-20">
          {categories.map((category, index) => (
            <motion.div
              key={category.title}
              initial={{ opacity: 0, y: 80, rotateX: -20 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15, duration: 0.8, type: 'spring' }}
              whileHover={{ y: -15, scale: 1.02 }}
              className="group relative"
            >
              {/* Glow Effect */}
              <motion.div
                className={`absolute -inset-3 bg-gradient-to-r ${category.gradient} rounded-3xl opacity-0 group-hover:opacity-40 blur-2xl transition-all duration-700`}
                animate={{
                  scale: [1, 1.1, 1],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  delay: index * 0.5,
                }}
              />

              {/* Card */}
              <div className="relative h-80 bg-white rounded-3xl overflow-hidden shadow-2xl border border-gray-100">
                {/* Image */}
                <div className="relative h-full">
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    transition={{ duration: 0.6 }}
                    className="w-full h-full"
                  >
                    <ImageWithFallback
                      src={category.image}
                      alt={category.title}
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                  
                  {/* Gradient Overlay */}
                  <div className={`absolute inset-0 bg-gradient-to-t ${category.gradient} opacity-70 group-hover:opacity-60 transition-opacity duration-500`} />
                  
                  {/* Content */}
                  <div className="absolute inset-0 flex flex-col justify-end p-8">
                    <motion.div
                      whileHover={{ rotate: 360, scale: 1.2 }}
                      transition={{ duration: 0.6 }}
                      className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-4 shadow-xl border border-white/30"
                    >
                      <category.icon className="w-8 h-8 text-white" />
                    </motion.div>
                    <h3 className="text-3xl text-white mb-2">
                      {category.title}
                    </h3>
                    <div className="flex items-center gap-3">
                      <span className="text-white/90 text-lg">{category.courses}</span>
                      <motion.div
                        className="flex items-center gap-2 text-white/90 text-sm"
                        whileHover={{ x: 5 }}
                      >
                        <span>{category.explore}</span>
                        <Award className="w-4 h-4" />
                      </motion.div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto mb-16"
        >
          {content.features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -10, scale: 1.05 }}
              className="text-center p-8 bg-white rounded-2xl shadow-lg border border-gray-100"
            >
              <motion.div
                className="text-5xl mb-4"
                whileHover={{ scale: 1.3, rotate: 10 }}
              >
                {feature.icon}
              </motion.div>
              <h4 className="text-xl text-gray-900 mb-2">{feature.title}</h4>
              <p className="text-gray-600">{feature.desc}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-12 py-5 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white text-lg rounded-2xl shadow-2xl relative overflow-hidden group"
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600"
              initial={{ x: '100%' }}
              whileHover={{ x: '0%' }}
              transition={{ duration: 0.5 }}
            />
            <span className="relative z-10">{content.cta}</span>
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
