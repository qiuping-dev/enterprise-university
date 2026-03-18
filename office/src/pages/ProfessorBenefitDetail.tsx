import { useNavigate } from 'react-router-dom';
import {
  MantineProvider,
  Container,
  Title,
  Text,
  Button,
  Box,
  Stack,
  Group,
  ThemeIcon,
  Paper,
  SimpleGrid,
  Table,
} from '@mantine/core';
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  Clock,
  Globe,
  User,
  Handshake,
  Book,
} from '@phosphor-icons/react';
import { useMediaQuery } from '@mantine/hooks';
import { useTranslation } from 'react-i18next';
import { Layout } from './Layout';
import '@mantine/core/styles.css';

const colors = {
  primary: '#0F3460',
  secondary: '#E9B384',
  accent: '#1A508B',
  dark: '#0A1929',
  light: '#F8F9FA',
};

type IconKey =
  | 'arrowRight'
  | 'graduationCap'
  | 'handshake'
  | 'book'
  | 'clock'
  | 'globe'
  | 'user';

type HighlightItem = {
  title: string;
  desc: string;
};

type TableRow = {
  you: string;
  wcu: string;
};

type ProcessItem = {
  step: string;
  title: string;
  desc: string;
};

type FeatureItem = {
  icon: IconKey;
  title: string;
  desc: string;
};

type FeatureWithDetails = FeatureItem & {
  details: string;
};

type RevenueType = FeatureWithDetails;

type BenefitBase = {
  kind:
    | 'visibility'
    | 'coursePublishing'
    | 'researchIntegration'
    | 'valueReturn'
    | 'flexibleTeaching';
  title: string;
  description: string;
  overview: string;
};

type VisibilityBenefit = BenefitBase & {
  kind: 'visibility';
  features: string[];
  highlights: HighlightItem[];
};

type CoursePublishingBenefit = BenefitBase & {
  kind: 'coursePublishing';
  table: TableRow[];
  process: ProcessItem[];
  summary: string;
};

type ResearchIntegrationBenefit = BenefitBase & {
  kind: 'researchIntegration';
  features: FeatureItem[];
  benefits: string[];
  summary: string;
};

type ValueReturnBenefit = BenefitBase & {
  kind: 'valueReturn';
  revenueTypes: RevenueType[];
  summary: string;
};

type FlexibleTeachingBenefit = BenefitBase & {
  kind: 'flexibleTeaching';
  features: FeatureWithDetails[];
  benefits: string[];
  summary: string;
};

type BenefitDetail =
  | VisibilityBenefit
  | CoursePublishingBenefit
  | ResearchIntegrationBenefit
  | ValueReturnBenefit
  | FlexibleTeachingBenefit;

type ProfessorBenefitDetailPageContent = {
  hero: {
    backButton: string;
    title: string;
    subtitle: string;
    joinButton: string;
  };
  benefits: BenefitDetail[];
  sections: {
    coreBenefits: string;
    highlights: string;
    collaborationFlow: string;
    detailedProcess: string;
    cooperationModels: string;
    coreAdvantages: string;
    valueReturnTypes: string;
    coreFunctions: string;
    tableYouProvide: string;
    tableWcuSupport: string;
  };
  cta: {
    title: string;
    description: string;
    button: string;
  };
};

const benefitImages: Record<BenefitDetail['kind'], string> = {
  visibility:
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&h=600&fit=crop&q=80',
  coursePublishing:
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop&q=80',
  researchIntegration:
    'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=600&fit=crop&q=80',
  valueReturn:
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop&q=80',
  flexibleTeaching:
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=600&fit=crop&q=80',
};

const iconMap = {
  arrowRight: ArrowRight,
  graduationCap: GraduationCap,
  handshake: Handshake,
  book: Book,
  clock: Clock,
  globe: Globe,
  user: User,
} as const;

