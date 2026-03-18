import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Title,
  Text,
  Button,
  Stack,
  Group,
  Badge,
  AspectRatio,
  Loader,
  Center,
  Divider,
} from '@mantine/core';
import { ArrowLeft, Play, Clock, Eye, Building, User } from '@phosphor-icons/react';
import { notifications } from '@mantine/notifications';
import { getResourceVideos } from '../../api/video';
import type { Video } from '../../api/video';

// 扩展 Video 类型以包含后端返回的额外字段
type ResourceVideo = Video & {
  teacherId?: number;
  teacherName?: string;
};

export function VideoDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [video, setVideo] = useState<ResourceVideo | null>(null);

  useEffect(() => {
    const loadVideo = async () => {
      if (!id) {
        notifications.show({
          title: '错误',
          message: '视频ID不存在',
          color: 'red',
        });
        navigate('/resources');
        return;
      }

      try {
        setLoading(true);
        // 通过获取所有视频并查找匹配的ID
        // 注意：这里应该有一个根据ID获取单个视频的API，但目前使用列表API
        const result = await getResourceVideos(1, 1000); // 获取足够多的视频
        const foundVideo = result.list.find(v => v.id === Number(id));
        
        if (!foundVideo) {
          notifications.show({
            title: '未找到',
            message: '视频不存在或已被删除',
            color: 'yellow',
          });
          navigate('/resources');
          return;
        }

        setVideo(foundVideo);
      } catch (error: any) {
        notifications.show({
          title: '加载失败',
          message: error.message || '加载视频信息失败，请稍后重试',
          color: 'red',
        });
        navigate('/resources');
      } finally {
        setLoading(false);
      }
    };

    loadVideo();
  }, [id, navigate]);

  if (loading) {
    return (
      <Container size="xl" py="xl">
        <Center h={400}>
          <Loader size="lg" />
        </Center>
      </Container>
    );
  }

  if (!video) {
    return null;
  }

  const isLecture = video.videoCategory === 'independent';
  const isKnowledgeShare = video.videoCategory === 'guest_speech';

  // 构建视频URL
  const getVideoUrl = (videoUrl: string | undefined): string => {
    if (!videoUrl) return '';
    if (videoUrl.startsWith('http://') || videoUrl.startsWith('https://')) {
      return videoUrl;
    }
    const previewBaseUrl = 'https://doc.corporate-advisory.cn';
    const normalizedBaseUrl = previewBaseUrl.endsWith('/') 
      ? previewBaseUrl.slice(0, -1) 
      : previewBaseUrl;
    const normalizedPath = videoUrl.startsWith('/') ? videoUrl : `/${videoUrl}`;
    return `${normalizedBaseUrl}${normalizedPath}`;
  };

  return (
    <Container size="xl" py="xl">
      <Button
        variant="subtle"
        leftSection={<ArrowLeft size={16} />}
        onClick={() => navigate('/resources')}
        mb="md"
      >
        返回资源库
      </Button>

      <Stack gap="lg">
        {/* 视频播放器 */}
        <Box>
          <AspectRatio ratio={16 / 9} style={{ borderRadius: '16px', overflow: 'hidden' }}>
            {video.videoUrl ? (
              <video
                controls
                style={{ width: '100%', height: '100%' }}
                src={getVideoUrl(video.videoUrl)}
                poster={video.coverUrl}
              />
            ) : (
              <Box className="w-full h-full bg-gray-200 flex items-center justify-center">
                <Play size={64} className="text-gray-400" />
              </Box>
            )}
          </AspectRatio>
        </Box>

        {/* 视频信息 */}
        <Stack gap="md">
          <Group gap="md" align="flex-start" justify="space-between">
            <Box style={{ flex: 1 }}>
              <Group gap="sm" mb="xs">
                <Badge color={isLecture ? 'blue' : 'violet'}>
                  {isLecture ? '专题讲座' : isKnowledgeShare ? '知识分享' : '视频'}
                </Badge>
                {video.category && (
                  <Badge variant="outline">{video.category}</Badge>
                )}
              </Group>
              
              <Title order={2} mb="sm">{video.videoName}</Title>
              
              <Group gap="lg" c="dimmed" mb="md">
                {video.duration && (
                  <Group gap={4}>
                    <Clock size={16} />
                    <Text size="sm">{video.duration}</Text>
                  </Group>
                )}
                {video.playCount !== undefined && (
                  <Group gap={4}>
                    <Eye size={16} />
                    <Text size="sm">{video.playCount} 次播放</Text>
                  </Group>
                )}
              </Group>
            </Box>
          </Group>

          <Divider />

          {/* 描述 */}
          {video.description && (
            <Box>
              <Title order={4} mb="sm">视频简介</Title>
              <Text>{video.description}</Text>
            </Box>
          )}

          {/* 知识分享活动信息 */}
          {isKnowledgeShare && (
            <Box>
              <Title order={4} mb="sm">活动信息</Title>
              <Stack gap="xs">
                {video.eventName && (
                  <Text><strong>活动名称：</strong>{video.eventName}</Text>
                )}
                {video.eventTheme && (
                  <Text><strong>活动主题：</strong>{video.eventTheme}</Text>
                )}
                {video.eventDate && (
                  <Text><strong>活动日期：</strong>{video.eventDate}</Text>
                )}
                {video.eventLocation && (
                  <Text><strong>活动地点：</strong>{video.eventLocation}</Text>
                )}
              </Stack>
            </Box>
          )}

          {/* 标签 */}
          {video.tags && (
            <Box>
              <Title order={4} mb="sm">标签</Title>
              <Group gap="xs">
                {video.tags.split(',').map((tag, index) => (
                  <Badge key={index} variant="light">{tag.trim()}</Badge>
                ))}
              </Group>
            </Box>
          )}

          <Divider />

          {/* 发布信息 */}
          <Group gap="lg" c="dimmed">
            {video.enterpriseName && (
              <Group gap={4}>
                <Building size={16} />
                <Text size="sm">{video.enterpriseName}</Text>
              </Group>
            )}
            {video.teacherName && (
              <Group gap={4}>
                <User size={16} />
                <Text size="sm">{video.teacherName}</Text>
              </Group>
            )}
          </Group>
        </Stack>
      </Stack>
    </Container>
  );
}
