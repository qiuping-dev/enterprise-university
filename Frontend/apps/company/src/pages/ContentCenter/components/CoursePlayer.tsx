import { useState, useEffect } from 'react';
import {
  Modal,
  Stack,
  Group,
  Text,
  Box,
  Button,
  Title,
  Paper,
  ScrollArea,
  Collapse,
  ActionIcon,
} from '@mantine/core';
import {
  X,
  Clock,
  PlayCircle,
  CaretRight,
  CaretDown,
} from '@phosphor-icons/react';
import type { Course, VideoItem } from '../types';

// 构建完整的预览URL（使用 FilePreview 的逻辑）
const getPreviewUrl = (filePath: string, previewBaseUrl: string = 'https://doc.corporate-advisory.cn/'): string => {
  if (!filePath) return '';
  
  // 如果filePath已经是完整URL，直接返回
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return filePath;
  }
  
  // 规范化baseUrl：确保不以/结尾
  const normalizedBaseUrl = previewBaseUrl.endsWith('/') 
    ? previewBaseUrl.slice(0, -1) 
    : previewBaseUrl;
  
  // 规范化filePath：确保以/开头
  const normalizedPath = filePath.startsWith('/') ? filePath : `/${filePath}`;
  
  // 拼接完整URL
  return `${normalizedBaseUrl}${normalizedPath}`;
};

interface CoursePlayerProps {
  course: Course;
  onClose: () => void;
}

