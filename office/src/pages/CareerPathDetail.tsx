import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  MantineProvider,
  Container,
  Title,
  Text,
  Button,
  Card,
  Box,
  Stack,
  Group,
  ThemeIcon,
  Paper,
  SimpleGrid,
} from '@mantine/core';
import { ArrowLeft, Check, ArrowRight } from '@phosphor-icons/react';
import { useMediaQuery } from '@mantine/hooks';
import { Layout } from './Layout';
import '@mantine/core/styles.css';

const colors = {
  primary: '#0F3460',
  secondary: '#E9B384',
  accent: '#1A508B',
  dark: '#0A1929',
  light: '#F8F9FA',
};

export function CareerPathDetail() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width: 768px)');

  const content = useMemo(
    () =>
      t('pages.careerPathDetail', {
        returnObjects: true,
      }) as {
        backToCareerPath: string;
        hero: {
          title: string;
          description: string;
          joinButton: string;
        };
        paths: Array<{
          level: string;
          title: string;
          subtitle: string;
          description: string;
          features: string[];
          details: {
            overview: string;
            requirements: string[];
            benefits: string[];
            growth: string;
          };
        }>;
        sections: {
          requirements: string;
          benefits: string;
          growth: string;
        };
        cta: {
          title: string;
          description: string;
          button: string;
        };
      },
    [i18n.resolvedLanguage, t],
  );

  const careerPathDetails = content.paths;

  return (
    <Layout>
      <MantineProvider>
        <Box style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
          {/* Hero Section */}
          <Box py={80} bg={colors.primary} c="white">
            <Container size="xl">
              <Stack gap="xl">
                <Button
                  variant="subtle"
                  c="white"
                  leftSection={<ArrowLeft size={20} />}
                  onClick={() => navigate('/professor-platform#career-path')}
                  style={{ alignSelf: 'flex-start' }}
                >
                  {content.backToCareerPath}
                </Button>

                <Stack gap="md" align="flex-start" maw={900}>
                  <Title order={1} size="clamp(2rem, 4vw, 3.5rem)" fw={700} c="white">
                    {content.hero.title}
                  </Title>
                  <Text size="xl" c="gray.1" maw={700}>
                    {content.hero.description}
                  </Text>

                  <Button
                    size="lg"
                    bg={colors.secondary}
                    c={colors.primary}
                    fw={700}
                    radius="xl"
                    onClick={() => navigate('/professor-platform#join-now')}
                    rightSection={<ArrowRight size={20} />}
                    mt="md"
                  >
                    {content.hero.joinButton}
                  </Button>
                </Stack>
              </Stack>
            </Container>
          </Box>

          {/* Career Paths Timeline */}
          <Box py={80} bg={colors.light}>
            <Container size="xl">
              <Stack gap={80}>
                {careerPathDetails.map((path, index) => (
                  <Box key={path.slug} style={{ position: 'relative' }}>
                    {/* 连接线 */}
                    {index < careerPathDetails.length - 1 && (
                      <Box
                        style={{
                          display: isMobile ? 'none' : 'block',
                          position: 'absolute',
                          top: '120px',
                          left: '50%',
                          width: '4px',
                          height: '80px',
                          background: `linear-gradient(to bottom, ${colors.secondary}, ${colors.secondary}80)`,
                          transform: 'translateX(-50%)',
                          zIndex: 1,
                        }}
                      />
                    )}

                    <Paper
                      p="xl"
                      radius="xl"
                      shadow="lg"
                      bg="white"
                      style={{
                        position: 'relative',
                        zIndex: 2,
                        border: `2px solid ${colors.secondary}20`,
                      }}
                    >
                      <Stack gap="xl">
                        {/* Header */}
                        <Group gap="xl" align="flex-start" wrap={isMobile ? 'wrap' : 'nowrap'}>
                          <ThemeIcon
                            size={100}
                            radius="xl"
                            bg={colors.secondary}
                            c={colors.primary}
                            style={{
                              boxShadow: `0 8px 24px ${colors.secondary}40`,
                              flexShrink: 0,
                            }}
                          >
                            <Text fw={700} size="3xl">
                              {path.level}
                            </Text>
                          </ThemeIcon>
                          <Stack gap="xs" style={{ flex: 1 }}>
                            <Title order={2} size="clamp(1.5rem, 3vw, 2.5rem)" fw={700} c={colors.primary}>
                              {path.title}
                            </Title>
                            <Text size="xl" c={colors.secondary} fw={600}>
                              {path.subtitle}
                            </Text>
                            <Text size="lg" c="gray.7" mt="sm">
                              {path.description}
                            </Text>
                          </Stack>
                        </Group>

                        {/* Overview */}
                        <Box
                          p="lg"
                          style={{
                            background: `linear-gradient(135deg, ${colors.primary}08, ${colors.accent}08)`,
                            borderRadius: '12px',
                            border: `1px solid ${colors.primary}15`,
                          }}
                        >
                          <Text size="lg" c="gray.7" lh={1.8}>
                            {path.details.overview}
                          </Text>
                        </Box>

                        {/* Requirements and Benefits Grid */}
                        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="xl">
                          {/* Requirements */}
                          <Card p="lg" radius="md" bg={colors.light} style={{ height: '100%' }}>
                            <Stack gap="md">
                              <Title order={3} size="xl" fw={700} c={colors.primary}>
                                {content.sections.requirements}
                              </Title>
                              <Stack gap="sm">
                                {path.details.requirements.map((req, idx) => (
                                  <Group key={idx} gap="md" align="flex-start">
                                    <ThemeIcon
                                      size={28}
                                      radius="xl"
                                      bg={colors.secondary}
                                      c={colors.primary}
                                      variant="light"
                                    >
                                      <Check size={18} weight="bold" />
                                    </ThemeIcon>
                                    <Text c="gray.7" style={{ flex: 1 }} size="sm">
                                      {req}
                                    </Text>
                                  </Group>
                                ))}
                              </Stack>
                            </Stack>
                          </Card>

                          {/* Benefits */}
                          <Card p="lg" radius="md" bg={colors.light} style={{ height: '100%' }}>
                            <Stack gap="md">
                              <Title order={3} size="xl" fw={700} c={colors.primary}>
                                {content.sections.benefits}
                              </Title>
                              <Stack gap="sm">
                                {path.details.benefits.map((benefit, idx) => (
                                  <Group key={idx} gap="md" align="flex-start">
                                    <ThemeIcon
                                      size={28}
                                      radius="xl"
                                      bg={colors.secondary}
                                      c={colors.primary}
                                      variant="light"
                                    >
                                      <Check size={18} weight="bold" />
                                    </ThemeIcon>
                                    <Text c="gray.7" style={{ flex: 1 }} size="sm">
                                      {benefit}
                                    </Text>
                                  </Group>
                                ))}
                              </Stack>
                            </Stack>
                          </Card>
                        </SimpleGrid>

                        {/* Growth Path */}
                        <Box
                          p="lg"
                          style={{
                            background: `linear-gradient(135deg, ${colors.secondary}15, ${colors.secondary}08)`,
                            borderRadius: '12px',
                            border: `1px solid ${colors.secondary}30`,
                          }}
                        >
                          <Stack gap="sm">
                            <Title order={3} size="lg" fw={700} c={colors.primary}>
                              {content.sections.growth}
                            </Title>
                            <Text size="md" c="gray.7" lh={1.8}>
                              {path.details.growth}
                            </Text>
                          </Stack>
                        </Box>
                      </Stack>
                    </Paper>
                  </Box>
                ))}
              </Stack>
            </Container>
          </Box>

          {/* CTA Section */}
          <Box py={80} bg={colors.primary} c="white">
            <Container size="xl">
              <Paper
                p={{ base: 'xl', md: 64 }}
                radius="xl"
                style={{
                  background: `linear-gradient(135deg, ${colors.secondary}, ${colors.secondary}dd)`,
                  textAlign: 'center',
                }}
              >
                <Stack gap="xl" align="center" c={colors.primary}>
                  <Title order={2} size="clamp(1.75rem, 3vw, 2.5rem)" fw={700} c={colors.primary}>
                    {content.cta.title}
                  </Title>
                  <Text size="lg" c={colors.dark} maw={600} fw={500}>
                    {content.cta.description}
                  </Text>
                  <Button
                    size="lg"
                    bg={colors.primary}
                    c="white"
                    fw={700}
                    radius="xl"
                    px={48}
                    onClick={() => navigate('/professor-platform#join-now')}
                    rightSection={<ArrowRight size={20} />}
                    style={{
                      boxShadow: `0 8px 24px ${colors.primary}40`,
                    }}
                  >
                    {content.cta.button}
                  </Button>
                </Stack>
              </Paper>
            </Container>
          </Box>
        </Box>
      </MantineProvider>
    </Layout>
  );
}
