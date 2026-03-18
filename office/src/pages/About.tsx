import { 
  MantineProvider, 
  Container, 
  Title, 
  Text, 
  Button, 
  BackgroundImage, 
  Grid, 
  Card, 
  Group, 
  ThemeIcon, 
  SimpleGrid,
  Box,
  Stack,
  rem
} from '@mantine/core';
import { 
  ArrowDown, 
  Bank, 
  CheckCircle, 
  MapPin, 
  Book, 
  Flask, 
  Users, 
  Handshake, 
  Target, 
  Globe, 
  Lightbulb, 
  GearSix, 
  Laptop, 
  Flag, 
  RocketLaunch, 
  Trophy, 
  Envelope, 
  Phone, 
  PaperPlaneRight, 
  LinkedinLogo,
  TwitterLogo,
  InstagramLogo,
  YoutubeLogo
} from '@phosphor-icons/react';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Layout } from './Layout';
import '@mantine/core/styles.css';
import niujinImage from '../assets/images/niujin.png';
import nImage from '../assets/images/n.png';
import usImage from '../assets/images/us.png';

export function About() {
  const { t } = useTranslation();

  return (
    <Layout>
      <MantineProvider>
        <Box>
          {/* 顶部横幅 */}
          <Box pos="relative">
            <img 
              src={niujinImage} 
              alt="Oxford"
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
            <Container 
              size="md" 
              pos="absolute"
              inset={0}
              style={{ zIndex: 2, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', color: 'white' }}
            >
                <Box mb="md" style={{ position: 'relative' }}>
                  <Text
                    size="xs"
                    fw={600}
                    style={{
                      textTransform: 'uppercase',
                      letterSpacing: '0.3em',
                      color: 'rgba(255, 255, 255, 0.8)',
                      marginBottom: '1rem',
                      fontSize: '0.875rem'
                    }}
                  >
                    World Corporate University
                  </Text>
                  <Title 
                    order={1} 
                    size="3.5rem" 
                    fw={900}
                    mb="md"
                    c="white"
                    style={{ 
                      letterSpacing: '-0.02em', 
                      lineHeight: 1.2
                    }}
                  >
                    {t('about.hero.title')}
                  </Title>
                  <Box
                    style={{
                      width: '80px',
                      height: '4px',
                      background: 'linear-gradient(90deg, transparent, #ffffff, transparent)',
                      margin: '0 auto',
                      borderRadius: '2px',
                      boxShadow: '0 0 10px rgba(255, 255, 255, 0.5)'
                    }}
                  />
                </Box>
                <Text 
                  size="xl" 
                  fw={400} 
                  mb="xl" 
                  c="white"
                  style={{
                    letterSpacing: '0.05em',
                    lineHeight: 1.8,
                    maxWidth: '600px'
                  }}
                >
                  {t('about.hero.subtitle')}
                </Text>
                <Button 
                  variant="white" 
                  color="dark" 
                  size="lg" 
                  radius="xl"
                  rightSection={<ArrowDown size={18} />}
                  component="a"
                  href="#who-we-are"
                  styles={{
                    root: { 
                      color: '#060d3d', 
                      transition: 'all 0.3s ease',
                      boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2), 0 0 20px rgba(255, 255, 255, 0.3)',
                      ':hover': {
                        transform: 'translateY(-3px)',
                        boxShadow: '0 12px 35px rgba(0, 0, 0, 0.3), 0 0 30px rgba(255, 255, 255, 0.4)'
                      }
                    },
                    label: { fontWeight: 600, letterSpacing: '0.05em' }
                  }}
                >
                  {t('about.hero.cta')}
                </Button>
            </Container>
          </Box>

          <Container size="lg" px={{ base: 'md', md: 'xl' }} style={{ position: 'relative', zIndex: 20 }}>
            {/* 我们是谁 */}
            <Card 
              id="who-we-are"
              shadow="xl" 
              radius="lg" 
              p={{ base: 'lg', md: 50 }} 
              mt={{ base: -40, md: -80 }} 
              mb={80}
              bg="white"
            >
              <Grid gutter={60} align="center">
                <Grid.Col span={{ base: 12, md: 5 }} order={{ base: 2, md: 1 }}>
                  <Group mb="lg" gap="xs">
                    <Bank size={32} color="#060d3d" weight="fill" />
                    <Title order={2} c="#060d3d" style={{ position: 'relative' }}>
                      {t('about.preface.title')}
                      <Box 
                        style={{ 
                          position: 'absolute', 
                          bottom: -8, 
                          left: 0, 
                          width: 60, 
                          height: 3, 
                          background: 'linear-gradient(90deg, #060d3d, #0a1a5c)', 
                          borderRadius: 3 
                        }} 
                      />
                    </Title>
                  </Group>
                  <Text c="gray.7" size="lg" mb="md" lh={1.7} ta="justify">
                    {t('about.preface.description')}
                  </Text>
                  
                  <Group mt={40} gap="xl">
                    {(t('about.preface.features', { returnObjects: true }) as string[]).map((item, index) => (
                      <Group key={index} gap="xs">
                        <CheckCircle size={24} color="#060d3d" weight="fill" />
                        <Text c="gray.7" fw={500}>{item}</Text>
                      </Group>
                    ))}
                  </Group>
                </Grid.Col>
                <Grid.Col span={{ base: 12, md: 7 }} order={{ base: 1, md: 2 }}>
                  <Box style={{ borderRadius: 16, overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
                    <img 
                      src={usImage} 
                      alt={t('about.preface.imageAlt')} 
                      style={{ width: '100%', height: 'auto', display: 'block', transition: 'transform 0.6s ease' }}
                      className="hover-zoom"
                    />
                    <style>{`.hover-zoom:hover { transform: scale(1.05); }`}</style>
                  </Box>
                </Grid.Col>
              </Grid>
            </Card>
          </Container>

          {/* 牛津总部 · 全球枢纽 */}
          <Box py={80} bg="gray.0">
            <Container size="100%" px={{ base: 'md', md: 60 }}>
              <Grid gutter={60} align="center">
                <Grid.Col span={{ base: 12, md: 7 }}>
                  <Box style={{ borderRadius: 16, overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
                    <img 
                      src={nImage} 
                      alt={t('about.oxford.imageAlt')} 
                      style={{ width: '100%', height: 'auto', display: 'block' }}
                    />
                  </Box>
                </Grid.Col>
                <Grid.Col span={{ base: 12, md: 5 }}>
                  <Group mb="lg" gap="xs">
                    <MapPin size={32} color="#060d3d" weight="fill" />
                    <Title order={2} c="#060d3d" style={{ position: 'relative' }}>
                      {t('about.oxford.title')}
                      <Box 
                        style={{ 
                          position: 'absolute', 
                          bottom: -8, 
                          left: 0, 
                          width: 60, 
                          height: 3, 
                          background: 'linear-gradient(90deg, #060d3d, #0a1a5c)', 
                          borderRadius: 3 
                        }} 
                      />
                    </Title>
                  </Group>
                  <Text c="gray.7" size="lg" mb="md" lh={1.7} ta="justify">
                    {t('about.oxford.description1')}
                  </Text>
                  <Text c="gray.7" size="lg" lh={1.7} ta="justify">
                    {t('about.oxford.description2').split('<br />').map((line, i, arr) => (
                      <React.Fragment key={i}>
                        {line}
                        {i < arr.length - 1 && <br />}
                      </React.Fragment>
                    ))}
                  </Text>

                  <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md" mt={40}>
                    {(t('about.oxford.features', { returnObjects: true }) as Array<{ title: string; description: string }>).map((item, index) => {
                      const icons = [Book, Flask, Users, Handshake];
                      const Icon = icons[index];
                      return (
                        <Card key={index} shadow="sm" radius="md" p="md" withBorder className="hover-card">
                          <ThemeIcon size={48} radius="xl" bg="rgba(6, 13, 61, 0.1)" mb="sm">
                            <Icon size={24} color="#060d3d" weight="fill" />
                          </ThemeIcon>
                          <Text fw={600} c="#060d3d" mb={4}>{item.title}</Text>
                          <Text size="sm" c="dimmed">{item.description}</Text>
                        </Card>
                      );
                    })}
                  </SimpleGrid>
                  <style>{`.hover-card { transition: transform 0.3s ease; } .hover-card:hover { transform: translateY(-5px); }`}</style>
                </Grid.Col>
              </Grid>
            </Container>
          </Box>

          {/* 使命与愿景 */}
          <Box py={80} bg="white">
            <Container size="lg">
              <Stack align="center" mb={60}>
                <Title order={2} c="#060d3d" mb="sm">{t('about.mission.title')}</Title>
                <Text c="dimmed" size="lg">{t('about.mission.subtitle')}</Text>
              </Stack>
              
              <SimpleGrid cols={{ base: 1, md: 2 }} spacing={40}>
                <Card padding={40} radius="xl" bg="rgba(6, 13, 61, 0.05)" withBorder style={{ borderColor: 'rgba(6, 13, 61, 0.2)' }} className="hover-card">
                  <Box style={{ position: 'absolute', top: 0, right: 0, width: 160, height: 160, background: 'rgba(6, 13, 61, 0.05)', borderBottomLeftRadius: '100%' }} />
                  <ThemeIcon size={80} radius={80} mb="xl" variant="gradient" gradient={{ from: '#060d3d', to: '#0a1a5c' }} style={{ boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}>
                    <Target size={40} color="white" weight="bold" />
                  </ThemeIcon>
                  <Title order={3} c="#060d3d" mb="md">{t('about.mission.mission.title')}</Title>
                  <Text c="gray.7" size="lg" lh={1.7}>
                    {t('about.mission.mission.description')}
                  </Text>
                </Card>

                <Card padding={40} radius="xl" bg="rgba(6, 13, 61, 0.05)" withBorder style={{ borderColor: 'rgba(6, 13, 61, 0.2)' }} className="hover-card">
                  <Box style={{ position: 'absolute', top: 0, right: 0, width: 160, height: 160, background: 'rgba(6, 13, 61, 0.05)', borderBottomLeftRadius: '100%' }} />
                  <ThemeIcon size={80} radius={80} mb="xl" variant="gradient" gradient={{ from: '#060d3d', to: '#0a1a5c' }} style={{ boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}>
                    <Globe size={40} color="white" weight="bold" />
                  </ThemeIcon>
                  <Title order={3} c="#060d3d" mb="md">{t('about.mission.vision.title')}</Title>
                  <Text c="gray.7" size="lg" lh={1.7}>
                    {t('about.mission.vision.description')}
                  </Text>
                </Card>
              </SimpleGrid>
            </Container>
          </Box>

          {/* 教育理念 */}
          <Box py={80} style={{ background: 'linear-gradient(135deg, #060d3d 0%, #0a1a5c 100%)', position: 'relative', overflow: 'hidden' }}>
            {/* Decorative circles */}
            <Box style={{ position: 'absolute', top: 40, left: 40, width: 160, height: 160, border: '1px solid rgba(255,255,255,0.1)', borderRadius: '50%' }} />
            <Box style={{ position: 'absolute', bottom: 80, right: 80, width: 240, height: 240, border: '1px solid rgba(255,255,255,0.1)', borderRadius: '50%' }} />
            
            <Container size="md" style={{ position: 'relative', zIndex: 10 }}>
              <Stack align="center" mb={60}>
                <Group gap="xs" mb="sm">
                  <Lightbulb size={32} color="#1a2a6d" weight="fill" />
                  <Title order={2} c="white">{t('about.philosophy.title')}</Title>
                </Group>
                <Text c="white" opacity={0.9} size="xl" ta="justify" lh={1.7}>
                  {t('about.philosophy.description').split('<br />').map((line, i, arr) => (
                    <React.Fragment key={i}>
                      {line}
                      {i < arr.length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </Text>
              </Stack>

              <SimpleGrid cols={{ base: 1, md: 3 }} spacing="lg">
                {(t('about.philosophy.pillars', { returnObjects: true }) as Array<{ title: string; description: string }>).map((item, index) => {
                  const icons = [GearSix, Laptop, Flag];
                  const Icon = icons[index];
                  return (
                    <Card key={index} bg="rgba(255,255,255,0.1)" radius="lg" p="xl" style={{ backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)' }} className="hover-card">
                      <ThemeIcon size={64} radius={64} bg="rgba(255,255,255,0.2)" mx="auto" mb="lg" style={{ display: 'flex' }}>
                        <Icon size={32} color="white" weight="fill" />
                      </ThemeIcon>
                      <Title order={3} size="h4" c="white" ta="center" mb="sm">{item.title}</Title>
                      <Text c="white" opacity={0.8} ta="center" lh={1.6}>{item.description}</Text>
                    </Card>
                  );
                })}
              </SimpleGrid>
            </Container>
          </Box>


          {/* 联系我们 */}
          <Box py={80} bg="white">
            <Container size="lg">
              <Card bg="rgba(6, 13, 61, 0.05)" radius={30} p={{ base: 'xl', md: 60 }} shadow="xl">
                <Stack align="center" mb={50}>
                  <Title order={2} c="#060d3d" mb="sm">{t('about.contact.title')}</Title>
                  <Text c="gray.6">{t('about.contact.subtitle')}</Text>
                </Stack>

                <SimpleGrid cols={{ base: 1, md: 3 }} spacing="lg" mb={50}>
                  {(t('about.contact.items', { returnObjects: true }) as Array<{ title: string; content: string }>).map((item, index) => {
                    const icons = [MapPin, Envelope, Phone];
                    const Icon = icons[index];
                    return (
                      <Card key={index} bg="white" radius="lg" p="lg" shadow="sm" ta="center" className="hover-card">
                        <ThemeIcon size={56} radius={56} bg="rgba(6, 13, 61, 0.1)" mx="auto" mb="md">
                          <Icon size={24} color="#060d3d" weight="fill" />
                        </ThemeIcon>
                        <Text fw={600} c="#060d3d" mb="xs">{item.title}</Text>
                        <Text size="sm" c="gray.6">{item.content}</Text>
                      </Card>
                    );
                  })}
                </SimpleGrid>

                <Box ta="center">
                  <Button 
                    size="xl" 
                    radius="xl" 
                    bg="#060d3d" 
                    c="white" 
                    rightSection={<PaperPlaneRight weight="fill" />}
                    style={{ boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                    className="hover-zoom"
                  >
                    {t('about.contact.button')}
                  </Button>
                </Box>
              </Card>
            </Container>
          </Box>

        </Box>
      </MantineProvider>
    </Layout>
  );
}