export function ProfessorBenefitDetail() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isMobile = useMediaQuery('(max-width: 768px)');
  const pageContent = t('pages.professorBenefitDetail', {
    returnObjects: true,
  }) as unknown as ProfessorBenefitDetailPageContent;

  const renderSummary = (summary: string) => (
    <Paper
      p="lg"
      radius="md"
      mt="xl"
      style={{ backgroundColor: `${colors.secondary}1A` }}
    >
      <Text c={colors.primary} fw={600} size="lg" ta="center">
        {summary}
      </Text>
    </Paper>
  );

  const renderBenefitDetails = (benefit: BenefitDetail) => {
    switch (benefit.kind) {
      case 'visibility':
        return (
          <>
            <Title order={3} size="xl" fw={700} c={colors.primary} mb="lg">
              {pageContent.sections.coreBenefits}
            </Title>
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="xl" mb="xl">
              {benefit.features.map((feature, idx) => (
                <Paper key={idx} p="lg" radius="md" shadow="sm" bg="white">
                  <Group gap="md" align="flex-start">
                    <ThemeIcon size={40} radius="xl" color={colors.primary} variant="light">
                      <ArrowRight size={20} weight="bold" />
                    </ThemeIcon>
                    <Text c="gray.7" style={{ flex: 1 }}>
                      {feature}
                    </Text>
                  </Group>
                </Paper>
              ))}
            </SimpleGrid>

            <Title order={3} size="xl" fw={700} c={colors.primary} mb="lg">
              {pageContent.sections.highlights}
            </Title>
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="xl">
              {benefit.highlights.map((highlight, idx) => (
                <Paper key={idx} p="lg" radius="md" shadow="sm" bg="gray.0">
                  <Stack gap="sm">
                    <Text fw={600} size="lg" c={colors.primary}>
                      {highlight.title}
                    </Text>
                    <Text c="gray.6">{highlight.desc}</Text>
                  </Stack>
                </Paper>
              ))}
            </SimpleGrid>
          </>
        );

      case 'coursePublishing':
        return (
          <>
            <Title order={3} size="xl" fw={700} c={colors.primary} mb="lg">
              {pageContent.sections.collaborationFlow}
            </Title>
            <Table mb="xl">
              <Table.Thead>
                <Table.Tr bg={colors.primary}>
                  <Table.Th c="white">{pageContent.sections.tableYouProvide}</Table.Th>
                  <Table.Th c="white">{pageContent.sections.tableWcuSupport}</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {benefit.table.map((row, idx) => (
                  <Table.Tr key={idx}>
                    <Table.Td>{row.you}</Table.Td>
                    <Table.Td>{row.wcu}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>

            <Title order={3} size="xl" fw={700} c={colors.primary} mb="lg">
              {pageContent.sections.detailedProcess}
            </Title>
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="xl">
              {benefit.process.map((item, idx) => (
                <Paper key={idx} p="lg" radius="md" shadow="sm" bg="gray.0">
                  <Group gap="md" align="flex-start">
                    <ThemeIcon size={48} radius="xl" bg={colors.secondary} c={colors.primary}>
                      <Text fw={700} size="lg">
                        {item.step}
                      </Text>
                    </ThemeIcon>
                    <Stack gap="xs" style={{ flex: 1 }}>
                      <Text fw={600} size="lg" c={colors.primary}>
                        {item.title}
                      </Text>
                      <Text c="gray.6">{item.desc}</Text>
                    </Stack>
                  </Group>
                </Paper>
              ))}
            </SimpleGrid>

            {renderSummary(benefit.summary)}
          </>
        );

      case 'researchIntegration':
        return (
          <>
            <Title order={3} size="xl" fw={700} c={colors.primary} mb="lg">
              {pageContent.sections.cooperationModels}
            </Title>
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="xl" mb="xl">
              {benefit.features.map((item, idx) => {
                const ItemIcon = iconMap[item.icon];
                return (
                  <Paper key={idx} p="lg" radius="md" shadow="sm" bg="white">
                    <Stack gap="md">
                      <Group gap="md">
                        <ThemeIcon size={48} radius="xl" color={colors.primary} variant="light">
                          <ItemIcon size={24} weight="bold" />
                        </ThemeIcon>
                        <Text fw={600} size="lg" c={colors.primary}>
                          {item.title}
                        </Text>
                      </Group>
                      <Text c="gray.6">{item.desc}</Text>
                    </Stack>
                  </Paper>
                );
              })}
            </SimpleGrid>

            <Title order={3} size="xl" fw={700} c={colors.primary} mb="lg">
              {pageContent.sections.coreAdvantages}
            </Title>
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
              {benefit.benefits.map((item, idx) => (
                <Paper key={idx} p="md" radius="md" bg="gray.0">
                  <Group gap="md">
                    <ThemeIcon size={32} radius="xl" color={colors.primary} variant="light">
                      <ArrowRight size={18} weight="bold" />
                    </ThemeIcon>
                    <Text c="gray.7">{item}</Text>
                  </Group>
                </Paper>
              ))}
            </SimpleGrid>

            {renderSummary(benefit.summary)}
          </>
        );

      case 'valueReturn':
        return (
          <>
            <Title order={3} size="xl" fw={700} c={colors.primary} mb="lg">
              {pageContent.sections.valueReturnTypes}
            </Title>
            <SimpleGrid cols={1} spacing="xl">
              {benefit.revenueTypes.map((item, idx) => {
                const ItemIcon = iconMap[item.icon];
                return (
                  <Paper key={idx} p="lg" radius="md" shadow="sm" bg="gray.0">
                    <Group gap="lg" align="flex-start" wrap={isMobile ? 'wrap' : 'nowrap'}>
                      <ThemeIcon size={64} radius="xl" color={colors.primary} variant="light">
                        <ItemIcon size={32} weight="bold" />
                      </ThemeIcon>
                      <Stack gap="xs" style={{ flex: 1 }}>
                        <Text fw={600} size="lg" c={colors.primary}>
                          {item.title}
                        </Text>
                        <Text c="gray.6" fw={500}>
                          {item.desc}
                        </Text>
                        <Text c="gray.6" size="sm" mt="xs">
                          {item.details}
                        </Text>
                      </Stack>
                    </Group>
                  </Paper>
                );
              })}
            </SimpleGrid>

            {renderSummary(benefit.summary)}
          </>
        );

      case 'flexibleTeaching':
        return (
          <>
            <Title order={3} size="xl" fw={700} c={colors.primary} mb="lg">
              {pageContent.sections.coreFunctions}
            </Title>
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="xl" mb="xl">
              {benefit.features.map((item, idx) => {
                const ItemIcon = iconMap[item.icon];
                return (
                  <Paper key={idx} p="lg" radius="md" shadow="sm" bg="white">
                    <Stack gap="md">
                      <Group gap="md">
                        <ThemeIcon size={48} radius="xl" color={colors.primary} variant="light">
                          <ItemIcon size={24} weight="bold" />
                        </ThemeIcon>
                        <Text fw={600} size="lg" c={colors.primary}>
                          {item.title}
                        </Text>
                      </Group>
                      <Text c="gray.6" lh={1.7}>
                        {item.desc}
                      </Text>
                      <Paper p="sm" radius="md" bg="gray.0">
                        <Text c={colors.primary} fw={500} size="sm">
                          {item.details}
                        </Text>
                      </Paper>
                    </Stack>
                  </Paper>
                );
              })}
            </SimpleGrid>

            <Title order={3} size="xl" fw={700} c={colors.primary} mb="lg">
              {pageContent.sections.coreAdvantages}
            </Title>
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
              {benefit.benefits.map((item, idx) => (
                <Paper key={idx} p="md" radius="md" bg="gray.0">
                  <Group gap="md">
                    <ThemeIcon size={32} radius="xl" color={colors.primary} variant="light">
                      <ArrowRight size={18} weight="bold" />
                    </ThemeIcon>
                    <Text c="gray.7">{item}</Text>
                  </Group>
                </Paper>
              ))}
            </SimpleGrid>

            {renderSummary(benefit.summary)}
          </>
        );
    }
  };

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
                  onClick={() => navigate('/professor-platform#benefits')}
                  style={{ alignSelf: 'flex-start' }}
                >
                  {pageContent.hero.backButton}
                </Button>

                <Stack gap="md" maw={900}>
                  <Title order={1} size="clamp(2rem, 4vw, 3.5rem)" fw={700} c="white">
                    {pageContent.hero.title}
                  </Title>
                  <Text size="xl" c="gray.1" maw={700}>
                    {pageContent.hero.subtitle}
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
                    style={{ alignSelf: 'flex-start' }}
                  >
                    {pageContent.hero.joinButton}
                  </Button>
                </Stack>
              </Stack>
            </Container>
          </Box>

          {/* Content Section */}
          <Box py={80} bg="white">
            <Container size="xl">
              <Stack gap={80}>
                {pageContent.benefits.map((benefit) => {
                  return (
                    <Box key={benefit.kind}>
                      {/* Benefit Header */}
                      <Group gap="xl" align="flex-start" wrap={isMobile ? 'wrap' : 'nowrap'} mb="xl">
                        <Box
                          style={{
                            width: isMobile ? '100%' : '400px',
                            height: isMobile ? '250px' : '300px',
                            borderRadius: '16px',
                            overflow: 'hidden',
                            flexShrink: 0,
                            boxShadow: `0 8px 24px ${colors.secondary}40`,
                          }}
                        >
                          <img
                            src={benefitImages[benefit.kind]}
                            alt={benefit.title}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                            }}
                          />
                        </Box>
                        <Stack gap="sm" style={{ flex: 1 }}>
                          <Title order={2} size="clamp(1.5rem, 3vw, 2.5rem)" fw={700} c={colors.primary}>
                            {benefit.title}
                          </Title>
                          <Text size="lg" c="gray.6">
                            {benefit.description}
                          </Text>
                        </Stack>
                      </Group>

                      {/* Overview */}
                      <Paper p="lg" radius="md" bg="gray.0" mb="xl">
                        <Text size="md" c="gray.7" lh={1.8}>
                          {benefit.overview}
                        </Text>
                      </Paper>

                      {renderBenefitDetails(benefit)}
                    </Box>
                  );
                })}
              </Stack>
            </Container>
          </Box>

          {/* CTA Section */}
          <Box py={80} bg={colors.light}>
            <Container size="xl">
              <Paper
                p={{ base: 'xl', md: 64 }}
                radius="xl"
                style={{
                  background: `linear-gradient(135deg, ${colors.primary}, ${colors.accent})`,
                  textAlign: 'center',
                }}
              >
                <Stack gap="xl" align="center" c="white">
                  <Title order={2} size="clamp(1.75rem, 3vw, 2.5rem)" fw={700} c="white">
                    {pageContent.cta.title}
                  </Title>
                  <Text size="lg" c="gray.1" maw={600} fw={500}>
                    {pageContent.cta.description}
                  </Text>
                  <Button
                    size="lg"
                    bg={colors.secondary}
                    c={colors.primary}
                    fw={700}
                    radius="xl"
                    px={48}
                    onClick={() => navigate('/professor-platform#join-now')}
                    rightSection={<ArrowRight size={20} />}
                    style={{
                      boxShadow: `0 8px 24px ${colors.secondary}40`,
                    }}
                  >
                    {pageContent.cta.button}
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
