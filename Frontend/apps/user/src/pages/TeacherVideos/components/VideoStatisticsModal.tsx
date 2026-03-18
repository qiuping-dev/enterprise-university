import { useState, useEffect } from 'react';
import {
  Modal,
  Stack,
  Text,
  Group,
  Paper,
  Loader,
  Center,
  Grid,
} from '@mantine/core';
import {
  Eye,
  Users,
  ChartBar,
} from '@phosphor-icons/react';
import { notifications } from '@mantine/notifications';
import {
  getVideoDetailStatistics,
  type VideoDetailStatistics,
} from '../../../api/video';

interface VideoStatisticsModalProps {
  opened: boolean;
  onClose: () => void;
  videoId: number | null;
  videoName?: string;
}

export default function VideoStatisticsModal({
  opened,
  onClose,
  videoId,
  videoName,
}: VideoStatisticsModalProps) {
  const [loading, setLoading] = useState(false);
  const [statistics, setStatistics] = useState<VideoDetailStatistics | null>(null);

  useEffect(() => {
    if (opened && videoId) {
      loadStatistics();
    } else {
      setStatistics(null);
    }
  }, [opened, videoId]);

  const loadStatistics = async () => {
    if (!videoId) return;

    try {
      setLoading(true);
      const data = await getVideoDetailStatistics(videoId);
      setStatistics(data);
    } catch (error: any) {
      notifications.show({
        title: '加载失败',
        message: error.message || '获取视频统计失败，请稍后重试',
        color: 'red',
      });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  // 格式化数字（添加千分位）
  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="xs">
          <ChartBar size={24} weight="bold" className="text-purple-600" />
          <Text fw={600} size="lg">
            视频统计
          </Text>
        </Group>
      }
      size="lg"
      radius="md"
    >
      {loading ? (
        <Center h={300}>
          <Stack align="center" gap="md">
            <Loader size="lg" />
            <Text size="sm" c="dimmed">加载统计数据中...</Text>
          </Stack>
        </Center>
      ) : statistics ? (
        <Stack gap="lg">
          {/* 视频名称 */}
          {videoName && (
            <Paper p="md" radius="md" withBorder className="bg-gray-50">
              <Text size="sm" c="dimmed" mb="xs">视频名称</Text>
              <Text fw={600} size="md">{videoName}</Text>
            </Paper>
          )}

          {/* 核心指标 */}
          <Grid gutter="md">
            <Grid.Col span={6}>
              {/* 播放次数 */}
              <Paper
                p="md"
                radius="md"
                withBorder
                className="bg-gradient-to-br from-blue-50 to-blue-100"
              >
                <Stack gap="xs">
                  <Group gap="xs">
                    <Eye size={20} className="text-blue-600" weight="fill" />
                    <Text size="sm" c="dimmed" fw={500}>播放次数</Text>
                  </Group>
                  <Text size="2xl" fw={700} className="text-blue-600">
                    {formatNumber(statistics.playCount)}
                  </Text>
                </Stack>
              </Paper>
            </Grid.Col>
            <Grid.Col span={6}>
              {/* 学习人数 */}
              <Paper
                p="md"
                radius="md"
                withBorder
                className="bg-gradient-to-br from-green-50 to-green-100"
              >
                <Stack gap="xs">
                  <Group gap="xs">
                    <Users size={20} className="text-green-600" weight="fill" />
                    <Text size="sm" c="dimmed" fw={500}>学习人数</Text>
                  </Group>
                  <Text size="2xl" fw={700} className="text-green-600">
                    {formatNumber(statistics.learnerCount)}
                  </Text>
                </Stack>
              </Paper>
            </Grid.Col>
          </Grid>

          {/* 统计说明 */}
          <Paper p="sm" radius="md" className="bg-blue-50">
            <Text size="xs" c="dimmed" className="leading-relaxed">
              <strong>说明：</strong>
              <br />
              • 播放次数：视频被播放的总次数（同一用户多次观看会累计）
              <br />
              • 学习人数：观看过该视频的独立用户数（同一用户只计算一次）
            </Text>
          </Paper>
        </Stack>
      ) : (
        <Center h={300}>
          <Text size="sm" c="dimmed">暂无统计数据</Text>
        </Center>
      )}
    </Modal>
  );
}
