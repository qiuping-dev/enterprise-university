import { useMemo, useEffect, useRef, useState, type ReactNode } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MantineProvider,
  Container,
  Title,
  Text,
  Button,
  Card,
  Grid,
  Stack,
  Group,
  Badge,
  Box,
  Image,
  Paper,
  ThemeIcon,
  Anchor,
} from '@mantine/core';
import {
  Certificate,
  Play,
  MapPin,
  Target,
  Users,
  Calendar,
  CaretDown,
  CaretUp,
} from '@phosphor-icons/react';
import { GraduationCap as GraduationCapLucide, TrendingUp, MonitorPlay, Award, Star, Briefcase as BriefcaseLucide, Users as UsersLucide, Building2, Globe, Crown, Heart, Coffee } from 'lucide-react';
import { Layout } from './Layout';
import { getCorporateUniversityById } from '../data/corporateUniversities';
import { ImageWithFallback } from './figma/ImageWithFallback';
import TrainingDataOverview from '../components/TrainingDataOverview';
import WhyChooseUs from '../components/WhyChooseUs';
import { useTranslation } from 'react-i18next';
import gImg from '../assets/images/g.png';
import '@mantine/core/styles.css';

type JoinCardKey = 'trial' | 'certification' | 'charity';

type CorporateUniversityDetailContent = {
  notFound: {
    title: string;
    description: string;
    backLabel: string;
  };
  hero: {
    joinButton: string;
    coursesButton: string;
  };
  services: {
    badge: string;
    title: string;
    imageAlt: string;
    features: string[];
    floatingCards: Array<{
      value: string;
      label: string;
    }>;
  };
  courses: {
    title: string;
    playbookTitle: string;
    playbookTags: string[][];
  };
  core: {
    badge: string;
    title: string;
    subtitle: string;
    levels: Array<{
      level: string;
      title: string;
      subtitle: string;
    }>;
  };
  training: {
    eyebrow: string;
    title: string;
    subtitle: string;
    description: string;
    features: Array<{
      title: string;
      description: string;
      imageAlt: string;
    }>;
    stats: Array<{
      number: string;
      label: string;
      sublabel: string;
    }>;
  };
  publicWelfare: {
    title: string;
    year: string;
    poster: {
      eraTitle: string;
      eraSubtitle: string;
      description: string;
      coreDataLabel: string;
      coreData: Array<{
        value: string;
        label: string;
      }>;
      coreValuesLabel: string;
      coreValues: string[];
      featuredPlansLabel: string;
      imageAlt: string;
    };
    lower: {
      left: {
        eyebrow: string;
        title: string;
        paragraphs: string[];
        imageAlts: string[];
      };
      right: {
        eyebrow: string;
        dandelion: {
          title: string;
          description: string;
          imageAlt: string;
        };
        youthTraining: {
          title: string;
          description: string;
          imageAlts: string[];
        };
        stats: Array<{
          value: string;
          label: string;
        }>;
      };
    };
  };
  join: {
    subtitle: string;
    cards: Array<{
      key: JoinCardKey;
      title: string;
      description: string;
      buttonText: string;
    }>;
  };
};

