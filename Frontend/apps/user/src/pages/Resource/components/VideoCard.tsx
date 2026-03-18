import { Box, AspectRatio, Text, Group, Badge, Stack } from '@mantine/core';
import { Clock, Eye, Building, User } from '@phosphor-icons/react';
import { type Video, recordVideoWatch } from '../../../api/video';
import { useRef } from 'react';

interface VideoCardProps {
  video: Video & {
    teacherId?: number;
    teacherName?: string;
  };
  onCardClick?: () => void;
  onEnterpriseClick?: (e: React.MouseEvent) => void;
  onTeacherClick?: (e: React.MouseEvent) => void;
}

export function VideoCard({ 
  video, 
  onCardClick,
  onEnterpriseClick,
  onTeacherClick 
}: VideoCardProps) {
  const isLecture = video.videoCategory === 'independent'; // 专题讲座
  const isKnowledgeShare = video.videoCategory === 'guest_speech'; // 知识分享
  const hasRecordedWatch = useRef(false); // 用于防止重复记录
  
  // 格式化播放次数
  const formatPlayCount = (count?: number) => {
    if (!count) return '0';
    if (count < 1000) return String(count);
    if (count < 10000) return `${(count / 1000).toFixed(1)}k`;
    return `${(count / 10000).toFixed(1)}w`;
  };
  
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
  
  const handleEnterpriseClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // 阻止冒泡
    if (onEnterpriseClick) {
      onEnterpriseClick(e);
    }
  };
  
  const handleTeacherClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // 阻止冒泡
    if (onTeacherClick) {
      onTeacherClick(e);
    }
  };
  
  const handleVideoClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // 阻止冒泡，让视频可以正常播放
  };

  // 处理视频播放事件，记录观看统计
  const handleVideoPlay = async (e: React.SyntheticEvent<HTMLVideoElement>) => {
    e.stopPropagation(); // 阻止冒泡
    
    // 防止重复记录（同一视频只记录一次）
    if (hasRecordedWatch.current) {
      return;
    }
    
    try {
      hasRecordedWatch.current = true;
      await recordVideoWatch(video.id);
    } catch (error) {
      // 静默处理错误，不影响视频播放
      // 记录视频观看失败，静默处理
      hasRecordedWatch.current = false; // 失败后重置，允许重试
    }
  };
  
  return (
    <Box 
      className="group"
      onClick={onCardClick}
    >
      {/* 视频播放器区域 */}
      <AspectRatio 
        ratio={16 / 9} 
        pos="relative" 
        mb="sm" 
        style={{ borderRadius: '16px', overflow: 'hidden', position: 'relative' }}
      >
        {video.videoUrl ? (
          <video
            src={getVideoUrl(video.videoUrl)}
            poster={video.coverUrl}
            controls
            preload="metadata"
            playsInline
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              cursor: 'pointer'
            }}
            onClick={handleVideoClick}
            onPlay={handleVideoPlay}
          />
        ) : (
          <Box className="w-full h-full bg-gray-200 flex items-center justify-center">
            <Text size="sm" c="dimmed">视频加载中...</Text>
          </Box>
        )}
        
        {/* 标签和时间 - 同一行两端对齐 */}
        <Box
          style={{ 
            position: 'absolute',
            top: 6,
            left: 0,
            right: 12,
            zIndex: 10,
            display: 'flex',
            justifyContent: 'space-between',
            pointerEvents: 'none'
          }}
        >
          {/* 类型标签 - 左侧 */}
          <Badge
            size="sm"
            variant="filled"
            color={isLecture ? 'blue' : 'violet'}
            style={{ pointerEvents: 'auto' }}
          >
            {isLecture ? '专题讲座' : '知识分享'}
          </Badge>
          
          {/* 时长 - 右侧 */}
          <Badge 
            size="sm" 
            variant="filled" 
            style={{ 
              backgroundColor: 'rgba(0, 0, 0, 0.6)',
              backdropFilter: 'blur(4px)',
              pointerEvents: 'auto'
            }}
          >
            <Group gap={4}>
              <Clock size={12} weight="fill" />
              <Text size="xs" fw={500} c="white">{video.duration || '00:00:00'}</Text>
            </Group>
          </Badge>
        </Box>
      </AspectRatio>
      
      {/* 视频信息区域 */}
      <Stack gap={8}>
        {/* 视频名称 */}
        <Text 
          fw={600} 
          size="md" 
          lineClamp={2}
          className="group-hover:text-blue-600 transition-colors cursor-pointer"
        >
          {video.videoName}
        </Text>
        
        {/* 视频描述（可选） */}
        {video.description && (
          <Text size="sm" c="dimmed" lineClamp={2}>
            {video.description}
          </Text>
        )}
        
        {/* 元信息标签 */}
        <Group gap="xs" justify="space-between">
          <Group gap="xs">
            {isKnowledgeShare && video.eventName && (
              <Badge size="xs" variant="light" color="violet">
                {video.eventName}
              </Badge>
            )}
            {video.category && (
              <Badge size="xs" variant="outline">
                {video.category}
              </Badge>
            )}
          </Group>
          <Group gap={4}>
            <Eye size={14} className="text-gray-500" />
            <Text size="xs" c="dimmed">
              {formatPlayCount(video.playCount)} 次播放
            </Text>
          </Group>
        </Group>
        
        {/* 分隔线 */}
        <Box h={1} bg="gray.2" my={4} />
        
        {/* 底部标注：企业名和教师名 */}
        <Group gap={8} justify="space-between">
          <Group gap={4} className="cursor-pointer" onClick={handleEnterpriseClick}>
            <Building size={14} className="text-gray-500" />
            <Text size="sm" c="dimmed" className="hover:text-blue-600 transition-colors">
              {video.enterpriseName || '未知企业'}
            </Text>
          </Group>
          <Text size="sm" c="dimmed">|</Text>
          <Group gap={4} className="cursor-pointer" onClick={handleTeacherClick}>
            <User size={14} className="text-gray-500" />
            <Text size="sm" c="dimmed" className="hover:text-blue-600 transition-colors">
              {video.teacherName || '未知教师'}
            </Text>
          </Group>
        </Group>
      </Stack>
    </Box>
  );
}
