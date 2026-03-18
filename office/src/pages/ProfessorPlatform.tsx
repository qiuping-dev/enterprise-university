import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  MantineProvider,
  Container,
  Title,
  Text,
  Button,
  Card,
  Grid,
  SimpleGrid,
  Box,
  Stack,
  Group,
  ThemeIcon,
  Paper,
  Anchor,
} from '@mantine/core';
import {
  Globe,
  Book,
  Briefcase,
  CurrencyDollar,
  GraduationCap,
  CaretDown,
  Check,
  PaperPlaneTilt,
  ArrowRight,
} from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Users, Building2, Globe as GlobeIcon, Clock as ClockIcon, TrendingUp, Briefcase as BriefcaseIcon, GraduationCap as GraduationCapIcon, MapPin as MapPinIcon, Calendar, Star, Award, Sparkles, Target } from 'lucide-react';
import { useIntersection, useMediaQuery } from '@mantine/hooks';
import { Layout } from './Layout';
import '@mantine/core/styles.css';
import jsVideo from '../assets/images/js.mp4';

const colors = {
  primary: '#0F3460',
  secondary: '#E9B384',
  accent: '#1A508B',
  dark: '#0A1929',
  light: '#F8F9FA',
};
//
interface University {
  id: number;
  name: string;
  students: number;
  color: string;
  angle: number;
}

interface GlobalStudent {
  id: number;
  region: string;
  count: number;
  x: number;
  y: number;
  delay: number;
}

interface TimeSlot {
  time: string;
  day: string;
  color: string;
  icon: string;
}

interface CoreValueItem {
  title: string;
  description: string;
}

interface CareerPath {
  level: string;
  title: string;
  subtitle: string;
  features: string[];
  slug: string;
  description: string;
}

interface BrandDimension {
  label: string;
  value: number;
}

interface BrandMetric {
  label: string;
  value: string;
  color: string;
}

interface BenefitCard {
  title: string;
  description: string;
  alt: string;
}

interface ProfessorPlatformPageContent {
  heroTitle: string;
  heroSubtitle: string;
  ctaJoin: string;
  ctaLearn: string;
  coreValuesSection: {
    eyebrow: string;
    title: string;
    description: string;
    items: CoreValueItem[];
  };
  limitationsSection: {
    title: string;
    description: string;
    challengeTitle: string;
    challenges: CoreValueItem[];
    pathTitle: string;
    pathDescription: string;
    checklist: string[];
    quote: string;
  };
  ecosystemSection: {
    title: string;
    subtitle: string;
    overviewStats: {
      universitiesLabel: string;
      studentsLabel: string;
      valueIndexLabel: string;
      timeFlexValue: string;
      timeFlexLabel: string;
    };
    universities: Array<Omit<University, 'angle'>>;
    network: {
      title: string;
      professorTitle: string;
      coreNode: string;
      studentUnit: string;
      stats: {
        enterprises: string;
        students: string;
        averageStudents: string;
      };
    };
    globalStudentsTitle: string;
    globalStudents: GlobalStudent[];
  };
  timeSection: {
    title: string;
    description: string;
    exampleLabel: string;
    slots: TimeSlot[];
  };
  brandSection: {
    title: string;
    description: string;
    dimensions: BrandDimension[];
    metrics: BrandMetric[];
  };
  benefitsSection: {
    title: string;
    description: string;
    button: string;
    cards: BenefitCard[];
  };
  careerSection: {
    title: string;
    description: string;
    button: string;
    footerText: string;
    paths: CareerPath[];
  };
  finalCta: {
    title: string;
    description: string;
    button: string;
    stats: {
      professors: string;
      courses: string;
      institutions: string;
      countries: string;
    };
  };
}