export function CorporateUniversityDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  
  // 所有 hooks 必须在条件返回之前调用
  const [showBackToTop, setShowBackToTop] = useState(false);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const content = useMemo(
    () =>
      t('pages.corporateUniversityDetail', {
        returnObjects: true,
      }) as CorporateUniversityDetailContent,
    [i18n.resolvedLanguage, t],
  );

  const detail = useMemo(() => {
    if (!id) {
      return undefined;
    }
    return getCorporateUniversityById(id);
  }, [id, i18n.language]);
  
  const setSectionRef = (sectionId: string) => (el: HTMLDivElement | null) => {
    sectionRefs.current[sectionId] = el;
  };

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 100);
      
      // 更新活动区域
      const sections = ['why', 'courses', 'core', 'training', 'public-welfare', 'achievements', 'join'];
      const scrollPosition = window.scrollY + 200;
      
      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        const element = sectionRefs.current[section];
        if (element && element.offsetTop <= scrollPosition) {
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = sectionRefs.current[sectionId];
    if (element) {
      window.scrollTo({
        top: element.offsetTop - 80,
        behavior: 'smooth',
      });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!detail) {
    return (
      <Layout>
        <Container size="lg" py={80}>
          <Stack align="center" gap="xl">
            <Title order={1}>{content.notFound.title}</Title>
            <Text c="dimmed" size="lg">
              {content.notFound.description}
            </Text>
            <Button onClick={() => navigate('/#corporate-universities')}>
              {content.notFound.backLabel}
            </Button>
          </Stack>
        </Container>
      </Layout>
    );
  }
  const playbooks = detail.playbooks || [];
  const displayUniversityName = detail.title.split('—')[0];

  const serviceFeatureIcons = [
    GraduationCapLucide,
    TrendingUp,
    MonitorPlay,
    Award,
  ] as const;

  const coreLevelVisuals = [
    {
      icon: Star,
      color: '#3b82f6',
      image: 'https://images.unsplash.com/photo-1670404161009-29548c027d06?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYXJpc3RhJTIwY29mZmVlfGVufDF8fHx8MTc2NDYxNTM0OXww&ixlib=rb-4.1.0&q=80&w=1080',
    },
    {
      icon: Award,
      color: '#6366f1',
      image: 'https://images.unsplash.com/photo-1758519290815-20bc15797690?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYWZlJTIwbWFuYWdlcnxlbnwxfHx8fDE3NjQ2NTQ3ODh8MA&ixlib=rb-4.1.0&q=80&w=1080',
    },
    {
      icon: BriefcaseLucide,
      color: '#8b5cf6',
      image: 'https://images.unsplash.com/photo-1664382953403-fc1ac77073a0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdG9yZSUyMG1hbmFnZXJ8ZW58MXx8fHwxNzY0NjU0Nzg5fDA&ixlib=rb-4.1.0&q=80&w=1080',
    },
    {
      icon: TrendingUp,
      color: '#ec4899',
      image: 'https://images.unsplash.com/photo-1709715357520-5e1047a2b691?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMG1lZXRpbmd8ZW58MXx8fHwxNzY0NjIxNzcwfDA&ixlib=rb-4.1.0&q=80&w=1080',
    },
    {
      icon: UsersLucide,
      color: '#f97316',
      image: 'https://images.unsplash.com/photo-1622676614630-a9109126264a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZWFtJTIwbGVhZGVyc2hpcHxlbnwxfHx8fDE3NjQ1OTk4MjJ8MA&ixlib=rb-4.1.0&q=80&w=1080',
    },
    {
      icon: Building2,
      color: '#14b8a6',
      image: 'https://images.unsplash.com/photo-1529119368496-2dfda6ec2804?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb3Jwb3JhdGUlMjBzdHJhdGVneXxlbnwxfHx8fDE3NjQ2NDUwNDd8MA&ixlib=rb-4.1.0&q=80&w=1080',
    },
    {
      icon: Globe,
      color: '#10b981',
      image: 'https://images.unsplash.com/photo-1589458223095-03eee50f0054?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxleGVjdXRpdmUlMjBidXNpbmVzc3xlbnwxfHx8fDE3NjQ2NTQ3OTB8MA&ixlib=rb-4.1.0&q=80&w=1080',
    },
    {
      icon: Crown,
      color: '#8b5cf6',
      image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnbG9iYWwlMjBidXNpbmVzc3xlbnwxfHx8fDE3NjQ2NTQ3OTB8MA&ixlib=rb-4.1.0&q=80&w=1080',
    },
  ] as const;

  const coreLevels = content.core.levels.map((level, index) => ({
    ...level,
    icon: coreLevelVisuals[index]?.icon ?? Star,
    color: coreLevelVisuals[index]?.color ?? '#3b82f6',
    image: coreLevelVisuals[index]?.image ?? coreLevelVisuals[0].image,
  }));

  const trainingFeatureIcons = [MapPin, Target, Users, Calendar] as const;
  const trainingFeatureImages = [
    'https://images.unsplash.com/photo-1541167760496-1628856ab772?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2ZmZWUlMjBsYXR0ZSUyMGFydHxlbnwxfHx8fDE3NjQ1NzE1NTV8MA&ixlib=rb-4.1.0&q=80&w=1080',
    'https://images.unsplash.com/photo-1534431313351-41e3ab888f15?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2ZmZWUlMjBzaG9wJTIwd29ya3NwYWNlfGVufDF8fHx8MTc2NDU3OTQ1NXww&ixlib=rb-4.1.0&q=80&w=1080',
    'https://images.unsplash.com/photo-1597816898404-dd680dcd5a24?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYXJpc3RhJTIwdHJhaW5pbmd8ZW58MXx8fHwxNzY0NjUzMjY1fDA&ixlib=rb-4.1.0&q=80&w=1080',
    'https://images.unsplash.com/photo-1537084278693-d597e79f2939?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2ZmZWUlMjBlcXVpcG1lbnR8ZW58MXx8fHwxNzY0NjUzMjY1fDA&ixlib=rb-4.1.0&q=80&w=1080',
  ] as const;

  const joinCardMeta: Record<
    JoinCardKey,
    {
      icon: ReactNode;
      variant: 'light' | 'filled';
      highlight?: boolean;
    }
  > = {
    trial: {
      icon: <Play size={32} weight="fill" />,
      variant: 'light',
    },
    certification: {
      icon: <Certificate size={32} weight="fill" />,
      variant: 'filled',
      highlight: true,
    },
    charity: {
      icon: <Heart size={32} fill="white" strokeWidth={0} />,
      variant: 'light',
    },
  };

  return (
    <Layout>
      <MantineProvider>
        {/* 英雄区域 */}
        <Box
        style={{
          position: 'relative',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        <Image
          src={detail.heroImage || detail.image}
          alt={detail.title}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: detail.imageFit === 'contain' ? 'fill' : 'cover',
            zIndex: 0,
          }}
        />
        <Container size="lg" style={{ position: 'relative', zIndex: 10 }} py={120}>
          <Stack align="center" gap="xl" style={{ textAlign: 'center' }}>
            <Title
              order={1}
              size="clamp(2.5rem, 5vw, 4rem)"
              c="white"
              fw={700}
              style={{ 
                textShadow: '0 4px 12px rgba(0,0,0,0.5), 0 2px 4px rgba(0,0,0,0.3)',
                filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.4))'
              }}
            >
              {detail.title}
            </Title>
            <Text 
              size="clamp(1.2rem, 2vw, 1.5rem)" 
              c="white" 
              style={{ 
                opacity: 0.95,
                textShadow: '0 2px 8px rgba(0,0,0,0.5), 0 1px 3px rgba(0,0,0,0.3)',
                filter: 'drop-shadow(0 1px 4px rgba(0,0,0,0.4))'
              }} 
              maw={800}
            >
              {detail.heroCaption}
            </Text>
            <Group gap="md" mt="xl">
              <Button
                size="lg"
                radius="xl"
                onClick={() => scrollToSection('join')}
                style={{ backgroundColor: '#FF9F43' }}
              >
                {content.hero.joinButton}
              </Button>
              <Button
                size="lg"
                radius="xl"
                variant="light"
                color="white"
                onClick={() => scrollToSection('courses')}
              >
                {content.hero.coursesButton}
              </Button>
            </Group>
            <Anchor
              href="#why"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('why');
              }}
              style={{
                position: 'absolute',
                bottom: 40,
                color: 'rgba(255,255,255,0.8)',
                animation: 'bounce 2s infinite',
              }}
            >
              <CaretDown size={32} weight="bold" />
            </Anchor>
          </Stack>
        </Container>
      </Box>

      {/* 为什么加入 */}
      <Box
        id="why"
        ref={setSectionRef('why')}
        style={{ backgroundColor: 'white' }}
      >
        <WhyChooseUs universityName={detail.title} />
      </Box>

      <Box py={80} style={{ backgroundColor: 'white' }}>
        <Container size="lg">
          <div className="w-full max-w-7xl mx-auto mt-12">
            {/* 主卡片容器 */}
            <div className="bg-white/60 backdrop-blur-2xl rounded-3xl shadow-xl shadow-gray-200/30 overflow-hidden border border-white/60">
              <div className="grid lg:grid-cols-2 gap-0">
                {/* 左侧内容区 */}
                <div className="p-12 lg:p-20 flex flex-col justify-center">
                  {/* 标题 */}
                  <div className="mb-12">
                    <div className="inline-block px-3 py-1 bg-blue-500/5 rounded-full mb-6">
                      <span className="text-blue-600/80" style={{ fontSize: '12px', fontWeight: '500', letterSpacing: '1px' }}>
                        {content.services.badge}
                      </span>
                    </div>
                    <h1 className="text-gray-800 mb-6" style={{ fontSize: '38px', fontWeight: '600', letterSpacing: '-0.5px' }}>
                      {content.services.title}
                    </h1>
                    <p className="text-gray-500/90 leading-relaxed max-w-lg" style={{ fontSize: '15px', lineHeight: '2' }}>
                      {detail.overview}
                    </p>
                  </div>

                  {/* 特色功能列表 */}
                  <div className="space-y-4">
                    {content.services.features.map((feature, index) => {
                      const Icon = serviceFeatureIcons[index] ?? GraduationCapLucide;

                      return (
                      <div 
                        key={index}
                        className="group flex items-center gap-4 p-5 rounded-2xl hover:bg-white/40 transition-all duration-500 ease-out"
                      >
                        {/* 图标 */}
                        <div className="shrink-0 w-11 h-11 bg-blue-500/8 rounded-xl flex items-center justify-center group-hover:bg-blue-500/12 transition-all duration-500">
                          <Icon className="w-5 h-5 text-blue-600/70" strokeWidth={1.5} />
                        </div>
                        
                        {/* 文字 */}
                        <div className="flex-1">
                          <p className="text-gray-700/90 leading-relaxed" style={{ fontSize: '15px', fontWeight: '400' }}>
                            {feature}
                          </p>
                        </div>

                        {/* 右侧指示器 */}
                        <div className="shrink-0 w-5 h-5 rounded-full bg-blue-500/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500">
                          <svg className="w-3 h-3 text-blue-600/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                      );
                    })}
                  </div>
                </div>

                {/* 右侧图片区 */}
                <div className="relative lg:min-h-[650px] bg-linear-to-br from-blue-50/50 via-white/30 to-gray-50/50">
                  {/* 背景装饰 */}
                  <div className="absolute top-1/3 right-1/3 w-96 h-96 bg-blue-300/10 rounded-full blur-3xl"></div>
                  <div className="absolute bottom-1/3 left-1/3 w-64 h-64 bg-blue-200/10 rounded-full blur-3xl"></div>
                  
                  {/* 图片容器 */}
                  <div className="relative h-full flex items-center justify-center p-12 lg:p-16">
                    <div className="relative w-full max-w-md">
                      {/* 装饰边框 */}
                      <div className="absolute -inset-6 bg-blue-400/5 rounded-3xl blur-xl"></div>
                      
                      {/* 主图片 */}
                      <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-gray-300/20 border border-white/50">
                        <ImageWithFallback
                          src={detail.heroImage || detail.image}
                          alt={content.services.imageAlt}
                          className={`w-full h-full ${detail.imageFit === 'contain' ? 'object-contain' : 'object-cover'}`}
                          style={detail.imageFit === 'contain' ? {} : { aspectRatio: '4/5' }}
                        />
                        
                        {/* 图片上的渐变遮罩 */}
                        <div className="absolute inset-0 bg-linear-to-t from-blue-900/5 via-transparent to-transparent"></div>
                      </div>

                      {/* 浮动装饰卡片1 */}
                      <div className="absolute -bottom-4 -left-4 bg-white/70 backdrop-blur-xl rounded-2xl p-4 shadow-lg shadow-gray-200/20 border border-white/60">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-blue-500/10 rounded-xl flex items-center justify-center">
                            <svg className="w-4 h-4 text-blue-600/70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-gray-800" style={{ fontSize: '13px', fontWeight: '500' }}>
                              {content.services.floatingCards[0]?.value}
                            </p>
                            <p className="text-gray-500/70" style={{ fontSize: '11px' }}>
                              {content.services.floatingCards[0]?.label}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* 浮动装饰卡片2 */}
                      <div className="absolute -top-4 -right-4 bg-white/70 backdrop-blur-xl rounded-2xl p-4 shadow-lg shadow-gray-200/20 border border-white/60">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-blue-500/10 rounded-xl flex items-center justify-center">
                            <svg className="w-4 h-4 text-blue-600/70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-gray-800" style={{ fontSize: '13px', fontWeight: '500' }}>
                              {content.services.floatingCards[1]?.value}
                            </p>
                            <p className="text-gray-500/70" style={{ fontSize: '11px' }}>
                              {content.services.floatingCards[1]?.label}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </Box>

      {/* 课程体系详情 */}
      <Box
        id="courses"
        ref={setSectionRef('courses')}
        py={80}
        style={{ backgroundColor: 'white' }}
      >
        <Container size="lg">
          <Title order={2} size="clamp(1.8rem, 3vw, 2.5rem)" fw={700} ta="center" mb={64} c="#0F4C81">
            {content.courses.title}
          </Title>

          <Stack gap="xl" mb={64}>
            <Title order={3} size="2xl" fw={700} ta="center" c="#0F4C81" mb="xl">
              {content.courses.playbookTitle}
            </Title>

            {/* 时间线容器 */}
            <Box pos="relative" style={{ minHeight: '400px' }}>
              {/* 中间的垂直线 - 桌面端 */}
              <Box
                pos="absolute"
                left="50%"
                top={0}
                bottom={0}
                w={2}
                style={{
                  backgroundColor: '#D1D5DB',
                  transform: 'translateX(-50%)',
                }}
                visibleFrom="md"
              />

              {/* 左侧的垂直线 - 移动端 */}
              <Box
                pos="absolute"
                left={16}
                top={0}
                bottom={0}
                w={2}
                style={{
                  backgroundColor: 'rgba(15, 76, 129, 0.2)',
                }}
                hiddenFrom="md"
              />

              {playbooks.map((playbook, index) => {
                const tags = content.courses.playbookTags[index] ?? [];
                const isLeft = index % 2 === 0; // 偶数索引在左侧，奇数索引在右侧

                return (
                  <Box key={index} pos="relative" mb={index < playbooks.length - 1 ? 96 : 0}>
                    {/* 桌面端布局 */}
                    <Group
                      align="flex-start"
                      wrap="nowrap"
                      style={{
                        flexDirection: isLeft ? 'row' : 'row-reverse',
                      }}
                      visibleFrom="md"
                    >
                      {/* 左侧/右侧内容 */}
                      <Box
                        w="50%"
                        style={{
                          paddingRight: isLeft ? 64 : 0,
                          paddingLeft: isLeft ? 0 : 64,
                          textAlign: isLeft ? 'right' : 'left',
                        }}
                      >
                        <Title
                          order={4}
                          size="xl"
                          fw={600}
                          c="#0F4C81"
                          mb="sm"
                          style={{ fontSize: '22px' }}
                        >
                          {playbook.title}
                        </Title>
                        <Text
                          c="dimmed"
                          mb="md"
                          style={{ fontSize: '14px', lineHeight: '1.8' }}
                        >
                          {playbook.description}
                        </Text>
                        <Group
                          gap="sm"
                          justify={isLeft ? 'flex-end' : 'flex-start'}
                          wrap="wrap"
                        >
                          {tags.map((tag, tagIndex) => (
                            <Badge
                              key={tagIndex}
                              size="md"
                              radius="xl"
                              style={{
                                backgroundColor: '#EFF6FF',
                                color: '#1E40AF',
                                fontSize: '13px',
                                padding: '6px 16px',
                              }}
                            >
                              {tag}
                            </Badge>
                          ))}
                        </Group>
                      </Box>

                      {/* 中间圆圈编号 */}
                      <Box
                        pos="absolute"
                        left="50%"
                        style={{
                          transform: 'translateX(-50%)',
                          zIndex: 10,
                        }}
                      >
                        <Badge
                          size="xl"
                          radius="xl"
                          color="#0F4C81"
                          style={{
                            width: 48,
                            height: 48,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '20px',
                            fontWeight: 600,
                          }}
                        >
                          {index + 1}
                        </Badge>
                      </Box>

                      {/* 右侧/左侧空白 */}
                      <Box w="50%" />
                    </Group>

                    {/* 移动端布局 */}
                    <Group
                      align="flex-start"
                      gap="md"
                      wrap="nowrap"
                      hiddenFrom="md"
                    >
                      {/* 圆圈编号 */}
                      <Badge
                        size="xl"
                        radius="xl"
                        color="#0F4C81"
                        style={{
                          minWidth: 32,
                          height: 32,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '18px',
                          fontWeight: 600,
                        }}
                      >
                        {index + 1}
                      </Badge>
                      {/* 内容卡片 */}
                      <Card shadow="sm" padding="xl" radius="md" withBorder style={{ flex: 1 }}>
                        <Title
                          order={4}
                          size="xl"
                          fw={600}
                          c="#0F4C81"
                          mb="sm"
                          style={{ fontSize: '20px' }}
                        >
                          {playbook.title}
                        </Title>
                        <Text
                          c="dimmed"
                          mb="md"
                          style={{ fontSize: '14px', lineHeight: '1.8' }}
                        >
                          {playbook.description}
                        </Text>
                        <Group gap="sm" wrap="wrap">
                          {tags.map((tag, tagIndex) => (
                            <Badge
                              key={tagIndex}
                              size="md"
                              radius="xl"
                              style={{
                                backgroundColor: '#EFF6FF',
                                color: '#1E40AF',
                                fontSize: '13px',
                                padding: '6px 16px',
                              }}
                            >
                              {tag}
                            </Badge>
                          ))}
                        </Group>
                      </Card>
                    </Group>
                  </Box>
                );
              })}
            </Box>

        
            
          </Stack>
        </Container>
      </Box>

      {/* 核心优势 */}
      <Box
        id="core"
        ref={setSectionRef('core')}
        style={{ minHeight: '100vh', backgroundColor: 'white' }}
      >
        {/* 顶部标题区域 */}
        <div style={{ borderBottom: '1px solid #E5E7EB' }}>
          <Container size="lg" py={48}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'inline-block', padding: '6px 16px', backgroundColor: '#F3F4F6', borderRadius: '9999px', marginBottom: '16px' }}>
                <span style={{ color: '#4B5563', fontSize: '12px', fontWeight: '500', letterSpacing: '1px' }}>
                  {content.core.badge}
                </span>
              </div>
              <Title order={2} size="clamp(1.8rem, 3vw, 2.5rem)" fw={700} ta="center" mb={12} c="#111827">
                {content.core.title}
              </Title>
              <Text c="dimmed" size="sm" style={{ maxWidth: '672px', margin: '0 auto', fontSize: '15px', lineHeight: '1.6' }}>
                {content.core.subtitle}
              </Text>
            </div>
          </Container>
        </div>

        {/* 课程级别网格 */}
        <Container size="lg" py={48}>
          <Grid gutter="xl">
            {coreLevels.map((course, index) => {
              return (
                <Grid.Col key={index} span={{ base: 12, sm: 6, md: 3 }}>
                  <div
                    style={{
                      backgroundColor: 'white',
                      border: '1px solid #E5E7EB',
                      borderRadius: '16px',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      transition: 'all 0.3s',
                      height: '100%',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
                      e.currentTarget.style.borderColor = '#D1D5DB';
                      const zoomTarget = e.currentTarget.querySelector('[data-zoom-target="true"]') as HTMLDivElement | null;
                      if (zoomTarget) {
                        zoomTarget.style.transform = 'scale(1.1)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = 'none';
                      e.currentTarget.style.borderColor = '#E5E7EB';
                      const zoomTarget = e.currentTarget.querySelector('[data-zoom-target="true"]') as HTMLDivElement | null;
                      if (zoomTarget) {
                        zoomTarget.style.transform = 'scale(1)';
                      }
                    }}
                  >
                  {/* 图片区域 */}
                  <div 
                    style={{ position: 'relative', height: '192px', backgroundColor: '#F3F4F6', overflow: 'hidden' }}
                  >
                    <div
                      data-zoom-target="true"
                      style={{
                      width: '100%', 
                      height: '100%', 
                      transition: 'transform 0.5s',
                      transform: 'scale(1)'
                    }}>
                      <ImageWithFallback
                        src={course.image}
                        alt={course.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>

                    {/* 级别编号 */}
                    <div style={{ position: 'absolute', bottom: '16px', right: '16px' }}>
                      <div style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.9)',
                        backdropFilter: 'blur(4px)',
                        padding: '4px 12px',
                        borderRadius: '8px'
                      }}>
                        <span style={{ color: '#111827', fontSize: '14px', fontWeight: '700' }}>
                          {course.level}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 文字内容区域 */}
                  <div style={{ padding: '20px' }}>
                    <h3 style={{ color: '#111827', marginBottom: '8px', fontSize: '18px', fontWeight: '600' }}>
                      {course.title}
                    </h3>
                    <p style={{ color: '#6B7280', fontSize: '13px', lineHeight: '1.5' }}>
                      {course.subtitle}
                    </p>
                  </div>

                  {/* 底部装饰条 */}
                  <div style={{
                    height: '4px',
                    background: `linear-gradient(to right, var(--tw-gradient-stops))`,
                    backgroundImage: `linear-gradient(to right, ${course.color}, ${course.color})`
                  }}></div>
                  </div>
                </Grid.Col>
              );
            })}
          </Grid>
        </Container>

      
         

      </Box>

      {/* 实战训练体系 */}
      <Box
        id="training"
        ref={setSectionRef('training')}
        style={{ 
          background: 'linear-gradient(to bottom, #f8f9fa 0%, #ffffff 100%)',
          minHeight: '100vh'
        }}
      >
        {/* 顶部标题区域 */}
        <Box
          style={{
            background: 'linear-gradient(to right, #2563eb, #1d4ed8)',
            paddingTop: '64px',
            paddingBottom: '96px',
          }}
        >
          <Container size="lg">
            <Stack gap="md" align="center">
              <Text
                size="xs"
                fw={500}
                style={{
                  color: '#bfdbfe',
                  letterSpacing: '2px',
                  fontSize: '13px',
                }}
              >
                {content.training.eyebrow}
              </Text>
              <Title 
                order={1} 
                size="clamp(2rem, 4vw, 2.5rem)" 
                fw={600} 
                ta="center" 
                c="white"
                style={{ letterSpacing: '-0.5px' }}
              >
                {content.training.title}
              </Title>
              <Text 
                size="md" 
                c="#dbeafe" 
                ta="center" 
                maw={672}
                style={{ fontSize: '16px', lineHeight: '1.6' }}
              >
                {content.training.subtitle}
              </Text>
              
              <Box
                mt="xl"
                maw={768}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '16px',
                  padding: '24px',
                }}
              >
                <Text 
                  c="rgba(255, 255, 255, 0.9)" 
                  ta="center" 
                  style={{ fontSize: '15px', lineHeight: '1.6' }}
                >
                  {content.training.description}
                </Text>
              </Box>
            </Stack>
          </Container>
        </Box>

        {/* 四个特点卡片区域 */}
        <Container size="lg" style={{ marginTop: '-48px', paddingBottom: '64px' }}>
          <Grid gutter="xl">
            {content.training.features.map((feature, index) => {
              const Icon = trainingFeatureIcons[index] ?? MapPin;

              return (
              <Grid.Col key={index} span={{ base: 12, md: 6 }}>
                <Card
                  shadow="lg"
                  padding={0}
                  radius="xl"
                  withBorder
                  style={{
                    borderColor: '#e5e7eb',
                    overflow: 'hidden',
                    transition: 'all 0.5s ease',
                    cursor: 'pointer',
                  }}
                >
                  {/* 图片区域 */}
                  <Box pos="relative" h={192} style={{ backgroundColor: '#f3f4f6', overflow: 'hidden' }}>
                    <ImageWithFallback
                      src={trainingFeatureImages[index] ?? trainingFeatureImages[0]}
                      alt={feature.imageAlt}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.7s ease',
                      }}
                    />
                    <Box
                      pos="absolute"
                      inset={0}
                      style={{
                        background: 'linear-gradient(to top, rgba(0, 0, 0, 0.2), transparent)',
                      }}
                    />
                    
                    {/* 图标 */}
                    <Box pos="absolute" top={16} left={16}>
                      <ThemeIcon
                        size={48}
                        radius="xl"
                        variant="light"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.9)',
                          backdropFilter: 'blur(8px)',
                        }}
                      >
                        <Icon size={24} color="#2563eb" weight="bold" />
                      </ThemeIcon>
                    </Box>
                  </Box>

                  {/* 内容区域 */}
                  <Stack p="xl" gap="md">
                    <Title order={4} size="lg" fw={600} c="#111827">
                      {feature.title}
                    </Title>
                    <Text c="dimmed" style={{ fontSize: '14px', lineHeight: '1.6' }}>
                      {feature.description}
                    </Text>
                  </Stack>
                </Card>
              </Grid.Col>
              );
            })}
          </Grid>
        </Container>

        {/* 数据统计区域 */}
        <Box
          style={{
            background: 'linear-gradient(to bottom right, #f8f9fa, #eff6ff)',
            paddingTop: '64px',
            paddingBottom: '64px',
          }}
        >
          <Container size="lg">
            <Grid gutter="xl">
              {content.training.stats.map((stat, index) => (
                <Grid.Col key={index} span={{ base: 12, md: 4 }}>
                  <Card
                    shadow="md"
                    padding="xl"
                    radius="xl"
                    withBorder
                    style={{
                      borderColor: '#e5e7eb',
                      textAlign: 'center',
                      transition: 'box-shadow 0.3s ease',
                    }}
                  >
                    <Stack gap="md" align="center">
                      <Badge
                        size="sm"
                        radius="xl"
                        style={{
                          backgroundColor: '#eff6ff',
                          color: '#2563eb',
                          fontSize: '12px',
                          fontWeight: 500,
                          padding: '4px 12px',
                        }}
                      >
                        {stat.label}
                      </Badge>
                      <Title
                        order={2}
                        size="clamp(2.5rem, 5vw, 3rem)"
                        fw={700}
                        c="#111827"
                        style={{ letterSpacing: '-1px' }}
                      >
                        {stat.number}
                      </Title>
                      <Text c="dimmed" style={{ fontSize: '13px' }}>
                        {stat.sublabel}
                      </Text>
                    </Stack>
                  </Card>
                </Grid.Col>
              ))}
            </Grid>
          </Container>
        </Box>
      </Box>
 {/* 数据与成果展示 */}
      <Box
        id="achievements"
        ref={setSectionRef('achievements')}
        py={80}
        style={{ backgroundColor: 'white' }}
      >
        <TrainingDataOverview />
      </Box>
      {/* 公益与社会价值 */}
      <Box
        id="public-welfare"
        ref={setSectionRef('public-welfare')}
        py={80}
        style={{ backgroundColor: '#f3f4f6', minHeight: '100vh' }}
      >
        <Container size="lg">
          {/* 顶部Logo区域 */}
          <Box style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '32px' }}>
            <Box>
              <Title order={1} style={{ fontSize: '24px', fontWeight: '700', letterSpacing: '2px', color: '#1f2937' }}>
                {content.publicWelfare.title}
              </Title>
            </Box>
            <Box style={{ textAlign: 'right' }}>
              <Group gap="sm" justify="flex-end" mb={4}>
                <Box
                  style={{
                    width: '32px',
                    height: '32px',
                    border: '2px solid #9ca3af',
                    clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
                  }}
                />
                <Text style={{ fontSize: '18px', fontWeight: '700', color: '#374151' }}>
                  {content.publicWelfare.year}
                </Text>
              </Group>
             
            </Box>
          </Box>

          {/* 主海报区域 */}
          <Paper shadow="xl" radius="xl" style={{ overflow: 'hidden', marginBottom: '32px' }}>
            <Grid gutter={0}>
              {/* 左侧：渐变背景+文字内容 */}
              <Grid.Col span={{ base: 12, lg: 6 }}>
                <Box
                  style={{
                    position: 'relative',
                    background: 'linear-gradient(to bottom right, #f9fafb, #f3f4f6, #e5e7eb)',
                    padding: '48px',
                    minHeight: '600px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  {/* 背景装饰图案 */}
                  <Box
                    style={{
                      position: 'absolute',
                      top: 0,
                      right: 0,
                      width: '384px',
                      height: '384px',
                      backgroundColor: 'rgba(156, 163, 175, 0.1)',
                      borderRadius: '50%',
                      filter: 'blur(64px)',
                    }}
                  />
                  <Box
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      width: '256px',
                      height: '256px',
                      backgroundColor: 'rgba(107, 114, 128, 0.08)',
                      borderRadius: '50%',
                      filter: 'blur(64px)',
                    }}
                  />

                  <Stack gap="xl" style={{ position: 'relative', zIndex: 10 }}>
                    {/* 主标题 */}
                    <Box mb="xl">
                      <Title order={2} c="#1f2937" mb="md" style={{ fontSize: '48px', fontWeight: '700', lineHeight: '1.2' }}>
                        {content.publicWelfare.poster.eraTitle}
                      </Title>
                      <Title order={3} c="#4b5563" mb="lg" style={{ fontSize: '22px', fontWeight: '600' }}>
                        {content.publicWelfare.poster.eraSubtitle}
                      </Title>
                      <Text c="#6b7280" maw={400} style={{ fontSize: '13px', lineHeight: '1.8' }}>
                        {content.publicWelfare.poster.description}
                      </Text>
                    </Box>

                    {/* 核心数据 */}
                    <Box mb="xl">
                      <Text c="#9ca3af" mb="md" style={{ fontSize: '12px', letterSpacing: '1px' }}>
                        {content.publicWelfare.poster.coreDataLabel}
                      </Text>
                      <Grid gutter="xl">
                        {content.publicWelfare.poster.coreData.map((item, index) => (
                          <Grid.Col key={index} span={4}>
                            <Text c="#0ea5e9" mb={4} style={{ fontSize: '32px', fontWeight: '700', letterSpacing: '-1px' }}>
                              {item.value}
                            </Text>
                            <Text c="#6b7280" style={{ fontSize: '11px' }}>
                              {item.label}
                            </Text>
                          </Grid.Col>
                        ))}
                      </Grid>
                    </Box>

                    {/* 核心价值 */}
                    <Box mb="lg">
                      <Text c="#9ca3af" mb="md" style={{ fontSize: '12px', letterSpacing: '1px' }}>
                        {content.publicWelfare.poster.coreValuesLabel}
                      </Text>
                      <Group gap="sm">
                        {content.publicWelfare.poster.coreValues.map((item, index) => (
                          <Badge
                            key={index}
                            size="lg"
                            radius="md"
                            style={{
                              backgroundColor: 'rgba(59, 130, 246, 0.15)',
                              backdropFilter: 'blur(4px)',
                              border: '1px solid rgba(59, 130, 246, 0.3)',
                              color: '#0284c7',
                              fontSize: '12px',
                              padding: '8px 16px',
                            }}
                          >
                            {item}
                          </Badge>
                        ))}
                      </Group>
                    </Box>

                    {/* 热门计划图标 */}
                    <Box>
                      <Text c="#9ca3af" mb="md" style={{ fontSize: '12px', letterSpacing: '1px' }}>
                        {content.publicWelfare.poster.featuredPlansLabel}
                      </Text>
                      <Group gap="md">
                        <ThemeIcon size={56} radius="md" color="green" variant="filled">
                          <Heart size={28} fill="white" strokeWidth={0} />
                        </ThemeIcon>
                        <ThemeIcon size={56} radius="md" color="blue" variant="filled">
                          <GraduationCapLucide size={28} strokeWidth={2} />
                        </ThemeIcon>
                        <ThemeIcon size={56} radius="md" color="cyan" variant="filled">
                          <Award size={28} strokeWidth={2} />
                        </ThemeIcon>
                      </Group>
                    </Box>
                  </Stack>
                </Box>
              </Grid.Col>

              {/* 右侧：主图片 */}
              <Grid.Col span={{ base: 12, lg: 6 }}>
                <Box
                  style={{
                    position: 'relative',
                    background: 'linear-gradient(to bottom right, #f9fafb, #f3f4f6)',
                    minHeight: '600px',
                  }}
                >
                  <ImageWithFallback
                    src={gImg}
                    alt={content.publicWelfare.poster.imageAlt}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', minHeight: '600px' }}
                  />
                </Box>
              </Grid.Col>
            </Grid>
          </Paper>

          {/* 底部两页展开内容 */}
          <Grid gutter="xl">
            {/* 左页：全方位培训 */}
            <Grid.Col span={{ base: 12, lg: 6 }}>
              <Paper shadow="xl" radius="xl" p="xl">
                {/* 页码 */}
                <Group gap="sm" mb="lg" align="center">
                  <Box
                    style={{
                      width: '8px',
                      height: '8px',
                      backgroundColor: '#0ea5e9',
                      borderRadius: '50%',
                    }}
                  />
                  <Text style={{ fontSize: '11px', letterSpacing: '2px', color: '#9ca3af' }}>
                    {content.publicWelfare.lower.left.eyebrow}
                  </Text>
                </Group>

                {/* 标题 */}
                <Title order={3} c="#0ea5e9" mb="lg" style={{ fontSize: '28px', fontWeight: '700' }}>
                  {content.publicWelfare.lower.left.title}
                </Title>

                {/* 描述文字 */}
                <Stack gap="md" mb="lg">
                  {content.publicWelfare.lower.left.paragraphs.map((paragraph, index) => (
                    <Text key={index} style={{ fontSize: '14px', lineHeight: '1.9', color: '#374151' }}>
                      {paragraph}
                    </Text>
                  ))}
                </Stack>

                {/* 图片网格 */}
                <Grid gutter="md" mb="lg">
                  <Grid.Col span={6}>
                    <Box style={{ aspectRatio: '4/3', backgroundColor: '#f3f4f6', borderRadius: '8px', overflow: 'hidden' }}>
                      <ImageWithFallback
                        src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=400&h=300&fit=crop"
                        alt={content.publicWelfare.lower.left.imageAlts[0]}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </Box>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Box style={{ aspectRatio: '4/3', backgroundColor: '#f3f4f6', borderRadius: '8px', overflow: 'hidden' }}>
                      <ImageWithFallback
                        src="https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=400&h=300&fit=crop"
                        alt={content.publicWelfare.lower.left.imageAlts[1]}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </Box>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Box style={{ aspectRatio: '4/3', backgroundColor: '#f3f4f6', borderRadius: '8px', overflow: 'hidden' }}>
                      <ImageWithFallback
                        src="https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=300&fit=crop"
                        alt={content.publicWelfare.lower.left.imageAlts[2]}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </Box>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Box style={{ aspectRatio: '4/3', backgroundColor: '#f3f4f6', borderRadius: '8px', overflow: 'hidden' }}>
                      <ImageWithFallback
                        src="https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=400&h=300&fit=crop"
                        alt={content.publicWelfare.lower.left.imageAlts[3]}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </Box>
                  </Grid.Col>
                </Grid>

                {/* 底部装饰图案 */}
                <Group gap="md" pt="lg" style={{ borderTop: '1px solid #f3f4f6' }}>
                  <Box style={{ flex: 1, height: '1px', background: 'linear-gradient(to right, #bae6fd, transparent)' }} />
                  <Coffee size={20} color="#7dd3fc" />
                  <Box style={{ flex: 1, height: '1px', background: 'linear-gradient(to left, #bae6fd, transparent)' }} />
                </Group>
              </Paper>
            </Grid.Col>

            {/* 右页：学员故事与数据 */}
            <Grid.Col span={{ base: 12, lg: 6 }}>
              <Paper shadow="xl" radius="xl" p="xl">
                {/* 页码 */}
                <Group justify="space-between" mb="lg">
                  <Text style={{ fontSize: '11px', letterSpacing: '2px', color: '#9ca3af' }}>
                    {content.publicWelfare.lower.right.eyebrow}
                  </Text>
                  <Box
                    style={{
                      width: '8px',
                      height: '8px',
                      backgroundColor: '#0ea5e9',
                      borderRadius: '50%',
                    }}
                  />
                </Group>

                {/* 蒲公英计划卡片 */}
                <Paper
                  p="lg"
                  radius="md"
                  mb="lg"
                  style={{
                    background: 'linear-gradient(to bottom right, #f9fafb, #f3f4f6)',
                  }}
                >
                  <Group gap="md" mb="md" align="center">
                    <ThemeIcon size={40} radius="md" color="blue" variant="filled">
                      <Heart size={20} fill="white" strokeWidth={0} />
                    </ThemeIcon>
                    <Title order={4} style={{ fontSize: '18px', fontWeight: '600', color: '#111827' }}>
                      {content.publicWelfare.lower.right.dandelion.title}
                    </Title>
                  </Group>
                  <Text mb="md" style={{ fontSize: '13px', lineHeight: '1.8', color: '#4b5563' }}>
                    {content.publicWelfare.lower.right.dandelion.description}
                  </Text>
                  <Box style={{ aspectRatio: '16/9', backgroundColor: '#f3f4f6', borderRadius: '8px', overflow: 'hidden' }}>
                    <ImageWithFallback
                      src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&h=400&fit=crop"
                      alt={content.publicWelfare.lower.right.dandelion.imageAlt}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </Box>
                </Paper>

                {/* 困境青年职业培训卡片 */}
                <Paper
                  p="lg"
                  radius="md"
                  mb="lg"
                  style={{
                    background: 'linear-gradient(to bottom right, #f9fafb, #f3f4f6)',
                  }}
                >
                  <Group gap="md" mb="md" align="center">
                    <ThemeIcon size={40} radius="md" color="blue" variant="filled">
                      <GraduationCapLucide size={20} strokeWidth={2} />
                    </ThemeIcon>
                    <Title order={4} style={{ fontSize: '18px', fontWeight: '600', color: '#111827' }}>
                      {content.publicWelfare.lower.right.youthTraining.title}
                    </Title>
                  </Group>
                  <Text mb="md" style={{ fontSize: '13px', lineHeight: '1.8', color: '#4b5563' }}>
                    {content.publicWelfare.lower.right.youthTraining.description}
                  </Text>
                  <Grid gutter="sm">
                    <Grid.Col span={6}>
                      <Box style={{ aspectRatio: '16/9', backgroundColor: '#f3f4f6', borderRadius: '8px', overflow: 'hidden' }}>
                        <ImageWithFallback
                          src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=300&h=200&fit=crop"
                          alt={content.publicWelfare.lower.right.youthTraining.imageAlts[0]}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </Box>
                    </Grid.Col>
                    <Grid.Col span={6}>
                      <Box style={{ aspectRatio: '16/9', backgroundColor: '#f3f4f6', borderRadius: '8px', overflow: 'hidden' }}>
                        <ImageWithFallback
                          src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=300&h=200&fit=crop"
                          alt={content.publicWelfare.lower.right.youthTraining.imageAlts[1]}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </Box>
                    </Grid.Col>
                  </Grid>
                </Paper>

                {/* 底部成就数据 */}
                <Grid gutter="md" pt="lg" style={{ borderTop: '1px solid #f3f4f6' }}>
                  {content.publicWelfare.lower.right.stats.map((stat, index) => (
                    <Grid.Col key={index} span={4}>
                      <Stack align="center" gap={4}>
                        <Text style={{ fontSize: '24px', fontWeight: '700', color: '#0ea5e9' }}>{stat.value}</Text>
                        <Text style={{ fontSize: '11px', color: '#6b7280' }}>{stat.label}</Text>
                      </Stack>
                    </Grid.Col>
                  ))}
                </Grid>
              </Paper>
            </Grid.Col>
          </Grid>
        </Container>
      </Box>


      {/* 加入入口 */}
      <Box
        id="join"
        ref={setSectionRef('join')}
        py={80}
        style={{ background: 'linear-gradient(to right, #0F4C81, rgba(15, 76, 129, 0.9))', color: 'white' }}
      >
        <Container size="lg">
          <Title order={2} size="clamp(1.8rem, 3vw, 2.5rem)" fw={700} ta="center" mb={16} c="white">
            {t('pages.corporateUniversityDetail.join.title', { name: displayUniversityName })}
          </Title>
          <Text ta="center" c="rgba(255,255,255,0.9)" mb={48} maw={600} mx="auto">
            {content.join.subtitle}
          </Text>

          <Grid gutter="xl" mb={64}>
            {content.join.cards.map((item, i) => {
              const meta = joinCardMeta[item.key];

              return (
              <Grid.Col key={i} span={{ base: 12, md: 4 }}>
                <Card
                  shadow="lg"
                  padding="xl"
                  radius="md"
                  style={{
                    backgroundColor: meta.highlight ? '#FF9F43' : 'rgba(255,255,255,0.1)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    height: '100%',
                  }}
                >
                  <Stack align="center" gap="md">
                    <ThemeIcon
                      size={64}
                      radius="xl"
                      style={{
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        color: 'white',
                      }}
                    >
                      {meta.icon}
                    </ThemeIcon>
                    <Title order={3} size="xl" fw={600} ta="center" c="white">
                      {item.title}
                    </Title>
                    <Text size="sm" ta="center" c="rgba(255,255,255,0.9)">
                      {item.description}
                    </Text>
                    <Button
                      size="md"
                      radius="xl"
                      variant={meta.variant}
                      color="white"
                      style={{
                        backgroundColor: meta.highlight ? 'white' : 'rgba(255,255,255,0.2)',
                        color: meta.highlight ? '#FF9F43' : 'white',
                      }}
                    >
                      {item.buttonText}
                    </Button>
                  </Stack>
                </Card>
              </Grid.Col>
              );
            })}
          </Grid>
         
        </Container>
      </Box>

      {/* 回到顶部按钮 */}
      {showBackToTop && (
        <Button
          onClick={scrollToTop}
          style={{
            position: 'fixed',
            bottom: 32,
            right: 32,
            width: 48,
            height: 48,
            borderRadius: '50%',
            backgroundColor: '#0F4C81',
            zIndex: 1000,
          }}
        >
          <CaretUp size={24} weight="bold" />
        </Button>
      )}
      </MantineProvider>
    </Layout>
  );
}