export function CoursePlayer({ course, onClose }: CoursePlayerProps) {
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set());
  const [selectedVideo, setSelectedVideo] = useState<{ chapterId: string; video: VideoItem } | null>(null);

  // 初始化：选择第一个章节的第一个视频
  useEffect(() => {
    if (course.chapters.length > 0) {
      const firstChapter = course.chapters[0];
      if (firstChapter.videos.length > 0) {
        setSelectedVideo({ chapterId: firstChapter.id, video: firstChapter.videos[0] });
        // 自动展开第一个章节（如果是普通章节，不是课程视频章节）
        const isCourseVideoChapter = firstChapter.id.startsWith('vc-course-');
        if (!isCourseVideoChapter) {
          setExpandedChapters(new Set([firstChapter.id]));
        }
      }
    }
  }, [course.id]); // 只在课程ID变化时初始化

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters(prev => {
      const newSet = new Set(prev);
      if (newSet.has(chapterId)) {
        newSet.delete(chapterId);
      } else {
        newSet.add(chapterId);
      }
      return newSet;
    });
  };

  const handleVideoSelect = (chapterId: string, video: VideoItem) => {
    setSelectedVideo({ chapterId, video });
  };

  // 计算总时长（包括所有章节和课程视频）
  const totalDuration = course.chapters.reduce((total, ch) => {
    const [minutes, seconds] = ch.duration.split(':').map(Number);
    return total + minutes * 60 + seconds;
  }, 0);
  const totalMinutes = Math.floor(totalDuration / 60);
  const totalSeconds = totalDuration % 60;
  const totalDurationStr = `${totalMinutes}:${totalSeconds.toString().padStart(2, '0')}`;

  // 计算实际章节数量（排除课程视频章节）
  const actualChapters = course.chapters.filter(ch => !ch.id.startsWith('vc-course-'));
  const chapterCount = actualChapters.length;

  return (
    <Modal
      opened={!!course}
      onClose={onClose}
      size="70%"
      centered
      padding={0}
      withCloseButton={false}
      styles={{
        body: { padding: 0 },
      }}
    >
      <Box style={{ display: 'flex', flexDirection: 'column', height: '80vh' }}>
        {/* Header with Title and Introduction */}
        <Group justify="space-between" p="md" style={{ borderBottom: '1px solid #e9ecef', flexShrink: 0 }}>
          <Stack gap="xs" style={{ flex: 1 }}>
            <Title order={4}>{course.title}</Title>
          </Stack>
          <Button
            variant="subtle"
            color="gray"
            size="sm"
            onClick={onClose}
            leftSection={<X size={16} />}
            style={{ flexShrink: 0 }}
          >
            关闭
          </Button>
        </Group>

        <Box style={{ display: 'flex', flex: 1, minHeight: 0 }}>
          {/* Video Player */}
          <Box style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <Box
              style={{
                position: 'relative',
                width: '100%',
                paddingTop: '56.25%', // 16:9 aspect ratio
                background: '#000',
                flexShrink: 0,
              }}
            >
              <Box
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {selectedVideo ? (
                  <Box style={{ width: '100%', height: '100%' }}>
                    <video
                      key={selectedVideo.video.id}
                      src={getPreviewUrl(selectedVideo.video.videoUrl)}
                      controls
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                      }}
                    >
                      您的浏览器不支持视频播放。
                    </video>
                  </Box>
                ) : (
                  <Text c="dimmed">请选择视频</Text>
                )}
              </Box>
            </Box>

            {/* Current Video Info */}
            {selectedVideo && (
              <Stack gap="xs" p="md" style={{ flexShrink: 0 }}>
                <Text fw={600} size="lg">{selectedVideo.video.title}</Text>
                {course.chapters.find(ch => ch.id === selectedVideo.chapterId) && (
                  <Text size="md" c="dimmed">
                    {course.chapters.find(ch => ch.id === selectedVideo.chapterId)?.introduction}
                  </Text>
                )}
                <Group gap="md">
                  <Group gap={4}>
                    <Clock size={16} />
                    <Text size="sm">{selectedVideo.video.duration}</Text>
                  </Group>
                </Group>
              </Stack>
            )}
          </Box>

          {/* Chapter List */}
          <Box
            style={{
              width: 300,
              borderLeft: '1px solid #e9ecef',
              display: 'flex',
              flexDirection: 'column',
              flexShrink: 0,
            }}
          >
            <Box p="md" style={{ borderBottom: '1px solid #e9ecef', flexShrink: 0 }}>
              <Text fw={600} mb="xs">课程章节</Text>
              <Group gap={4}>
                <Text size="xs" c="dimmed">
                  {chapterCount} 个章节 · 总时长 {totalDurationStr}
                </Text>
              </Group>
            </Box>
            <ScrollArea style={{ flex: 1 }}>
              <Stack gap="xs" p="md">
                {course.chapters.map((chapter, chapterIndex) => {
                  // 判断是否为课程视频章节（顶级目录的视频）
                  const isCourseVideoChapter = chapter.id.startsWith('vc-course-');
                  const isExpanded = expandedChapters.has(chapter.id);
                  const isChapterSelected = selectedVideo?.chapterId === chapter.id;
                  
                  // 计算普通章节的编号（排除课程视频章节）
                  const normalChapterIndex = course.chapters
                    .slice(0, chapterIndex)
                    .filter(ch => !ch.id.startsWith('vc-course-')).length;
                  
                  // 如果是课程视频章节，直接显示视频，不显示章节标题
                  if (isCourseVideoChapter) {
                    return (
                      <Box key={chapter.id}>
                        <Stack gap="xs">
                          {chapter.videos.map((video, videoIndex) => {
                            const isVideoSelected = selectedVideo?.chapterId === chapter.id && selectedVideo?.video.id === video.id;
                            
                            return (
                              <Paper
                                key={video.id}
                                p="sm"
                                radius="sm"
                                withBorder
                                style={{
                                  cursor: 'pointer',
                                  transition: 'all 0.2s',
                                  backgroundColor: isVideoSelected ? '#e3f2fd' : 'transparent',
                                  borderLeft: isVideoSelected ? '3px solid #2196f3' : '1px solid #e9ecef',
                                }}
                                onClick={() => handleVideoSelect(chapter.id, video)}
                                onMouseEnter={(e) => {
                                  if (!isVideoSelected) {
                                    e.currentTarget.style.backgroundColor = '#f5f5f5';
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  if (!isVideoSelected) {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                  }
                                }}
                              >
                                <Group gap="sm" align="center" wrap="nowrap">
                                  <Box
                                    style={{
                                      width: 24,
                                      height: 24,
                                      borderRadius: '50%',
                                      background: isVideoSelected 
                                        ? '#2196f3'
                                        : '#e9ecef',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      flexShrink: 0,
                                    }}
                                  >
                                    {isVideoSelected ? (
                                      <PlayCircle size={14} weight="fill" color="white" />
                                    ) : (
                                      <Text size="xs" fw={600} c="gray.7">
                                        {videoIndex + 1}
                                      </Text>
                                    )}
                                  </Box>
                                  <Stack gap={2} style={{ flex: 1, minWidth: 0 }}>
                                    <Text fw={isVideoSelected ? 600 : 500} size="sm" lineClamp={1}>
                                      {video.title}
                                    </Text>
                                    <Group gap="xs">
                                      <Clock size={10} />
                                      <Text size="xs" c="dimmed">
                                        {video.duration}
                                      </Text>
                                    </Group>
                                  </Stack>
                                </Group>
                              </Paper>
                            );
                          })}
                        </Stack>
                      </Box>
                    );
                  }
                  
                  // 普通章节：显示章节标题和折叠功能
                  return (
                    <Box key={chapter.id}>
                      <Paper
                        p="sm"
                        radius="sm"
                        withBorder
                        style={{
                          transition: 'all 0.2s',
                          backgroundColor: isChapterSelected ? '#f0f0f0' : 'transparent',
                        }}
                        onMouseEnter={(e) => {
                          if (!isChapterSelected) {
                            e.currentTarget.style.backgroundColor = '#f8f9fa';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isChapterSelected) {
                            e.currentTarget.style.backgroundColor = 'transparent';
                          }
                        }}
                      >
                        <Group gap="sm" align="flex-start" wrap="nowrap">
                          <ActionIcon
                            variant="subtle"
                            size="sm"
                            onClick={() => toggleChapter(chapter.id)}
                            style={{ flexShrink: 0 }}
                          >
                            {isExpanded ? <CaretDown size={16} /> : <CaretRight size={16} />}
                          </ActionIcon>
                          
                          <Box
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: '50%',
                              background: isChapterSelected 
                                ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                                : '#e9ecef',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <Text size="xs" fw={600} c={isChapterSelected ? "white" : "gray.7"}>
                              {normalChapterIndex + 1}
                            </Text>
                          </Box>
                          
                          <Stack gap={2} style={{ flex: 1, minWidth: 0 }}>
                            <Text fw={isChapterSelected ? 600 : 500} size="sm" lineClamp={2}>
                              {chapter.title}
                            </Text>
                            <Group gap="xs" wrap="nowrap">
                              <Clock size={12} />
                              <Text size="xs" c="dimmed">
                                {chapter.duration}
                              </Text>
                              {chapter.videos.length > 0 && (
                                <Text size="xs" c="dimmed">
                                  {chapter.videos.length} 个视频
                                </Text>
                              )}
                            </Group>
                          </Stack>
                        </Group>
                      </Paper>
                      
                      {/* 视频列表 */}
                      <Collapse in={isExpanded}>
                        <Stack gap="xs" pl="md" mt="xs">
                          {chapter.videos.map((video, videoIndex) => {
                            const isVideoSelected = selectedVideo?.chapterId === chapter.id && selectedVideo?.video.id === video.id;
                            
                            return (
                              <Paper
                                key={video.id}
                                p="sm"
                                radius="sm"
                                withBorder
                                style={{
                                  cursor: 'pointer',
                                  transition: 'all 0.2s',
                                  backgroundColor: isVideoSelected ? '#e3f2fd' : 'transparent',
                                  borderLeft: isVideoSelected ? '3px solid #2196f3' : '1px solid #e9ecef',
                                }}
                                onClick={() => handleVideoSelect(chapter.id, video)}
                                onMouseEnter={(e) => {
                                  if (!isVideoSelected) {
                                    e.currentTarget.style.backgroundColor = '#f5f5f5';
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  if (!isVideoSelected) {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                  }
                                }}
                              >
                                <Group gap="sm" align="center" wrap="nowrap">
                                  <Box
                                    style={{
                                      width: 24,
                                      height: 24,
                                      borderRadius: '50%',
                                      background: isVideoSelected 
                                        ? '#2196f3'
                                        : '#e9ecef',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      flexShrink: 0,
                                    }}
                                  >
                                    {isVideoSelected ? (
                                      <PlayCircle size={14} weight="fill" color="white" />
                                    ) : (
                                      <Text size="xs" fw={600} c="gray.7">
                                        {videoIndex + 1}
                                      </Text>
                                    )}
                                  </Box>
                                  <Stack gap={2} style={{ flex: 1, minWidth: 0 }}>
                                    <Text fw={isVideoSelected ? 600 : 500} size="sm" lineClamp={1}>
                                      {video.title}
                                    </Text>
                                    <Group gap="xs">
                                      <Clock size={10} />
                                      <Text size="xs" c="dimmed">
                                        {video.duration}
                                      </Text>
                                    </Group>
                                  </Stack>
                                </Group>
                              </Paper>
                            );
                          })}
                        </Stack>
                      </Collapse>
                    </Box>
                  );
                })}
              </Stack>
            </ScrollArea>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
}

