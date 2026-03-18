import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Globe,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Loader2,
} from 'lucide-react';
import { Button } from './ui/button';
import { useTranslation } from 'react-i18next';
import bgVideo from '../assets/images/bg.mp4';


const highlightIcons = [Users, ShieldCheck, Globe];

export function Hero() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // 预加载视频 - 使用更积极的策略
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // 设置预加载策略为 auto，确保立即开始加载
    video.preload = 'auto';
    
    // 设置更高的优先级（通过设置属性）
    if ('fetchPriority' in video) {
      (video as any).fetchPriority = 'high';
    }
    
    // 监听视频加载事件
    const handleLoadedData = () => {
      setVideoLoaded(true);
    };

    const handleCanPlay = () => {
      setVideoLoaded(true);
      // 确保视频播放
      video.play().catch(() => {
        // 如果自动播放失败，静默处理
      });
    };

    const handleLoadedMetadata = () => {
      // 元数据加载完成，可以开始显示
      setVideoLoaded(true);
    };

    const handleError = () => {
      setVideoError(true);
      setVideoLoaded(false);
    };

    // 使用多个事件确保及时响应
    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('error', handleError);

    // 主动触发加载
    video.load();

    // 如果视频已经可以播放，立即设置加载状态
    if (video.readyState >= 2) {
      setVideoLoaded(true);
    }

    return () => {
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('error', handleError);
    };
  }, []);

  const highlights = (t('home.hero.highlights', { returnObjects: true }) as Array<{
    title: string;
    description: string;
  }>).map((item, index) => ({
    ...item,
    icon: highlightIcons[index] ?? Users,
  }));

  return (
    <section
      id="home"
      className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-black"
    >
      {/* Background Video */}
      <div className="absolute inset-0">
        {/* 加载占位符 */}
        {!videoLoaded && !videoError && (
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center z-0">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-12 h-12 text-white/50 animate-spin" />
              <div className="w-64 h-1 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 w-full" />
              </div>
            </div>
          </div>
        )}
        
        {/* 错误占位符 */}
        {videoError && (
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-black z-0" />
        )}

        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            videoLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          src={bgVideo}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          onLoadedData={() => setVideoLoaded(true)}
          onCanPlay={() => setVideoLoaded(true)}
          onLoadedMetadata={() => setVideoLoaded(true)}
          onError={() => setVideoError(true)}
        />
        {/* Subtle overlay to improve text readability */}
        <div className="absolute inset-0 bg-linear-to-b from-black/15 via-transparent to-black/25" />
      </div>
      {/* Content */}
      <div className="container mx-auto px-4 lg:px-8 relative z-10 flex flex-col items-center justify-center text-center gap-12 py-24 lg:py-32">
        <div className="w-full flex flex-col items-center gap-12">
          <div className="w-full max-w-5xl space-y-10 text-center mx-auto">
            {/* Badge with Animation */}
         
      <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-white mb-6 md:mb-8 leading-tight">
            {t('home.hero.title')}
          </h1>

            {/* Main Heading with Text Animation */}
            {/* <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="text-5xl md:text-6xl lg:text-8xl xl:text-10xl 2xl:text-16xl leading-tight font-bold whitespace-nowrap"
            >
              <motion.span
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="inline-block text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] [text-shadow:0_2px_12px_rgba(0,0,0,0.5)]"
              >
                连接全球智慧赋能未来领袖
              </motion.span>
              
            </motion.h1> */}

            <p className="text-base md:text-lg lg:text-xl text-white/85 max-w-3xl mx-auto lg:mx-0 mb-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)] [text-shadow:0_1px_3px_rgba(0,0,0,0.3)] leading-relaxed">
              {t('home.hero.subtitle')}
            </p>

            {/* Enhanced Stats Bar */}
            {/* <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.8 }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-5 lg:gap-6 max-w-4xl mx-auto lg:mx-0"
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.85, rotateY: -35 }}
                  animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                  transition={{
                    delay: 1.1 + index * 0.15,
                    duration: 0.8,
                    type: 'spring',
                    stiffness: 110,
                  }}
                  whileHover={{
                    scale: 1.08,
                    y: -8,
                    transition: { duration: 0.3 },
                  }}
                  className="relative group"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-white/25 to-white/5 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-300" />
                  <div className="relative bg-white/10 backdrop-blur-2xl rounded-3xl p-7 border border-white/20 overflow-hidden">
                    <motion.div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      animate={{
                        background: [
                          'linear-gradient(45deg, transparent, rgba(255,255,255,0.12), transparent)',
                          'linear-gradient(225deg, transparent, rgba(255,255,255,0.12), transparent)',
                        ],
                      }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                    <motion.div
                      className="text-4xl md:text-5xl mb-2 text-white"
                      whileHover={{ scale: 1.05 }}
                    >
                      {stat.value}
                    </motion.div>
                    <div className="text-white/70 text-sm">{stat.label}</div>
                  </div>
                </motion.div>
              ))}
            </motion.div> */}

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
              <Button
                size="lg"
                className="bg-white text-gray-800 rounded-lg px-8 py-6 text-base font-medium hover:bg-gray-50 transition-colors"
                onClick={() => navigate('/enterprises')}
              >
                <span className="flex items-center gap-2">
                  {t('home.hero.ctaEnterprise')}
                  <ArrowRight className="w-5 h-5" />
                </span>
              </Button>
              <Button
                size="lg"
                className="bg-white/10 text-white rounded-lg px-8 py-6 text-base font-medium hover:bg-white/20 transition-colors"
                onClick={() => {
                  if (location.pathname !== '/') {
                    navigate('/#ca');
                    // 等待页面加载后滚动
                    setTimeout(() => {
                      const element = document.getElementById('ca');
                      if (element) {
                        const yOffset = -96;
                        const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
                        window.scrollTo({ top: y, behavior: 'smooth' });
                      }
                    }, 100);
                  } else {
                    const element = document.getElementById('ca');
                    if (element) {
                      const yOffset = -96;
                      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
                      window.scrollTo({ top: y, behavior: 'smooth' });
                    }
                  }
                }}
              >
                <span className="flex items-center gap-2">
                  {t('home.hero.ctaJoin')}
                  <ArrowRight className="w-5 h-5" />
                </span>
              </Button>
            </div>
          </div>

          {/* Feature Highlight Card */}
          <div className="hidden md:block w-full max-w-3xl mx-auto relative">
            <div className="absolute -top-24 -left-16 h-64 w-64 bg-blue-500/20 blur-3xl" />
            <div className="absolute -bottom-20 -right-16 h-52 w-52 bg-pink-500/30 blur-3xl" />
            <div className="relative bg-white/10 border border-white/20 rounded-[36px] overflow-hidden backdrop-blur-3xl shadow-[0_40px_120px_-35px_rgba(59,130,246,0.45)]">
              <div className="absolute inset-0 bg-linear-to-br from-white/10 via-white/5 to-transparent" />
              <div className="relative z-10 p-10 space-y-8">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.4em] text-white/70 i18n-tight">
                    {t('home.hero.cardEyebrow')}
                  </span>
                  <h3 className="mt-4 text-3xl font-semibold text-white/95 i18n-title">
                    {t('home.hero.cardTitle')}
                  </h3>
                  <p className="mt-4 text-white/80 text-sm leading-relaxed i18n-text">
                    {t('home.hero.cardDesc')}
                  </p>
                </div>
                <ul className="space-y-6">
                  {highlights.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li
                        key={item.title}
                        className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-xl"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-blue-400/40 via-purple-400/30 to-pink-400/40 text-white">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-white/95 font-medium">{item.title}</p>
                          <p className="text-white/80 text-sm leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <div className="flex items-center gap-4 pt-6 border-t border-white/20">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white font-semibold">
                    AI
                  </div>
                  <div>
                    <p className="text-white/95 font-medium i18n-title">{t('home.hero.assistantTitle')}</p>
                    <p className="text-white/80 text-sm i18n-text">
                      {t('home.hero.assistantDesc')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </section>
  );
}