export function ProfessorPlatform() {
  const { t } = useTranslation();
  const pageContent = t('pages.professorPlatform', {
    returnObjects: true,
  }) as unknown as ProfessorPlatformPageContent;
  const [selectedUniversity, setSelectedUniversity] = useState<number | null>(null);
  const [activeRegion, setActiveRegion] = useState<number | null>(null);
  const [earnings, setEarnings] = useState(0);

  const isMobile = useMediaQuery('(max-width: 768px)');
  const heroRef = useRef<HTMLDivElement>(null);
  const { ref: counterRef, entry } = useIntersection({
    threshold: 0.5,
  });

  const [counters, setCounters] = useState({
    professors: 0,
    courses: 0,
    institutions: 0,
    countries: 0,
  });

  useEffect(() => {
    if (entry?.isIntersecting) {
      const targets = { professors: 1200, courses: 3500, institutions: 280, countries: 65 };
      const duration = 2000;
      const steps = 60;
      const increment = duration / steps;

      let step = 0;
      const timer = setInterval(() => {
        step++;
        const progress = step / steps;
        setCounters({
          professors: Math.ceil(targets.professors * progress),
          courses: Math.ceil(targets.courses * progress),
          institutions: Math.ceil(targets.institutions * progress),
          countries: Math.ceil(targets.countries * progress),
        });

        if (step >= steps) {
          clearInterval(timer);
          setCounters(targets);
        }
      }, increment);
    }
  }, [entry]);

  // 模拟收益增长
  useEffect(() => {
    const interval = setInterval(() => {
      setEarnings((prev) => {
        const target = 857;
        return prev < target ? prev + 1 : target;
      });
    }, 20);

    return () => clearInterval(interval);
  }, []);

  const coreValueIcons = [Globe, Book, Briefcase, CurrencyDollar];
  const challengeIcons = [PaperPlaneTilt, GraduationCap, ArrowRight];
  const brandDimensionIcons = [GraduationCapIcon, Star, Award, Users, Target, GlobeIcon];
  const brandMetricIcons = [Star, TrendingUp, Sparkles];
  const brandAxisAngles = [-90, -30, 30, 90, 150, -150];
  const benefitImages = [
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&h=600&fit=crop&q=80',
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop&q=80',
    'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=600&fit=crop&q=80',
    'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&h=600&fit=crop&q=80',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=600&fit=crop&q=80',
  ];

  const universities: University[] = pageContent.ecosystemSection.universities.map((uni, index, arr) => ({
    ...uni,
    angle: (360 / arr.length) * index,
  }));

  const globalStudents = pageContent.ecosystemSection.globalStudents;
  const timeSlots = pageContent.timeSection.slots;
  const coreValues = pageContent.coreValuesSection.items.map((item, index) => ({
    ...item,
    icon: coreValueIcons[index] || Globe,
  }));
  const challenges = pageContent.limitationsSection.challenges.map((item, index) => ({
    ...item,
    icon: challengeIcons[index] || ArrowRight,
  }));
  const careerPaths = pageContent.careerSection.paths;
  const brandDimensions = pageContent.brandSection.dimensions;
  const brandMetrics = pageContent.brandSection.metrics.map((item, index) => ({
    ...item,
    icon: brandMetricIcons[index] || Star,
  }));
  const benefits = pageContent.benefitsSection.cards;

  const totalStudents = universities.reduce((sum, uni) => sum + uni.students, 0);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 96;
      const y = element.getBoundingClientRect().top + window.pageYOffset - headerOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const navigate = useNavigate();

  return (
    <Layout>
      <MantineProvider>
        <Box style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
          {/* 英雄区域 */}
          <Box
            ref={heroRef}
            style={{
              position: 'relative',
              height: '100vh',
              display: 'flex',
              alignItems: 'center',
              overflow: 'hidden',
              backgroundImage: 'radial-gradient(rgba(233, 179, 132, 0.1) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          >
            <video
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                zIndex: 0,
              }}
              autoPlay
              loop
              muted
              playsInline
              src={jsVideo}
            />
            <Box
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(135deg, rgba(15, 52, 96, 0.3) 0%, rgba(10, 25, 41, 0.4) 100%)',
                zIndex: 10,
              }}
            />

            <Container size="xl" style={{ position: 'relative', zIndex: 20 }}>
              <Stack align="center" gap="xl">
                <Title
                  order={1}
                  size="clamp(2.5rem, 5vw, 4rem)"
                  fw={900}
                  c="white"
                  ta="center"
                  style={{ textShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                >
                  {t('pages.professorPlatform.heroTitle')}
                </Title>
                <Text size="clamp(1rem, 2vw, 1.25rem)" c="gray.1" ta="center" maw={800}>
                  {t('pages.professorPlatform.heroSubtitle')}
                </Text>
                <Group gap="md">
                  <Button
                    size="lg"
                    bg={colors.secondary}
                    c={colors.primary}
                    fw={700}
                    radius="xl"
                    onClick={() => navigate('/contact?type=professor')}
                  >
                    {t('pages.professorPlatform.ctaJoin')}
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    c="white"
                    radius="xl"
                    onClick={() => scrollToSection('core-values')}
                  >
                    {t('pages.professorPlatform.ctaLearn')}
                  </Button>
                </Group>
              </Stack>
            </Container>

            <Box
              style={{
                position: 'absolute',
                bottom: 40,
                left: 0,
                right: 0,
                display: 'flex',
                justifyContent: 'center',
                zIndex: 20,
              }}
            >
              <Anchor
                href="#core-values"
                c="white"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('core-values');
                }}
                style={{ animation: 'bounce 2s infinite' }}
              >
                <CaretDown size={32} weight="bold" />
              </Anchor>
            </Box>
          </Box>

          {/* 核心价值部分 */}
          <Box id="core-values" py={80} bg="white" style={{ position: 'relative', overflow: 'hidden' }}>
            <Container size="xl">
              <Stack align="center" gap="xl" mb={64}>
                <Text
                  size="sm"
                  c="gray.4"
                  fw={700}
                  style={{ letterSpacing: '0.5em' }}
                  ta="center"
                >
                  {pageContent.coreValuesSection.eyebrow}
                </Text>
                <Title order={2} size="clamp(2rem, 4vw, 3rem)" fw={900} c={colors.primary} ta="center">
                  {pageContent.coreValuesSection.title}
                </Title>
                <Text size="lg" c="gray.7" ta="center" maw={800} fw={500}>
                  {pageContent.coreValuesSection.description}
                </Text>
              </Stack>

              {/* 信息图表样式布局 */}
              <Box
                style={{
                  position: 'relative',
                  width: '100%',
                  minHeight: '750px',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {/* 左侧地球 */}
                <Box
                  style={{
                    position: 'absolute',
                    left: '2%',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: isMobile ? '200px' : '450px',
                    height: isMobile ? '200px' : '450px',
                    zIndex: 1,
                  }}
                >
                  <svg viewBox="0 0 600 600" style={{ width: '100%', height: '100%' }}>
                    <defs>
                      {/* 球体主渐变 */}
                      <radialGradient id="globeGrad" cx="35%" cy="30%">
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="35%" stopColor="#e0f2fe" />
                        <stop offset="70%" stopColor="#bae6fd" />
                        <stop offset="100%" stopColor="#7dd3fc" />
                      </radialGradient>
                      
                      {/* 阴影渐变 */}
                      <radialGradient id="shadowGrad" cx="50%" cy="50%">
                        <stop offset="70%" stopColor="#000000" stopOpacity="0" />
                        <stop offset="100%" stopColor="#000000" stopOpacity="0.15" />
                      </radialGradient>
                      
                      {/* 球体阴影滤镜 */}
                      <filter id="shadow">
                        <feDropShadow dx="8" dy="12" stdDeviation="18" floodOpacity="0.2"/>
                      </filter>
                      
                      {/* 裁剪路径 */}
                      <clipPath id="clip">
                        <circle cx="300" cy="300" r="240"/>
                      </clipPath>
                    </defs>
                    
                    {/* 地球主球体 */}
                    <circle cx="300" cy="300" r="240" fill="url(#globeGrad)" filter="url(#shadow)"/>
                    
                    {/* 旋转的经纬线 */}
                    <g style={{ transformOrigin: '300px 300px', animation: 'spin 60s linear infinite' }} clipPath="url(#clip)">
                      {/* 经纬线网格 */}
                      <g stroke="#60a5fa" strokeWidth="2" fill="none" opacity="0.3">
                        {/* 纬线（横线） */}
                        <ellipse cx="300" cy="300" rx="240" ry="60"/>
                        <ellipse cx="300" cy="300" rx="240" ry="120"/>
                        <ellipse cx="300" cy="300" rx="240" ry="180"/>
                        <line x1="60" y1="300" x2="540" y2="300" strokeWidth="2.5" opacity="0.5"/>
                        
                        {/* 经线（竖线） */}
                        <ellipse cx="300" cy="300" rx="180" ry="240"/>
                        <ellipse cx="300" cy="300" rx="120" ry="240"/>
                        <ellipse cx="300" cy="300" rx="60" ry="240"/>
                        <line x1="300" y1="60" x2="300" y2="540" strokeWidth="2.5" opacity="0.5"/>
                        
                        {/* 额外的斜向经线 */}
                        <path d="M 300,60 Q 360,300 300,540" strokeWidth="1.8"/>
                        <path d="M 300,60 Q 240,300 300,540" strokeWidth="1.8"/>
                        <path d="M 300,60 Q 390,300 300,540" strokeWidth="1.8"/>
                        <path d="M 300,60 Q 210,300 300,540" strokeWidth="1.8"/>
                      </g>
                      
                      {/* 装饰性圆点 */}
                      <g fill="#3b82f6" opacity="0.4">
                        <circle cx="200" cy="180" r="6"/>
                        <circle cx="400" cy="220" r="5"/>
                        <circle cx="320" cy="380" r="7"/>
                        <circle cx="180" cy="420" r="5"/>
                        <circle cx="450" cy="300" r="6"/>
                        <circle cx="150" cy="300" r="5"/>
                      </g>
                    </g>
                    
                    {/* 高光效果 */}
                    <ellipse cx="220" cy="200" rx="100" ry="80" fill="white" opacity="0.25"/>
                    <ellipse cx="210" cy="190" rx="60" ry="50" fill="white" opacity="0.2"/>
                    
                    {/* 球体边缘阴影 */}
                    <circle cx="300" cy="300" r="240" fill="url(#shadowGrad)"/>
                    
                    {/* 球体轮廓 */}
                    <circle cx="300" cy="300" r="240" fill="none" stroke="#93c5fd" strokeWidth="2" opacity="0.3"/>
                  </svg>
                </Box>

                {/* 弧线路径 - 从地球延伸 */}
                <Box
                  component="svg"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    pointerEvents: 'none',
                    zIndex: 5,
                    display: isMobile ? 'none' : 'block',
                  }}
                >
                  <defs>
                    <linearGradient id="pathGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#E9B384" />
                      <stop offset="25%" stopColor="#d4a373" />
                      <stop offset="50%" stopColor="#1A508B" />
                      <stop offset="75%" stopColor="#0F3460" />
                      <stop offset="100%" stopColor="#0A1929" />
                    </linearGradient>
                  </defs>
                  
                  {/* 主弧线 - 沿着地球轮廓的圆弧 */}
                  <path
                    d="M 280,160 A 220,220 0 0 1 450,280 A 220,220 0 0 1 485,430 A 220,220 0 0 1 500,570 A 220,220 0 0 1 505,680"
                    stroke="url(#pathGradient)"
                    strokeWidth="5"
                    fill="none"
                    opacity="0.7"
                    strokeLinecap="round"
                  />
                  
                  {/* 弧线节点标记点 */}
                  <circle cx="380" cy="220" r="10" fill="#E9B384" stroke="white" strokeWidth="3" opacity="0.9"/>
                  <circle cx="465" cy="340" r="10" fill="#d4a373" stroke="white" strokeWidth="3" opacity="0.9"/>
                  <circle cx="492" cy="480" r="10" fill="#1A508B" stroke="white" strokeWidth="3" opacity="0.9"/>
                  <circle cx="503" cy="620" r="10" fill="#0F3460" stroke="white" strokeWidth="3" opacity="0.9"/>
                </Box>

                {/* 右侧节点 */}
                <Box
                  style={{
                    position: 'absolute',
                    right: isMobile ? '0' : '5%',
                    top: '12%',
                    width: isMobile ? '100%' : '50%',
                    height: '76%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    paddingLeft: isMobile ? '20px' : '0',
                  }}
                >
                  {coreValues.map((value, index) => {
                    const Icon = value.icon;
                    const nodeColors = [
                      { outer: 'rgba(233, 179, 132, 0.1)', mid: 'rgba(233, 179, 132, 0.2)', inner: 'linear-gradient(135deg, #E9B384, #d4a373)' },
                      { outer: 'rgba(212, 163, 115, 0.1)', mid: 'rgba(212, 163, 115, 0.2)', inner: 'linear-gradient(135deg, #d4a373, #1A508B)' },
                      { outer: 'rgba(26, 80, 139, 0.1)', mid: 'rgba(26, 80, 139, 0.2)', inner: 'linear-gradient(135deg, #1A508B, #0F3460)' },
                      { outer: 'rgba(15, 52, 96, 0.1)', mid: 'rgba(15, 52, 96, 0.2)', inner: 'linear-gradient(135deg, #0F3460, #0A1929)' },
                    ];
                    const nodeColor = nodeColors[index] || nodeColors[0];
                    
                    return (
                      <Box
                        key={index}
                        style={{
                          position: 'relative',
                          display: 'flex',
                          alignItems: 'center',
                          gap: isMobile ? '16px' : '48px',
                          marginBottom: isMobile ? '32px' : '0',
                        }}
                      >
                        {/* 连接到弧线的横线 */}
                        {!isMobile && (
                          <Box
                            style={{
                              position: 'absolute',
                              width: '112px',
                              height: '2px',
                              background: '#d1d5db',
                              borderRadius: '1px',
                              left: '-112px',
                              top: '50%',
                            }}
                          />
                        )}
                        
                        {/* 圆圈节点 */}
                        <Box
                          style={{
                            position: 'relative',
                            flexShrink: 0,
                            zIndex: 10,
                          }}
                        >
                          {/* 最外层圆 */}
                          <Box
                            style={{
                              position: 'absolute',
                              borderRadius: '50%',
                              background: nodeColor.outer,
                              width: isMobile ? '128px' : '256px',
                              height: isMobile ? '128px' : '256px',
                              left: isMobile ? '-40px' : '-80px',
                              top: isMobile ? '-40px' : '-80px',
                              opacity: 0.6,
                            }}
                          />
                          
                          {/* 中层圆 */}
                          <Box
                            style={{
                              position: 'absolute',
                              borderRadius: '50%',
                              background: nodeColor.mid,
                              width: isMobile ? '96px' : '192px',
                              height: isMobile ? '96px' : '192px',
                              left: isMobile ? '-24px' : '-48px',
                              top: isMobile ? '-24px' : '-48px',
                              opacity: 0.7,
                            }}
                          />
                          
                          {/* 内层渐变圆 */}
                          <Box
                            style={{
                              position: 'relative',
                              width: isMobile ? '64px' : '96px',
                              height: isMobile ? '64px' : '96px',
                              borderRadius: '50%',
                              background: nodeColor.inner,
                              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <Box
                              style={{
                                width: isMobile ? '48px' : '64px',
                                height: isMobile ? '48px' : '64px',
                                borderRadius: '50%',
                                background: 'rgba(255, 255, 255, 0.2)',
                                backdropFilter: 'blur(4px)',
                                border: '2px solid rgba(255, 255, 255, 0.5)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <Icon size={isMobile ? 24 : 32} weight="bold" color="white" />
                            </Box>
                          </Box>
                        </Box>

                        {/* 文字内容 */}
                        <Box style={{ flex: 1 }}>
                          <Group gap="md" align="center" mb="sm">
                            <Title
                              order={3}
                              size={isMobile ? 'lg' : 'xl'}
                              c={colors.primary}
                              fw={800}
                              style={{ letterSpacing: '0.05em' }}
                            >
                              {value.title}
                            </Title>
                            <Text
                              size={isMobile ? '3xl' : '4xl'}
                              c={colors.secondary}
                              fw={900}
                              style={{ opacity: 0.8 }}
                            >
                              {String(index + 1).padStart(2, '0')}
                            </Text>
                          </Group>
                          <Text
                            c="gray.7"
                            size={isMobile ? 'md' : 'lg'}
                            fw={500}
                            style={{ lineHeight: 1.8, maxWidth: isMobile ? '100%' : '450px' }}
                          >
                            {value.description}
                          </Text>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              </Box>
            </Container>

            {/* CSS动画 */}
            <style>{`
              @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
            `}</style>
          </Box>

          {/* 突破局限部分 */}
          <Box id="solutions" py={80} bg="gray.0">
            <Container size="xl">
              <Stack align="center" gap="xl" mb={64}>
                <Title order={2} size="clamp(1.75rem, 3vw, 2.5rem)" fw={700} c={colors.primary} ta="center">
                  {pageContent.limitationsSection.title}
                </Title>
                <Box w={96} h={4} bg={colors.secondary} />
                <Text c="gray.6" ta="center" maw={800}>
                  {pageContent.limitationsSection.description}
                </Text>
              </Stack>

              <Grid gutter="xl" align="center">
                <Grid.Col span={{ base: 12, lg: 6 }}>
                  <Stack gap="xl">
                    <Title order={3} size="2xl" fw={700} c={colors.primary}>
                      {pageContent.limitationsSection.challengeTitle}
                    </Title>
                    {challenges.map((challenge, index) => (
                      <Group key={index} align="flex-start" gap="md">
                        <ThemeIcon size={48} radius="xl" color={colors.primary} variant="light" mt={4}>
                          <challenge.icon size={24} weight="bold" />
                        </ThemeIcon>
                        <Stack gap={4}>
                          <Title order={4} size="lg" fw={600} c={colors.dark}>
                            {challenge.title}
                          </Title>
                          <Text c="gray.6">{challenge.description}</Text>
                        </Stack>
                      </Group>
                    ))}
                  </Stack>
                </Grid.Col>

                <Grid.Col span={{ base: 12, lg: 6 }}>
                  <Card padding="xl" radius="xl" shadow="xl" style={{ position: 'relative', overflow: 'hidden' }}>
                    <Box
                      style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        width: 256,
                        height: 256,
                        background: `radial-gradient(circle, ${colors.secondary}20 0%, transparent 70%)`,
                        borderRadius: '50%',
                        transform: 'translate(50%, -50%)',
                      }}
                    />
                    <Box
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        width: 192,
                        height: 192,
                        background: `radial-gradient(circle, ${colors.primary}20 0%, transparent 70%)`,
                        borderRadius: '50%',
                        transform: 'translate(-50%, 50%)',
                      }}
                    />

                    <Stack gap="xl" style={{ position: 'relative', zIndex: 10 }}>
                      <Title order={3} size="2xl" fw={700} c={colors.primary}>
                        {pageContent.limitationsSection.pathTitle}
                      </Title>
                      <Text c="gray.6">
                        {pageContent.limitationsSection.pathDescription}
                      </Text>

                      <Stack gap="md">
                        {pageContent.limitationsSection.checklist.map((item, index) => (
                          <Group key={index} gap="md">
                            <ThemeIcon size={40} radius="xl" color={colors.primary}>
                              <Check size={20} weight="bold" />
                            </ThemeIcon>
                            <Text c="gray.7">{item}</Text>
                          </Group>
                        ))}
                      </Stack>

                      <Paper p="md" style={{ borderLeft: `4px solid ${colors.secondary}` }}>
                        <Text c={colors.primary} fw={600} fs="italic">
                          "{pageContent.limitationsSection.quote}"
                        </Text>
                      </Paper>
                    </Stack>
                  </Card>
                </Grid.Col>
              </Grid>
            </Container>
          </Box>

          {/* 教授企业授课生态系统 */}
          <Box py={80} style={{ background: 'linear-gradient(to bottom right, #0f172a, #1e3a8a, #0f172a)', color: 'white' }}>
            <Container size="xl">
              {/* 标题 */}
              <motion.div
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ textAlign: 'center', marginBottom: '2.5rem' }}
              >
                <h1 style={{ fontSize: 'clamp(1.875rem, 3vw, 3rem)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
                  <GraduationCapIcon style={{ width: '3rem', height: '3rem', color: '#818cf8' }} />
                  {pageContent.ecosystemSection.title}
                </h1>
                <p style={{ color: '#cbd5e1', fontSize: 'clamp(1rem, 1.5vw, 1.125rem)' }}>
                  {pageContent.ecosystemSection.subtitle}
                </p>
              </motion.div>

              {/* 顶部统计卡片 */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  style={{
                    background: 'linear-gradient(to bottom right, rgba(59, 130, 246, 0.3), rgba(30, 64, 175, 0.3))',
                    backdropFilter: 'blur(12px)',
                    borderRadius: '1rem',
                    padding: '1.5rem',
                    border: '1px solid rgba(59, 130, 246, 0.4)',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
                  }}
                >
                  <Building2 style={{ width: '2.5rem', height: '2.5rem', color: '#60a5fa', marginBottom: '0.75rem' }} />
                  <div style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>{universities.length}</div>
                  <div style={{ color: '#e2e8f0', fontSize: '0.875rem' }}>{pageContent.ecosystemSection.overviewStats.universitiesLabel}</div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  style={{
                    background: 'linear-gradient(to bottom right, rgba(139, 92, 246, 0.3), rgba(88, 28, 135, 0.3))',
                    backdropFilter: 'blur(12px)',
                    borderRadius: '1rem',
                    padding: '1.5rem',
                    border: '1px solid rgba(139, 92, 246, 0.4)',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
                  }}
                >
                  <Users style={{ width: '2.5rem', height: '2.5rem', color: '#a78bfa', marginBottom: '0.75rem' }} />
                  <div style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>{totalStudents}+</div>
                  <div style={{ color: '#e2e8f0', fontSize: '0.875rem' }}>{pageContent.ecosystemSection.overviewStats.studentsLabel}</div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  style={{
                    background: 'linear-gradient(to bottom right, rgba(16, 185, 129, 0.3), rgba(5, 150, 105, 0.3))',
                    backdropFilter: 'blur(12px)',
                    borderRadius: '1rem',
                    padding: '1.5rem',
                    border: '1px solid rgba(16, 185, 129, 0.4)',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
                  }}
                >
                  <TrendingUp style={{ width: '2.5rem', height: '2.5rem', color: '#34d399', marginBottom: '0.75rem' }} />
                  <div style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>{earnings}</div>
                  <div style={{ color: '#e2e8f0', fontSize: '0.875rem' }}>{pageContent.ecosystemSection.overviewStats.valueIndexLabel}</div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  style={{
                    background: 'linear-gradient(to bottom right, rgba(245, 158, 11, 0.3), rgba(217, 119, 6, 0.3))',
                    backdropFilter: 'blur(12px)',
                    borderRadius: '1rem',
                    padding: '1.5rem',
                    border: '1px solid rgba(245, 158, 11, 0.4)',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
                  }}
                >
                  <ClockIcon style={{ width: '2.5rem', height: '2.5rem', color: '#fbbf24', marginBottom: '0.75rem' }} />
                  <div style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>{pageContent.ecosystemSection.overviewStats.timeFlexValue}</div>
                  <div style={{ color: '#e2e8f0', fontSize: '0.875rem' }}>{pageContent.ecosystemSection.overviewStats.timeFlexLabel}</div>
                </motion.div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
                {/* 左侧：教授-企业关系网络 */}
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                  style={{
                    background: 'rgba(30, 41, 59, 0.4)',
                    backdropFilter: 'blur(12px)',
                    borderRadius: '1.5rem',
                    padding: '2.5rem',
                    border: '1px solid rgba(100, 116, 139, 0.6)',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                  }}
                >
                  <h3 style={{ fontSize: 'clamp(1.5rem, 2vw, 1.875rem)', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <BriefcaseIcon style={{ width: '2rem', height: '2rem', color: '#818cf8' }} />
                    {pageContent.ecosystemSection.network.title}
                  </h3>
                  
                  {/* 统计信息卡片 */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: '1rem',
                      marginBottom: '2rem',
                    }}
                  >
                    <div style={{
                      background: 'rgba(59, 130, 246, 0.1)',
                      border: '1px solid rgba(59, 130, 246, 0.3)',
                      borderRadius: '0.75rem',
                      padding: '1rem',
                      textAlign: 'center',
                    }}>
                      <div style={{ fontSize: '1.5rem', fontWeight: '600', color: '#60a5fa', marginBottom: '0.25rem' }}>
                        {universities.length}
                      </div>
                      <div style={{ fontSize: '0.875rem', color: '#cbd5e1' }}>{pageContent.ecosystemSection.network.stats.enterprises}</div>
                    </div>
                    <div style={{
                      background: 'rgba(139, 92, 246, 0.1)',
                      border: '1px solid rgba(139, 92, 246, 0.3)',
                      borderRadius: '0.75rem',
                      padding: '1rem',
                      textAlign: 'center',
                    }}>
                      <div style={{ fontSize: '1.5rem', fontWeight: '600', color: '#a78bfa', marginBottom: '0.25rem' }}>
                        {totalStudents}
                      </div>
                      <div style={{ fontSize: '0.875rem', color: '#cbd5e1' }}>{pageContent.ecosystemSection.network.stats.students}</div>
                    </div>
                    <div style={{
                      background: 'rgba(236, 72, 153, 0.1)',
                      border: '1px solid rgba(236, 72, 153, 0.3)',
                      borderRadius: '0.75rem',
                      padding: '1rem',
                      textAlign: 'center',
                    }}>
                      <div style={{ fontSize: '1.5rem', fontWeight: '600', color: '#f472b6', marginBottom: '0.25rem' }}>
                        {Math.round(totalStudents / universities.length)}
                      </div>
                      <div style={{ fontSize: '0.875rem', color: '#cbd5e1' }}>{pageContent.ecosystemSection.network.stats.averageStudents}</div>
                    </div>
                  </motion.div>

                  {/* 网络关系图 */}
                  <div style={{ 
                    position: 'relative', 
                    width: '100%', 
                    minHeight: '500px',
                    background: 'radial-gradient(circle at 45% 50%, rgba(99, 102, 241, 0.1) 0%, transparent 70%)',
                    borderRadius: '1rem',
                    padding: '2rem',
                    marginLeft: '-1.5rem',
                    marginRight: '1.5rem',
                  }}>
                    {/* SVG 连接线 */}
                    <svg 
                      style={{ 
                        position: 'absolute', 
                        inset: 0, 
                        width: '100%', 
                        height: '100%', 
                        zIndex: 1,
                        pointerEvents: 'none',
                      }}
                    >
                      {universities.map((uni) => {
                        const centerX = 45;
                        const centerY = 50;
                        const radius = universities.length <= 5 ? 35 : universities.length <= 8 ? 38 : 42;
                        const angleRad = (uni.angle - 90) * Math.PI / 180;
                        const x = centerX + radius * Math.cos(angleRad);
                        const y = centerY + radius * Math.sin(angleRad);

                        return (
                          <motion.line
                            key={`line-${uni.id}`}
                            x1={`${centerX}%`}
                            y1={`${centerY}%`}
                            x2={`${x}%`}
                            y2={`${y}%`}
                            stroke={selectedUniversity === uni.id ? uni.color : 'rgba(100, 116, 139, 0.4)'}
                            strokeWidth={selectedUniversity === uni.id ? '3' : '2'}
                            strokeDasharray={selectedUniversity === uni.id ? '0' : '4 4'}
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ 
                              pathLength: 1, 
                              opacity: selectedUniversity === uni.id ? 0.8 : 0.3 
                            }}
                            transition={{ duration: 1, delay: 0.5 + uni.id * 0.1 }}
                            style={{ 
                              filter: selectedUniversity === uni.id ? `drop-shadow(0 0 6px ${uni.color})` : 'none',
                            }}
                          />
                        );
                      })}
                    </svg>

                    {/* 中心教授节点 */}
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.4, type: 'spring', stiffness: 180 }}
                      style={{
                        position: 'absolute',
                        top: '50%',
                        left: '45%',
                        transform: 'translate(-50%, -50%)',
                        zIndex: 20,
                      }}
                    >
                      <div style={{ position: 'relative' }}>
                        <motion.div
                          style={{
                            width: '10rem',
                            height: '10rem',
                            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%)',
                            borderRadius: '50%',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 20px 60px -15px rgba(99, 102, 241, 0.5), 0 0 0 4px rgba(255, 255, 255, 0.1)',
                            border: '2px solid rgba(255, 255, 255, 0.2)',
                          }}
                          whileHover={{ scale: 1.05 }}
                        >
                          <BriefcaseIcon style={{ width: '4.5rem', height: '4.5rem', color: 'white', marginBottom: '0.5rem' }} />
                          <div style={{ fontSize: '1.5rem', fontWeight: '600', color: 'white' }}>{pageContent.ecosystemSection.network.professorTitle}</div>
                          <div style={{ fontSize: '0.875rem', color: 'rgba(255, 255, 255, 0.9)', marginTop: '0.25rem' }}>
                            {pageContent.ecosystemSection.network.coreNode}
                          </div>
                        </motion.div>
                        {/* 脉冲动画 */}
                        <motion.div
                          style={{
                            position: 'absolute',
                            inset: '-8px',
                            borderRadius: '50%',
                            border: '3px solid rgba(99, 102, 241, 0.4)',
                            zIndex: -1,
                          }}
                          animate={{ scale: [1, 1.2, 1], opacity: [0.6, 0, 0.6] }}
                          transition={{ duration: 2.5, repeat: Infinity }}
                        />
                        <motion.div
                          style={{
                            position: 'absolute',
                            inset: '-16px',
                            borderRadius: '50%',
                            border: '2px solid rgba(139, 92, 246, 0.3)',
                            zIndex: -2,
                          }}
                          animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0, 0.4] }}
                          transition={{ duration: 2.5, repeat: Infinity, delay: 0.8 }}
                        />
                      </div>
                    </motion.div>

                    {/* 企业大学节点 */}
                    {universities.map((uni, index) => {
                      const radius = universities.length <= 5 ? 35 : universities.length <= 8 ? 38 : 42;
                      const angleRad = (uni.angle - 90) * Math.PI / 180;
                      const x = 45 + radius * Math.cos(angleRad);
                      const y = 50 + radius * Math.sin(angleRad);
                      const isSelected = selectedUniversity === uni.id;

                      return (
                        <motion.div
                          key={uni.id}
                          initial={{ scale: 0, opacity: 0, rotate: -180 }}
                          animate={{ scale: 1, opacity: 1, rotate: 0 }}
                          transition={{ 
                            delay: 0.6 + index * 0.1, 
                            type: 'spring', 
                            stiffness: 150,
                            damping: 12,
                          }}
                          style={{
                            position: 'absolute',
                            left: `${x}%`,
                            top: `${y}%`,
                            transform: 'translate(-50%, -50%)',
                            zIndex: isSelected ? 15 : 10,
                            cursor: 'pointer',
                          }}
                          onMouseEnter={() => setSelectedUniversity(uni.id)}
                          onMouseLeave={() => setSelectedUniversity(null)}
                          whileHover={{ scale: 1.1 }}
                        >
                          {/* 企业卡片 */}
                          <motion.div
                            style={{
                              background: `linear-gradient(135deg, ${uni.color} 0%, ${uni.color}dd 100%)`,
                              borderRadius: '1rem',
                              padding: '1rem',
                              minWidth: '7rem',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxShadow: isSelected 
                                ? `0 0 30px ${uni.color}80, 0 10px 40px -10px ${uni.color}60` 
                                : `0 8px 25px -5px ${uni.color}40`,
                              border: `2px solid ${isSelected ? 'rgba(255, 255, 255, 0.5)' : 'rgba(255, 255, 255, 0.2)'}`,
                              transition: 'all 0.3s ease',
                              transform: isSelected ? 'scale(1.15)' : 'scale(1)',
                            }}
                            animate={{
                              boxShadow: isSelected 
                                ? `0 0 40px ${uni.color}, 0 15px 50px -10px ${uni.color}80` 
                                : `0 8px 25px -5px ${uni.color}40`,
                            }}
                          >
                            <Building2 style={{ 
                              width: '2.5rem', 
                              height: '2.5rem', 
                              color: 'white',
                              marginBottom: '0.5rem',
                            }} />
                            <div style={{ 
                              fontSize: '0.875rem', 
                              fontWeight: '600',
                              color: 'white',
                              textAlign: 'center',
                              marginBottom: '0.25rem',
                              lineHeight: '1.2',
                            }}>
                              {uni.name}
                            </div>
                            <div style={{ 
                              fontSize: '0.75rem', 
                              color: 'rgba(255, 255, 255, 0.9)',
                              textAlign: 'center',
                            }}>
                              {uni.students} {pageContent.ecosystemSection.network.studentUnit}
                            </div>
                          </motion.div>

                          {/* 详细信息提示 */}
                          {isSelected && (
                            <motion.div
                              initial={{ opacity: 0, y: 10, scale: 0.9 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              style={{
                                position: 'absolute',
                                top: 'calc(100% + 1rem)',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                background: 'rgba(15, 23, 42, 0.95)',
                                backdropFilter: 'blur(8px)',
                                padding: '1rem',
                                borderRadius: '0.75rem',
                                minWidth: '10rem',
                                border: `2px solid ${uni.color}`,
                                boxShadow: `0 20px 40px -10px ${uni.color}60, 0 0 0 1px rgba(255, 255, 255, 0.1)`,
                                pointerEvents: 'none',
                                zIndex: 30,
                              }}
                            >
                              <div style={{ 
                                fontSize: '1rem', 
                                fontWeight: '600',
                                color: 'white',
                                marginBottom: '0.5rem',
                                textAlign: 'center',
                              }}>
                                {uni.name}
                              </div>
                              <div style={{ 
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.5rem',
                                color: '#cbd5e1',
                                fontSize: '0.875rem',
                              }}>
                                <Users style={{ width: '1rem', height: '1rem' }} />
                                <span>{uni.students} {pageContent.ecosystemSection.network.studentUnit}</span>
                              </div>
                            </motion.div>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>

                {/* 右侧：全球学员分布 */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 }}
                  style={{
                    background: 'rgba(30, 41, 59, 0.4)',
                    backdropFilter: 'blur(12px)',
                    borderRadius: '1.5rem',
                    padding: '2.5rem',
                    border: '1px solid rgba(100, 116, 139, 0.6)',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                  }}
                >
                  <h3 style={{ fontSize: 'clamp(1.5rem, 2vw, 1.875rem)', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <GlobeIcon style={{ width: '2rem', height: '2rem', color: '#22d3ee' }} />
                    {pageContent.ecosystemSection.globalStudentsTitle}
                  </h3>

                  {/* 地球与标点 */}
                  <div style={{ position: 'relative', width: '100%', aspectRatio: '1', maxWidth: '600px', margin: '0 auto 2rem' }}>
                    {/* 地球背景 */}
                    <motion.div
                      initial={{ scale: 0, opacity: 0, rotate: -180 }}
                      animate={{ scale: 1, opacity: 1, rotate: 0 }}
                      transition={{ delay: 1, duration: 1.5 }}
                      style={{ position: 'absolute', inset: 0 }}
                    >
                      <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}>
                        <defs>
                          <radialGradient id="earthGradient">
                            <stop offset="0%" stopColor="#1e40af" />
                            <stop offset="50%" stopColor="#1e3a8a" />
                            <stop offset="100%" stopColor="#0f172a" />
                          </radialGradient>
                          <filter id="glow">
                            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                            <feMerge>
                              <feMergeNode in="coloredBlur"/>
                              <feMergeNode in="SourceGraphic"/>
                            </feMerge>
                          </filter>
                        </defs>
                        
                        <circle cx="50" cy="50" r="49" fill="none" stroke="#3b82f6" strokeWidth="0.5" opacity="0.3" />
                        <circle cx="50" cy="50" r="46" fill="url(#earthGradient)" filter="url(#glow)" />
                        
                        <g stroke="#475569" strokeWidth="0.3" opacity="0.6" fill="none">
                          <ellipse cx="50" cy="50" rx="46" ry="15" />
                          <ellipse cx="50" cy="50" rx="46" ry="30" />
                          <line x1="4" y1="50" x2="96" y2="50" />
                          <ellipse cx="50" cy="50" rx="15" ry="46" />
                          <ellipse cx="50" cy="50" rx="30" ry="46" />
                          <line x1="50" y1="4" x2="50" y2="96" />
                        </g>
                        
                        <circle cx="50" cy="50" r="46" fill="none" stroke="#334155" strokeWidth="0.8" />
                      </svg>
                    </motion.div>

                    {/* 标点和脉冲 */}
                    {globalStudents.map((student) => (
                      <motion.div
                        key={student.id}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 1.5 + student.delay, duration: 0.6, type: 'spring' }}
                        style={{
                          position: 'absolute',
                          left: `${student.x}%`,
                          top: `${student.y}%`,
                          transform: 'translate(-50%, -50%)',
                          zIndex: 10,
                          cursor: 'pointer',
                        }}
                        onMouseEnter={() => setActiveRegion(student.id)}
                        onMouseLeave={() => setActiveRegion(null)}
                      >
                        {/* 多层脉冲动画 */}
                        <motion.div
                          style={{ position: 'absolute', inset: 0, margin: '-1rem' }}
                          animate={{
                            scale: [1, 2.5, 1],
                            opacity: [0.7, 0, 0.7],
                          }}
                          transition={{
                            duration: 2.5,
                            repeat: Infinity,
                            delay: student.delay,
                          }}
                        >
                          <div style={{ width: '2rem', height: '2rem', borderRadius: '50%', background: 'rgba(34, 211, 238, 0.6)' }} />
                        </motion.div>
                        
                        <motion.div
                          style={{ position: 'absolute', inset: 0, margin: '-1rem' }}
                          animate={{
                            scale: [1, 2, 1],
                            opacity: [0.5, 0, 0.5],
                          }}
                          transition={{
                            duration: 2.5,
                            repeat: Infinity,
                            delay: student.delay + 0.5,
                          }}
                        >
                          <div style={{ width: '2rem', height: '2rem', borderRadius: '50%', background: 'rgba(103, 232, 249, 0.6)' }} />
                        </motion.div>

                        {/* 标点图标 */}
                        <MapPinIcon 
                          style={{ 
                            width: '2.5rem', 
                            height: '2.5rem', 
                            color: '#22d3ee',
                            position: 'relative',
                            zIndex: 10,
                            transition: 'all 0.3s',
                            transform: activeRegion === student.id ? 'scale(1.5)' : 'scale(1)',
                            filter: 'drop-shadow(0 0 8px rgba(34, 211, 238, 0.8))',
                          }} 
                          fill="currentColor"
                        />

                        {/* 悬浮信息卡片 */}
                        <motion.div
                          initial={{ opacity: 0, y: -10, scale: 0.8 }}
                          animate={{ 
                            opacity: activeRegion === student.id ? 1 : 0,
                            y: activeRegion === student.id ? -15 : -10,
                            scale: activeRegion === student.id ? 1 : 0.8,
                          }}
                          style={{
                            position: 'absolute',
                            bottom: '100%',
                            marginBottom: '0.5rem',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            whiteSpace: 'nowrap',
                            background: 'linear-gradient(to bottom right, #0f172a, #1e293b)',
                            padding: '0.75rem 1rem',
                            borderRadius: '0.75rem',
                            fontSize: '0.875rem',
                            backdropFilter: 'blur(4px)',
                            border: '2px solid rgba(34, 211, 238, 0.6)',
                            pointerEvents: 'none',
                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                          }}
                        >
                          <div style={{ fontSize: '1rem', color: '#67e8f9', marginBottom: '0.25rem' }}>{student.region}</div>
                          <div style={{ color: '#e2e8f0', textAlign: 'center', fontSize: '1rem' }}>{student.count} {pageContent.ecosystemSection.network.studentUnit}</div>
                        </motion.div>
                      </motion.div>
                    ))}
                  </div>

                  {/* 区域列表 */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.75rem' }}>
                    {globalStudents.map((student, idx) => (
                      <motion.div
                        key={student.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 2.2 + idx * 0.1 }}
                        style={{
                          background: activeRegion === student.id ? 'rgba(34, 211, 238, 0.2)' : 'rgba(51, 65, 85, 0.4)',
                          borderRadius: '0.75rem',
                          padding: '1rem',
                          border: `2px solid ${activeRegion === student.id ? '#22d3ee' : 'rgba(100, 116, 139, 0.5)'}`,
                          transition: 'all 0.3s',
                          cursor: 'pointer',
                          transform: activeRegion === student.id ? 'scale(1.05)' : 'scale(1)',
                          boxShadow: activeRegion === student.id ? '0 10px 15px -3px rgba(34, 211, 238, 0.5)' : 'none',
                        }}
                        onMouseEnter={() => setActiveRegion(student.id)}
                        onMouseLeave={() => setActiveRegion(null)}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                          <MapPinIcon style={{ width: '1rem', height: '1rem', color: '#22d3ee' }} fill="currentColor" />
                          <span style={{ fontSize: '0.875rem' }}>{student.region}</span>
                        </div>
                        <div style={{ fontSize: '1.5rem', color: '#22d3ee' }}>{student.count}</div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </div>

              {/* 底部区域 */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                {/* 时间自主安排 */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                  style={{
                    background: 'rgba(30, 41, 59, 0.4)',
                    backdropFilter: 'blur(12px)',
                    borderRadius: '1.5rem',
                    padding: '2rem',
                    border: '1px solid rgba(100, 116, 139, 0.6)',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                  }}
                >
                  <h3 style={{ fontSize: 'clamp(1.5rem, 2vw, 1.875rem)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Calendar style={{ width: '2rem', height: '2rem', color: '#fbbf24' }} />
                    {pageContent.timeSection.title}
                  </h3>
                  <p style={{ color: '#cbd5e1', marginBottom: '1.5rem', fontSize: 'clamp(1rem, 1.5vw, 1.125rem)' }}>
                    {pageContent.timeSection.description}
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {timeSlots.map((slot, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 2.5 + idx * 0.15 }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '1.25rem',
                          background: 'rgba(51, 65, 85, 0.4)',
                          borderRadius: '1rem',
                          padding: '1.25rem',
                          border: '1px solid rgba(100, 116, 139, 0.5)',
                          transition: 'all 0.3s',
                        }}
                      >
                        <div style={{ fontSize: '2rem' }}>{slot.icon}</div>
                        <div style={{ width: '0.5rem', height: '4rem', borderRadius: '9999px', background: `linear-gradient(to bottom, ${slot.color.includes('blue') ? '#3b82f6, #2563eb' : slot.color.includes('purple') ? '#a855f7, #9333ea' : '#f59e0b, #d97706'})` }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{slot.time}</div>
                          <div style={{ color: '#94a3b8', fontSize: '1rem' }}>{slot.day}</div>
                        </div>
                        <div style={{ color: '#64748b', fontSize: '0.875rem', background: 'rgba(71, 85, 105, 0.3)', padding: '0.25rem 0.75rem', borderRadius: '0.5rem' }}>
                          {pageContent.timeSection.exampleLabel}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>

                {/* 个人品牌影响力 */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  style={{
                    background: 'rgba(30, 41, 59, 0.4)',
                    backdropFilter: 'blur(12px)',
                    borderRadius: '1.5rem',
                    padding: '2rem',
                    border: '1px solid rgba(100, 116, 139, 0.6)',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                  }}
                >
                  <h3 style={{ fontSize: 'clamp(1.5rem, 2vw, 1.875rem)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Sparkles style={{ width: '2rem', height: '2rem', color: '#a78bfa' }} />
                    {pageContent.brandSection.title}
                  </h3>
                  <p style={{ color: '#cbd5e1', marginBottom: '2rem', fontSize: 'clamp(1rem, 1.5vw, 1.125rem)' }}>
                    {pageContent.brandSection.description}
                  </p>
                  
                  <div style={{ 
                    background: 'rgba(15, 23, 42, 0.4)', 
                    borderRadius: '1rem', 
                    padding: '2rem', 
                    border: '1px solid rgba(100, 116, 139, 0.5)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '2rem',
                  }}>
                    {/* 雷达图 */}
                    <div style={{ position: 'relative', width: '100%', maxWidth: '400px', aspectRatio: '1' }}>
                      <svg 
                        viewBox="0 0 200 200" 
                        style={{ width: '100%', height: '100%' }}
                      >
                        <defs>
                          <linearGradient id="brandGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
                            <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="#ec4899" stopOpacity="0.3" />
                          </linearGradient>
                        </defs>
                        
                        {/* 背景网格圆 */}
                        {[20, 40, 60, 80, 100].map((radius, idx) => (
                          <circle
                            key={idx}
                            cx="100"
                            cy="100"
                            r={radius}
                            fill="none"
                            stroke="rgba(100, 116, 139, 0.2)"
                            strokeWidth="0.5"
                          />
                        ))}
                        
                        {/* 轴线 */}
                        {brandDimensions.map((axis, idx) => {
                          const axisAngle = brandAxisAngles[idx] ?? -90;
                          const angle = (axisAngle * Math.PI) / 180;
                          const x = 100 + 100 * Math.cos(angle);
                          const y = 100 + 100 * Math.sin(angle);
                          return (
                            <line
                              key={idx}
                              x1="100"
                              y1="100"
                              x2={x}
                              y2={y}
                              stroke="rgba(100, 116, 139, 0.3)"
                              strokeWidth="1"
                            />
                          );
                        })}
                        
                        {/* 数据多边形 */}
                        {(() => {
                          const points = brandDimensions.map((dim, idx) => {
                            const angle = ((brandAxisAngles[idx] ?? -90) * Math.PI) / 180;
                            const radius = (dim.value / 100) * 100;
                            const x = 100 + radius * Math.cos(angle);
                            const y = 100 + radius * Math.sin(angle);
                            return `${x},${y}`;
                          }).join(' ');
                          
                          return (
                            <>
                              <motion.polygon
                                points={points}
                                fill="url(#brandGradient)"
                                stroke="#8b5cf6"
                                strokeWidth="2"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 1, duration: 0.8 }}
                              />
                              <motion.polyline
                                points={points}
                                fill="none"
                                stroke="#a78bfa"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ delay: 1.2, duration: 1.5, ease: "easeInOut" }}
                                style={{ filter: 'drop-shadow(0 0 4px rgba(139, 92, 246, 0.6))' }}
                              />
                              {brandDimensions.map((dim, idx) => {
                                const angle = ((brandAxisAngles[idx] ?? -90) * Math.PI) / 180;
                                const radius = (dim.value / 100) * 100;
                                const x = 100 + radius * Math.cos(angle);
                                const y = 100 + radius * Math.sin(angle);
                                
                                return (
                                  <motion.g key={idx}>
                                    <motion.circle
                                      cx={x}
                                      cy={y}
                                      r="4"
                                      fill="#a78bfa"
                                      initial={{ scale: 0 }}
                                      animate={{ scale: 1 }}
                                      transition={{ delay: 1.3 + idx * 0.1, duration: 0.3 }}
                                    />
                                    <motion.circle
                                      cx={x}
                                      cy={y}
                                      r="8"
                                      fill="none"
                                      stroke="#a78bfa"
                                      strokeWidth="1.5"
                                      initial={{ scale: 0, opacity: 0 }}
                                      animate={{ scale: 1, opacity: 0.6 }}
                                      transition={{ delay: 1.4 + idx * 0.1, duration: 0.3 }}
                                    />
                                  </motion.g>
                                );
                              })}
                            </>
                          );
                        })()}
                      </svg>
                      
                      {/* 维度标签 */}
                      {brandDimensions.map((dim, idx) => {
                        const angle = ((brandAxisAngles[idx] ?? -90) * Math.PI) / 180;
                        // SVG viewBox是0-200，中心是100，半径115对应57.5%的位置
                        // 转换为百分比：中心50% + (115/200 * 100) * cos/sin
                        const radiusPercent = (115 / 200) * 100; // 57.5%
                        const x = 50 + radiusPercent * Math.cos(angle);
                        let y = 50 + radiusPercent * Math.sin(angle);
                        // 学员评价标签往上移动一些
                        if (dim.label === brandDimensions[3]?.label) {
                          y -= 14; // 往上移动3%
                        }
                        const Icon = brandDimensionIcons[idx] || GraduationCapIcon;
                        
                        return (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 1.5 + idx * 0.1 }}
                            style={{
                              position: 'absolute',
                              left: `${x}%`,
                              top: `${y}%`,
                              transform: 'translate(-50%, -50%)',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: '0.25rem',
                              pointerEvents: 'none',
                            }}
                          >
                            <div style={{
                              background: 'rgba(139, 92, 246, 0.2)',
                              borderRadius: '50%',
                              width: '2.5rem',
                              height: '2.5rem',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              border: '1px solid rgba(139, 92, 246, 0.4)',
                            }}>
                              <Icon style={{ width: '1.25rem', height: '1.25rem', color: '#a78bfa' }} />
                            </div>
                            <div style={{
                              fontSize: '0.75rem',
                              color: '#cbd5e1',
                              textAlign: 'center',
                              whiteSpace: 'nowrap',
                              fontWeight: 500,
                            }}>
                              {dim.label}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                    
                    {/* 品牌价值指标卡片 */}
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                      gap: '1rem',
                      width: '100%',
                    }}>
                      {brandMetrics.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 2 + idx * 0.1 }}
                            style={{
                              background: `linear-gradient(135deg, ${item.color}15 0%, ${item.color}05 100%)`,
                              border: `1px solid ${item.color}30`,
                              borderRadius: '0.75rem',
                              padding: '1.25rem',
                              textAlign: 'center',
                            }}
                          >
                            <Icon style={{ width: '1.5rem', height: '1.5rem', color: item.color, margin: '0 auto 0.75rem' }} />
                            <div style={{ fontSize: '1.75rem', fontWeight: '600', color: item.color, marginBottom: '0.25rem' }}>
                              {item.value}
                            </div>
                            <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
                              {item.label}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              </div>
            </Container>
          </Box>

          {/* 具体权益部分 */}
          <Box id="benefits" py={80} bg="white">
            <Container size="xl">
              <Group justify="space-between" align="flex-start" mb={64} wrap="wrap">
                <Stack gap="xl" style={{ flex: 1, minWidth: isMobile ? '100%' : 'auto' }}>
                  <Title order={2} size="clamp(1.75rem, 3vw, 2.5rem)" fw={700} c={colors.primary}>
                    {pageContent.benefitsSection.title}
                  </Title>
                  <Box w={96} h={4} bg={colors.secondary} />
                  <Text c="gray.6" maw={800}>
                    {pageContent.benefitsSection.description}
                  </Text>
                </Stack>
                <Button
                  component={Link}
                  to="/professor-platform/benefits"
                  variant="filled"
                  bg={colors.primary}
                  c="white"
                  radius="xl"
                  size="lg"
                  rightSection={<ArrowRight size={20} />}
                  style={{ flexShrink: 0 }}
                >
                  {pageContent.benefitsSection.button}
                </Button>
              </Group>

              <Stack gap="xl">
                {benefits.map((benefit, index) => {
                  const imageFirst = index % 2 === 0;
                  return (
                    <Paper
                      key={benefit.title}
                      p="xl"
                      radius="xl"
                      bg="white"
                      shadow="md"
                      style={{ border: `2px solid ${colors.primary}15` }}
                    >
                      <Grid gutter="xl" align="center">
                        <Grid.Col
                          span={{ base: 12, md: 4 }}
                          order={{ base: 1, md: imageFirst ? 1 : 2 }}
                        >
                          <Box
                            style={{
                              width: '100%',
                              height: isMobile ? '250px' : '300px',
                              borderRadius: '16px',
                              overflow: 'hidden',
                              background: `linear-gradient(135deg, ${colors.primary}08, ${colors.secondary}08)`,
                            }}
                          >
                            <img
                              src={benefitImages[index]}
                              alt={benefit.alt}
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                              }}
                            />
                          </Box>
                        </Grid.Col>
                        <Grid.Col
                          span={{ base: 12, md: 8 }}
                          order={{ base: 2, md: imageFirst ? 2 : 1 }}
                        >
                          <Stack gap="md">
                            <Title order={3} size="xl" fw={700} c={colors.primary}>
                              {benefit.title}
                            </Title>
                            <Text c="gray.6" size="md" lh={index === benefits.length - 1 ? 1.7 : 1.8}>
                              {benefit.description}
                            </Text>
                          </Stack>
                        </Grid.Col>
                      </Grid>
                    </Paper>
                  );
                })}
              </Stack>
            </Container>
          </Box>

          {/* 职业路径部分 */}
          <Box id="career-path" py={80} bg={colors.primary} c="white">
            <Container size="xl">
              <Stack align="center" gap="xl" mb={64}>
                <Title order={2} size="clamp(1.75rem, 3vw, 2.5rem)" fw={700} ta="center" c="white">
                  {pageContent.careerSection.title}
                </Title>
                <Box w={96} h={4} bg={colors.secondary} />
                <Text c="gray.2" ta="center" maw={800}>
                  {pageContent.careerSection.description}
                </Text>
              </Stack>

              {/* 时间线样式的职业路径展示 */}
              <Box
                style={{
                  position: 'relative',
                 
                }}
              >
                {/* 路径卡片 - 阶梯形式 */}
                <Box
                  style={{
                    display: 'flex',
                    flexDirection: isMobile ? 'column' : 'row',
                    justifyContent: 'center',
                    alignItems: isMobile ? 'stretch' : 'flex-end',
                    gap: isMobile ? 'xl' : 'lg',
                    position: 'relative',
                    minHeight: isMobile ? 'auto' : '500px',
                  }}
                >
                  {careerPaths.map((path, index) => {
                    // 阶梯效果：第一个在底部，第二个在中间，第三个在顶部
                    const stepOffset = isMobile ? 0 : index * 80;
                    const stepZIndex = index + 2;
                    
                    return (
                      <Box
                        key={index}
                        style={{
                          position: 'relative',
                          zIndex: stepZIndex,
                          width: isMobile ? '100%' : 'calc(33.333% - 16px)',
                          transform: isMobile ? 'none' : `translateY(-${stepOffset}px)`,
                          transition: 'all 0.3s ease',
                        }}
                      >
                        <Card
                          padding="xl"
                          radius="xl"
                          bg="rgba(255, 255, 255, 0.1)"
                          style={{
                            backdropFilter: 'blur(10px)',
                            border: '2px solid rgba(255, 255, 255, 0.2)',
                            transition: 'all 0.3s ease',
                            height: '100%',
                          }}
                        >
                          <Stack align="center" gap="md">
                            {/* 路径编号和连接点 */}
                            <Box
                              style={{
                                position: 'relative',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              {!isMobile && index > 0 && (
                                <Box
                                  style={{
                                    position: 'absolute',
                                    left: '-60px',
                                    width: '40px',
                                    height: '4px',
                                    background: colors.secondary,
                                  }}
                                />
                              )}
                              <ThemeIcon
                                size={80}
                                radius="xl"
                                bg={colors.secondary}
                                c={colors.primary}
                                style={{
                                  boxShadow: `0 0 20px ${colors.secondary}80`,
                                }}
                              >
                                <Text fw={700} size="2xl">
                                  {path.level}
                                </Text>
                              </ThemeIcon>
                              {!isMobile && index < careerPaths.length - 1 && (
                                <Box
                                  style={{
                                    position: 'absolute',
                                    right: '-60px',
                                    width: '40px',
                                    height: '4px',
                                    background: colors.secondary,
                                  }}
                                />
                              )}
                            </Box>

                            <Title order={3} size="lg" fw={700} ta="center" c="white">
                              {path.title}
                            </Title>
                            <Text ta="center" c="gray.2" size="md" fw={500}>
                              {path.subtitle}
                            </Text>
                            <Box w={64} h={3} bg={colors.secondary} style={{ borderRadius: '999px' }} />
                          </Stack>
                        </Card>
                      </Box>
                    );
                  })}
                </Box>

                {/* 统一按钮 */}
                <Box mt={64} ta="center">
                  <Button
                    size="lg"
                    bg={colors.secondary}
                    c={colors.primary}
                    fw={700}
                    radius="xl"
                    px={48}
                    rightSection={<ArrowRight size={20} />}
                    onClick={() => navigate('/professor-platform/career-path')}
                    style={{
                      boxShadow: `0 8px 24px ${colors.secondary}40`,
                    }}
                  >
                    {pageContent.careerSection.button}
                  </Button>
                </Box>

                <Box mt={48} ta="center">
                  <Text size="lg" c="gray.1" maw={800} mx="auto">
                    {pageContent.careerSection.footerText}
                  </Text>
                </Box>
              </Box>
            </Container>
          </Box>

          {/* 行动召唤部分 */}
          <Box id="join-now" py={80} bg={colors.light}>
            <Container size="xl">
              <Paper
                p={{ base: 'xl', md: 'xl', lg: 64 }}
                radius="xl"
                style={{
                  background: `linear-gradient(to right, ${colors.primary}, ${colors.accent})`,
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <Grid gutter="xl">
                  <Grid.Col span={{ base: 12, lg: 6 }}>
                    <Stack gap="xl" c="white" style={{ justifyContent: 'center', minHeight: 500 }}>
                      <Title order={2} size="clamp(1.75rem, 3vw, 2.5rem)" fw={700} c="white">
                        {pageContent.finalCta.title}
                      </Title>
                      <Text size="lg" c="gray.1" style={{ whiteSpace: 'pre-line' }}>
                        {pageContent.finalCta.description}
                      </Text>

                      <Button
                        size="lg"
                        bg={colors.secondary}
                        c={colors.primary}
                        fw={700}
                        radius="xl"
                        onClick={() => navigate('/contact?type=professor')}
                        style={{ alignSelf: 'flex-start', marginTop: 'var(--mantine-spacing-md)' }}
                      >
                        {pageContent.finalCta.button}
                      </Button>
                    </Stack>
                  </Grid.Col>

                  <Grid.Col span={{ base: 12, lg: 6 }} visibleFrom="lg">
                    <Box
                      style={{
                        position: 'relative',
                        height: '100%',
                        minHeight: 500,
                        borderRadius: 'var(--mantine-radius-md)',
                        overflow: 'hidden',
                      }}
                    >
                      <video
                        style={{
                          position: 'absolute',
                          inset: 0,
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          zIndex: 0,
                        }}
                        autoPlay
                        loop
                        muted
                        playsInline
                        src={jsVideo}
                      />
                      <Box
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: `linear-gradient(to right, ${colors.primary}40, transparent)`,
                          zIndex: 10,
                        }}
                      />
                    </Box>
                  </Grid.Col>
                </Grid>
              </Paper>

              {/* 数据统计 */}
              <SimpleGrid cols={{ base: 2, md: 4 }} spacing="lg" mt={80}>
                <Stack align="center" gap="xs" ref={counterRef}>
                  <Title order={2} size="2.5rem" fw={700} c={colors.primary}>
                    {counters.professors.toLocaleString()}
                  </Title>
                  <Text c="gray.6">{pageContent.finalCta.stats.professors}</Text>
                </Stack>
                <Stack align="center" gap="xs">
                  <Title order={2} size="2.5rem" fw={700} c={colors.primary}>
                    {counters.courses.toLocaleString()}
                  </Title>
                  <Text c="gray.6">{pageContent.finalCta.stats.courses}</Text>
                </Stack>
                <Stack align="center" gap="xs">
                  <Title order={2} size="2.5rem" fw={700} c={colors.primary}>
                    {counters.institutions.toLocaleString()}
                  </Title>
                  <Text c="gray.6">{pageContent.finalCta.stats.institutions}</Text>
                </Stack>
                <Stack align="center" gap="xs">
                  <Title order={2} size="2.5rem" fw={700} c={colors.primary}>
                    {counters.countries.toLocaleString()}
                  </Title>
                  <Text c="gray.6">{pageContent.finalCta.stats.countries}</Text>
                </Stack>
              </SimpleGrid>
            </Container>
          </Box>
        </Box>
      </MantineProvider>
    </Layout>
  );
}

