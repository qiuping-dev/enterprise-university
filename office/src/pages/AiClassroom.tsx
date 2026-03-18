import { Layout } from './Layout';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Network, 
  Users, 
  Bot, 
  FileCheck, 
  BarChart2, 
  Clock,
  ArrowRight,
  Activity,
  Sparkles,
  TrendingUp
} from 'lucide-react';

export function AiClassroom() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const modulesData = t('pages.aiClassroom.modules', { returnObjects: true }) as Array<{title: string, subtitle: string, desc: string}>;
  
  const moduleConfigs = [
    { id: 'credits', icon: Clock, path: '/ai-classroom/credits', color: 'text-cyan-400', glow: 'shadow-cyan-500/20', border: 'group-hover:border-cyan-500/50', bg: 'group-hover:bg-cyan-500/10', gradientFrom: 'from-cyan-400', barColor: 'bg-cyan-400', actionBorder: 'group-hover:border-cyan-500/50', actionBg: 'group-hover:bg-cyan-500/20', actionText: 'group-hover:text-cyan-400' },
    { id: 'analysis', icon: BarChart2, path: '/ai-classroom/analysis', color: 'text-indigo-400', glow: 'shadow-indigo-500/20', border: 'group-hover:border-indigo-500/50', bg: 'group-hover:bg-indigo-500/10', gradientFrom: 'from-indigo-400', barColor: 'bg-indigo-400', actionBorder: 'group-hover:border-indigo-500/50', actionBg: 'group-hover:bg-indigo-500/20', actionText: 'group-hover:text-indigo-400' },
    { id: 'knowledge', icon: Network, path: '/ai-classroom/knowledge', color: 'text-violet-400', glow: 'shadow-violet-500/20', border: 'group-hover:border-violet-500/50', bg: 'group-hover:bg-violet-500/10', gradientFrom: 'from-violet-400', barColor: 'bg-violet-400', actionBorder: 'group-hover:border-violet-500/50', actionBg: 'group-hover:bg-violet-500/20', actionText: 'group-hover:text-violet-400' },
    { id: 'faculty', icon: Users, path: '/ai-classroom/faculty', color: 'text-emerald-400', glow: 'shadow-emerald-500/20', border: 'group-hover:border-emerald-500/50', bg: 'group-hover:bg-emerald-500/10', gradientFrom: 'from-emerald-400', barColor: 'bg-emerald-400', actionBorder: 'group-hover:border-emerald-500/50', actionBg: 'group-hover:bg-emerald-500/20', actionText: 'group-hover:text-emerald-400' },
    { id: 'assistant', icon: Bot, path: '/ai-classroom/assistant', color: 'text-amber-400', glow: 'shadow-amber-500/20', border: 'group-hover:border-amber-500/50', bg: 'group-hover:bg-amber-500/10', gradientFrom: 'from-amber-400', barColor: 'bg-amber-400', actionBorder: 'group-hover:border-amber-500/50', actionBg: 'group-hover:bg-amber-500/20', actionText: 'group-hover:text-amber-400' },
    { id: 'assessment', icon: FileCheck, path: '/ai-classroom/assessment', color: 'text-rose-400', glow: 'shadow-rose-500/20', border: 'group-hover:border-rose-500/50', bg: 'group-hover:bg-rose-500/10', gradientFrom: 'from-rose-400', barColor: 'bg-rose-400', actionBorder: 'group-hover:border-rose-500/50', actionBg: 'group-hover:bg-rose-500/20', actionText: 'group-hover:text-rose-400' }
  ];

  const modules = modulesData.map((module, index) => ({
    ...moduleConfigs[index],
    ...module
  }));

  return (
    <Layout className="bg-[#0A0A0F]!">
      <div className="min-h-screen bg-[#0A0A0F] text-white relative overflow-hidden selection:bg-cyan-500/30">
        {/* Background Effects */}
        <div className="fixed inset-0 z-0 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-soft-light"></div>
          <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-cyan-500/10 blur-[120px] animate-pulse" />
          <div className="absolute bottom-[10%] right-[10%] w-[40%] h-[40%] rounded-full bg-indigo-500/10 blur-[100px] animate-pulse delay-1000" />
          <div className="absolute top-[40%] left-[50%] -translate-x-1/2 w-full h-px bg-linear-to-r from-transparent via-white/10 to-transparent" />
        </div>

        {/* Hero Section */}
        <section className="relative z-10 pt-32 pb-20 px-6">
          <div className="container mx-auto max-w-[1400px]">
            <div className="flex flex-col lg:flex-row items-center lg:items-center justify-between gap-16 mb-20 border-b border-white/10 pb-12">
              <div className="max-w-3xl w-full">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-3 mb-6"
                >
                  <div className="h-px w-16 bg-cyan-500"></div>
                  <span className="text-cyan-400 font-mono text-base tracking-[0.2em] uppercase">{t('pages.aiClassroom.hero.eyebrow')}</span>
                </motion.div>
                
                <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-6xl md:text-8xl font-bold tracking-tight mb-8 leading-none"
                >
                  AI<span className="text-transparent bg-clip-text bg-linear-to-r from-cyan-400 to-indigo-400">{t('pages.aiClassroom.hero.title')}</span>
                </motion.h1>
                
                <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-2xl text-gray-400 font-light leading-relaxed max-w-2xl"
                >
                  {t('pages.aiClassroom.hero.subtitle')}
                  <br />
                  {t('pages.aiClassroom.hero.subtitle2')}
                </motion.p>
              </div>

              <motion.div 
                initial={{ opacity: 0, scale: 0.9, x: 20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="relative z-10 w-full lg:w-[720px] flex justify-center lg:block shrink-0"
              >
                <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl group w-full">
                  {/* Image */}
                  <img 
                    src="https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" 
                    alt="AI Learning" 
                    className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-all duration-700 group-hover:scale-105 aspect-video"
                  />
                  
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-linear-to-t from-[#0A0A0F] via-[#0A0A0F]/20 to-transparent" />

                  {/* Floating Tag 1: Status */}
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="absolute top-6 left-6 bg-black/40 backdrop-blur-md border border-cyan-500/30 text-cyan-400 px-4 py-2 rounded-full text-sm font-mono flex items-center gap-2 shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                  >
                    <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
                    {t('pages.aiClassroom.floatingTags.aiMonitoring')}
                  </motion.div>

                  {/* Floating Tag 2: Analysis */}
                  <motion.div 
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 }}
                    className="absolute top-24 right-6 bg-black/40 backdrop-blur-md border border-indigo-500/30 text-indigo-300 px-4 py-2 rounded-full text-sm font-mono flex items-center gap-2 shadow-[0_0_15px_rgba(99,102,241,0.3)]"
                  >
                    <Activity className="w-4 h-4" />
                    {t('pages.aiClassroom.floatingTags.focusAnalysis')}
                  </motion.div>

                  {/* Floating Tag 3: Suggestion (The main "Advice" tag) */}
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9 }}
                    className="absolute bottom-6 left-6 right-6 bg-black/60 backdrop-blur-xl border border-white/10 rounded-xl p-5 transform transition-transform group-hover:-translate-y-1"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg bg-linear-to-br from-cyan-500/20 to-indigo-500/20 border border-white/10 flex items-center justify-center shrink-0">
                        <Sparkles className="w-5 h-5 text-cyan-400" />
                      </div>
                      <div>
                        <p className="text-xs text-cyan-400/80 uppercase tracking-wider font-mono mb-1.5">{t('pages.aiClassroom.floatingTags.suggestionLabel')}</p>
                        <p className="text-base text-white/90 leading-snug">
                          {t('pages.aiClassroom.floatingTags.suggestionText')} <span className="text-cyan-400 font-medium">{t('pages.aiClassroom.floatingTags.suggestionHighlight')}</span> {t('pages.aiClassroom.floatingTags.suggestionEnd')}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </div>

            {/* Modules List - Sci-Fi Interface Style */}
            <div className="flex flex-col gap-4">
              {modules.map((module, index) => (
                <motion.div
                  key={module.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  onClick={() => navigate(module.path)}
                  className={`group relative flex flex-col md:flex-row items-center p-6 md:p-8 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 backdrop-blur-sm cursor-pointer transition-all duration-300 overflow-hidden ${module.border}`}
                >
                  {/* Hover Glow Effect */}
                  <div className={`absolute inset-0 bg-linear-to-r ${module.gradientFrom}/0 to-transparent opacity-0 group-hover:opacity-5 transition-opacity duration-500`} />
                  <div className={`absolute left-0 top-0 h-full w-1 ${module.barColor} scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-center`} />

                  {/* Icon & ID */}
                  <div className="flex items-center gap-6 w-full md:w-1/3 mb-4 md:mb-0">
                    <div className="relative">
                      <div className={`w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform duration-500 border border-white/10 ${module.border}`}>
                        <module.icon className={`w-8 h-8 ${module.color} transition-colors`} />
                      </div>
                      {/* Decor corner */}
                      <div className="absolute -top-1 -right-1 w-3 h-3 border-t border-r border-white/20 group-hover:border-cyan-500/50 transition-colors" />
                      <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b border-l border-white/20 group-hover:border-cyan-500/50 transition-colors" />
                    </div>
                    
                    <div>
                      <h3 className="text-2xl font-bold text-white mb-1 tracking-wide group-hover:translate-x-2 transition-transform duration-300">{module.title}</h3>
                      <p className={`text-xs font-mono ${module.color} tracking-[0.15em]`}>0{index + 1} // {module.subtitle}</p>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="w-full md:w-1/2 md:px-8 border-l border-white/5 md:border-white/10">
                    <p className="text-gray-400 text-sm leading-relaxed group-hover:text-gray-300 transition-colors">
                      {module.desc}
                    </p>
                  </div>

                  {/* Action */}
                  <div className="w-full md:w-1/6 flex justify-end md:justify-center mt-4 md:mt-0">
                    <div className={`w-10 h-10 rounded-full border border-white/10 flex items-center justify-center ${module.actionBorder} ${module.actionBg} transition-all duration-300`}>
                      <ArrowRight className={`w-4 h-4 text-gray-500 ${module.actionText} -rotate-45 group-hover:rotate-0 transition-all duration-300`} />
                    </div>
                  </div>
                  
                  {/* Background Grid Pattern on Hover */}
                  <div className="absolute inset-0 z-[-1] opacity-0 group-hover:opacity-10 transition-opacity duration-500 pointer-events-none" 
                       style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)', backgroundSize: '24px 24px' }}>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
