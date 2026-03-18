import {
  SimpleGrid,
  Paper,
  Group,
  Text,
  Badge,
  Stack,
  Box,
} from '@mantine/core';
import {
  PlayCircle,
  Clock,
} from '@phosphor-icons/react';
import { FilePreview } from '../../../components/FilePreview';
import type { Course } from '../types';

interface CourseGridProps {
  courses: Course[];
  onSelectCourse: (course: Course) => void;
}

export function CourseGrid({ courses, onSelectCourse }: CourseGridProps) {
  return (
    <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing="lg">
      {courses.map((course) => {
        // 判断缩略图是否为视频
        const isVideoThumbnail = course.thumbnail 
          ? course.thumbnail.match(/\.(mp4|avi|mov|wmv|flv|webm|mkv|m4v)$/i) !== null
          : false;
        
        // 如果是视频缩略图，不显示居中播放按钮（FilePreview 会显示）
        // 如果是图片或无缩略图，显示居中播放按钮
        const showCenterPlayButton = !isVideoThumbnail;

        return (
          <Paper
            key={course.id}
            p={0}
            radius="md"
            withBorder
            style={{
              overflow: 'hidden',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.12)';
              e.currentTarget.style.transform = 'translateY(-4px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
            onClick={() => onSelectCourse(course)}
          >
            {/* Thumbnail */}
            <Box
              style={{
                position: 'relative',
                width: '100%',
                paddingTop: '56.25%', // 16:9 aspect ratio
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                overflow: 'hidden',
              }}
            >
              {course.thumbnail ? (
                <Box
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                  }}
                >
                  <FilePreview
                    filePath={course.thumbnail}
                    fileName={course.title}
                    width="100%"
                    height="100%"
                    fit="cover"
                    showPlayButton={isVideoThumbnail}
                    onClick={() => onSelectCourse(course)}
                  />
                </Box>
              ) : null}
              {showCenterPlayButton && (
                <Box
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 64,
                    height: 64,
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.9)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s',
                    zIndex: 1,
                    pointerEvents: 'none',
                  }}
                >
                  <PlayCircle size={32} weight="fill" color="#1a1a1a" />
                </Box>
              )}
              <Badge
                style={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  background: 'rgba(0, 0, 0, 0.6)',
                  color: 'white',
                  zIndex: 2,
                }}
              >
                {course.chapters.length} 章节
              </Badge>
            </Box>

          {/* Content */}
          <Stack gap="xs" p="md">
            <Text fw={600} size="md" lineClamp={2}>
              {course.title}
            </Text>
            <Text size="sm" c="dimmed" lineClamp={2}>
              {course.introduction}
            </Text>
            <Group justify="space-between" mt="xs">
              <Text size="xs" c="dimmed">
                {course.chapters.length} 个章节
              </Text>
              <Group gap={4}>
                <Clock size={14} />
                <Text size="xs" c="dimmed">
                  {course.uploadDate.toLocaleDateString('zh-CN')}
                </Text>
              </Group>
            </Group>
            
          </Stack>
        </Paper>
        );
      })}
    </SimpleGrid>
  );
}

