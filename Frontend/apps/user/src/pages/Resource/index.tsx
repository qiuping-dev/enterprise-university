import { useState, useEffect } from 'react';
import {
  Container,
  Text,
  Badge,
  Stack,
  Title,
  ScrollArea,
  Box,
  SimpleGrid,
  AspectRatio,
  Image,
  Overlay,
  Tabs,
  Center,
  Loader,
  Pagination,
  Group
} from '@mantine/core';
import { useNavigate } from 'react-router-dom';
import { notifications } from '@mantine/notifications';
import { 
  type Video,
  getResourceVideos,
  getLectureVideos,
  getKnowledgeShareVideos
} from '../../api/video';
import { VideoCard } from './components/VideoCard';

interface Course {
  id: number;
  type: 'Series' | 'Class';
  episodes?: number;
  duration?: string;
  category: string;
  title: string;
  instructor: string;
  image: string;
  gradient: string;
  isNew: boolean;
}

export function ResourceLibrary() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string | null>('all');
  
  // 数据状态
  const [loading, setLoading] = useState(false);
  const [videos, setVideos] = useState<(Video & { teacherId?: number; teacherName?: string })[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(12);

  const courses: Course[] = [
    {
      id: 1,
      type: 'Series',
      episodes: 11,
      category: '沟通交流',
      title: '财务健康管理',
      instructor: 'Ramit Sethi 主讲',
      image: 'https://images.unsplash.com/photo-1758518727888-ffa196002e59?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
      gradient: 'from-pink-300 via-orange-200 to-green-200',
      isNew: true,
    },
    {
      id: 2,
      type: 'Series',
      episodes: 3,
      category: '健康福祉',
      title: 'Peter Attia 博士',
      instructor: '更长久、更美好生活的科学',
      image: 'https://images.unsplash.com/photo-1634219325274-53add2ddd28b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
      gradient: 'from-slate-100 to-slate-200',
      isNew: true,
    },
    {
      id: 3,
      type: 'Class',
      duration: '1小时25分',
      category: '个人成长',
      title: '工作中的AI战略',
      instructor: 'Amy Webb 与 Nichol Bradford、Conor Grennan',
      image: 'https://images.unsplash.com/photo-1758518732175-5d608ba3abdf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
      gradient: 'from-blue-200 via-purple-200 to-pink-200',
      isNew: true,
    },
    {
      id: 4,
      type: 'Series',
      episodes: 8,
      category: '领导力',
      title: '谈判精通课程',
      instructor: 'Chris Voss 主讲',
      image: 'https://images.unsplash.com/photo-1737574821698-862e77f044c1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
      gradient: 'from-orange-400 via-red-400 to-orange-500',
      isNew: true,
    },
    {
      id: 5,
      type: 'Class',
      duration: '45分钟',
      category: '生产力提升',
      title: '时间管理秘诀',
      instructor: 'Laura Vanderkam 主讲',
      image: 'https://images.unsplash.com/photo-1425421669292-0c3da3b8f529?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
      gradient: 'from-slate-400 via-blue-500 to-slate-600',
      isNew: true,
    },
    {
      id: 6,
      type: 'Series',
      episodes: 12,
      category: '创意创新',
      title: '设计思维方法论',
      instructor: 'Tim Brown 主讲',
      image: 'https://images.unsplash.com/photo-1589114207353-1fc98a11070b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
      gradient: 'from-amber-200 via-orange-300 to-brown-400',
      isNew: false,
    },
    {
      id: 7,
      type: 'Series',
      episodes: 10,
      category: '领导力',
      title: '创新领导力',
      instructor: '顶尖企业家分享',
      image: 'https://images.unsplash.com/photo-1758518727888-ffa196002e59?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
      gradient: 'from-purple-300 via-blue-300 to-indigo-400',
      isNew: false,
    },
    {
      id: 8,
      type: 'Class',
      duration: '2小时',
      category: '沟通交流',
      title: '公众演讲技巧',
      instructor: '专业演讲教练',
      image: 'https://images.unsplash.com/photo-1634219325274-53add2ddd28b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
      gradient: 'from-green-300 via-emerald-300 to-teal-400',
      isNew: false,
    },
    {
      id: 9,
      type: 'Series',
      episodes: 6,
      category: '个人成长',
      title: '情绪智能管理',
      instructor: '心理学专家',
      image: 'https://images.unsplash.com/photo-1758518732175-5d608ba3abdf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800',
      gradient: 'from-rose-300 via-pink-300 to-fuchsia-400',
      isNew: false,
    },
  ];

  // 当标签页变化时重置到第一页
  useEffect(() => {
    if (activeTab) {
      setPage(1);
    }
  }, [activeTab]);

  // 加载视频数据
  useEffect(() => {
    const loadVideos = async () => {
      if (activeTab !== 'all' && activeTab !== 'lecture' && activeTab !== 'knowledge') {
        return;
      }

      try {
        setLoading(true);
        let result;
        
        switch (activeTab) {
          case 'lecture':
            result = await getLectureVideos(page, pageSize);
            break;
          case 'knowledge':
            result = await getKnowledgeShareVideos(page, pageSize);
            break;
          case 'all':
          default:
            result = await getResourceVideos(page, pageSize, undefined, undefined, 'published');
            break;
        }
        
        setVideos(result.list);
        setTotal(result.total);
      } catch (error: any) {
        // 加载视频列表失败，静默处理
        notifications.show({
          title: '加载失败',
          message: error.message || '加载视频列表失败，请稍后重试',
          color: 'red',
        });
        setVideos([]);
        setTotal(0);
      } finally {
        setLoading(false);
      }
    };

    loadVideos();
  }, [activeTab, page, pageSize]);

  const handleVideoCardClick = (videoId: number) => {
    navigate(`/videos/${videoId}`);
  };

  const handleEnterpriseClick = (enterpriseId?: number) => {
    if (enterpriseId) {
      navigate(`/courses/${enterpriseId}`);
    }
  };

  const handleTeacherClick = () => {
    // TODO: 跳转到教师主页（如果有）
    // 跳转到教师主页
  };

  return (
      <Box className="h-full flex flex-col overflow-hidden">
      <Container size="xl" py="xl" className="flex-1 flex flex-col min-h-0 w-full">
        <Title order={1} mb="xl" c="dark">资源库</Title>

        {/* 标签页切换 */}
        <Tabs value={activeTab} onChange={setActiveTab} mb="xl">
          <Tabs.List>
            <Tabs.Tab value="all">全部</Tabs.Tab>
            <Tabs.Tab value="lecture">专题讲座</Tabs.Tab>
            <Tabs.Tab value="knowledge">知识分享</Tabs.Tab>
          </Tabs.List>
        </Tabs>

        {/* 内容展示区域 */}
        <Box className="flex-1 min-h-0 flex flex-col">
          <ScrollArea className="flex-1" type="auto" offsetScrollbars>
            {activeTab === 'all' || activeTab === 'lecture' || activeTab === 'knowledge' ? (
              // 视频展示
              loading ? (
                <Center h={400}>
                  <Loader size="lg" />
                </Center>
              ) : videos.length === 0 ? (
                <Center h={400}>
                  <Text c="dimmed">暂无视频资源</Text>
                </Center>
              ) : (
                <>
                  <SimpleGrid cols={{ base: 1, sm: 2, lg: 3, xl: 4 }} spacing="lg" pb="xl">
                    {videos.map((video) => (
                      <VideoCard
                        key={video.id}
                        video={video}
                        onCardClick={() => handleVideoCardClick(video.id)}
                        onEnterpriseClick={() => handleEnterpriseClick(video.enterpriseId)}
                        onTeacherClick={() => handleTeacherClick()}
                      />
                    ))}
                  </SimpleGrid>
                  
                  {/* 分页组件 */}
                  {total > pageSize && (
                    <Group justify="center" mt="xl" pb="xl">
                      <Pagination
                        value={page}
                        onChange={setPage}
                        total={Math.ceil(total / pageSize)}
                        size="md"
                        radius="md"
                      />
                    </Group>
                  )}
                </>
              )
            ) : (
              // 课程展示（保留原有功能）
              <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg" pb="xl">
                {courses.map((course) => (
                  <Box key={course.id} className="group cursor-pointer">
                    {/* Course Image */}
                    <AspectRatio ratio={4 / 3} pos="relative" mb="sm" style={{ borderRadius: '16px', overflow: 'hidden' }}>
                       <Box className={`absolute inset-0 bg-linear-to-br ${course.gradient} opacity-80`} />
                       <Image
                          src={course.image}
                          alt={course.title}
                          fit="cover"
                          h="100%"
                          w="100%"
                          style={{ mixBlendMode: 'overlay' }}
                        />

                    {/* New Badge */}
                    {course.isNew && (
                      <Badge
                        color="red"
                        pos="absolute"
                        top={16}
                        right={16}
                        w="60px"
                      >
                        新课程
                      </Badge>
                    )}

                      {/* Hover Overlay */}
                      <Overlay color="#000" opacity={0} className="group-hover:opacity-20 transition-opacity duration-300" />
                    </AspectRatio>

                    {/* Course Info */}
                    <Stack gap={4}>
                      <Text size="xs" c="dimmed">
                        {course.type === 'Series' ? '系列课程' : '单节课程'} • {course.episodes ? `${course.episodes}集` : course.duration} • {course.category}
                      </Text>
                      <Title order={3} size="h4" className="group-hover:text-blue-600 transition-colors">
                        {course.title}
                      </Title>
                      <Text size="sm" c="dimmed">
                        {course.instructor}
                      </Text>
                    </Stack>
                  </Box>
                ))}
              </SimpleGrid>
            )}
          </ScrollArea>
        </Box>
      </Container>
    </Box>
  );
}
