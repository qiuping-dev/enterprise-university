import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Stack,
  Title,
  Button,
  Group,
  Text,
  Badge,
  Loader,
  Center,
  Select,
  TextInput,
  Grid,
  Card,
  ActionIcon,
  Tooltip,
  Divider,
  SimpleGrid,
  Modal,
} from '@mantine/core';
import {
  ArrowLeft,
  Plus,
  Video as VideoIcon,
  Eye,
  Users,
  Star,
  Pencil,
  Trash,
  ChartBar,
} from '@phosphor-icons/react';
import { notifications } from '@mantine/notifications';
import {
  getMyVideos,
  getVideoStatistics,
  deleteVideo,
  type Video,
  type VideoType,
  type VideoStatus,
  type VideoStatistics,
} from '../../api/video';
import { getTeacherEnterprises, type TeacherEnterprise } from '../../api/teacherEnterprise';
import VideoUploadModal from './components/VideoUploadModal';
import VideoStatisticsModal from './components/VideoStatisticsModal';

// 构建完整的视频URL
const getVideoUrl = (videoUrl: string | undefined): string => {
  if (!videoUrl) return '';
  
  // 如果已经是完整URL，直接返回
  if (videoUrl.startsWith('http://') || videoUrl.startsWith('https://')) {
    return videoUrl;
  }
  
  // 使用预览base URL
  const previewBaseUrl = 'https://doc.corporate-advisory.cn';
  const normalizedBaseUrl = previewBaseUrl.endsWith('/') 
    ? previewBaseUrl.slice(0, -1) 
    : previewBaseUrl;
  
  // 规范化videoPath：确保以/开头
  const normalizedPath = videoUrl.startsWith('/') ? videoUrl : `/${videoUrl}`;
  
  // 拼接完整URL
  return `${normalizedBaseUrl}${normalizedPath}`;
};

// 构建完整的封面图URL
const getCoverUrl = (coverUrl: string | undefined): string => {
  if (!coverUrl) return '';
  
  // 如果已经是完整URL，直接返回
  if (coverUrl.startsWith('http://') || coverUrl.startsWith('https://')) {
    return coverUrl;
  }
  
  // 使用预览base URL
  const previewBaseUrl = 'https://doc.corporate-advisory.cn';
  const normalizedBaseUrl = previewBaseUrl.endsWith('/') 
    ? previewBaseUrl.slice(0, -1) 
    : previewBaseUrl;
  
  // 规范化coverPath：确保以/开头
  const normalizedPath = coverUrl.startsWith('/') ? coverUrl : `/${coverUrl}`;
  
  // 拼接完整URL
  return `${normalizedBaseUrl}${normalizedPath}`;
};

export default function TeacherVideos() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [videos, setVideos] = useState<Video[]>([]);
  const [statistics, setStatistics] = useState<VideoStatistics | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(12);
  const [uploadModalOpened, setUploadModalOpened] = useState(false);
  const [statisticsModalOpened, setStatisticsModalOpened] = useState(false);
  const [deleteModalOpened, setDeleteModalOpened] = useState(false);
  const [selectedVideoForStats, setSelectedVideoForStats] = useState<{ id: number; name: string } | null>(null);
  const [selectedVideoForDelete, setSelectedVideoForDelete] = useState<{ id: number; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [enterprises, setEnterprises] = useState<TeacherEnterprise[]>([]);
  const [videoLoadErrors, setVideoLoadErrors] = useState<Set<number>>(new Set());

  // 筛选条件
  const [enterpriseId, setEnterpriseId] = useState<string | null>(null);
  const [videoType, setVideoType] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    loadEnterprises();
  }, []);

  useEffect(() => {
    loadData();
  }, [page, enterpriseId, videoType, status, keyword]);

  const loadEnterprises = async () => {
    try {
      const enterprisesData = await getTeacherEnterprises();
      setEnterprises(enterprisesData);
    } catch (error: any) {
      // 加载企业列表失败，静默处理
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [videosData, statsData] = await Promise.all([
        getMyVideos(
          page,
          pageSize,
          enterpriseId ? Number(enterpriseId) : undefined,
          videoType as VideoType | undefined,
          status as VideoStatus | undefined,
          keyword || undefined
        ),
        getVideoStatistics(),
      ]);
      setVideos(videosData.list);
      setTotal(videosData.total);
      setStatistics(statsData);
      // 重置视频加载错误状态
      setVideoLoadErrors(new Set());
    } catch (error: any) {
      notifications.show({
        title: '加载失败',
        message: error.message || '加载视频列表失败，请稍后重试',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (id: number, videoName: string) => {
    setSelectedVideoForDelete({ id, name: videoName });
    setDeleteModalOpened(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedVideoForDelete) return;

    try {
      setDeleting(true);
      await deleteVideo(selectedVideoForDelete.id);
      notifications.show({
        title: '删除成功',
        message: '视频已删除',
        color: 'green',
      });
      setDeleteModalOpened(false);
      setSelectedVideoForDelete(null);
      loadData();
    } catch (error: any) {
      notifications.show({
        title: '删除失败',
        message: error.message || '删除视频失败，请稍后重试',
        color: 'red',
      });
    } finally {
      setDeleting(false);
    }
  };

  const getVideoTypeLabel = (video: Video) => {
    // 优先使用 videoCategory 字段（后端返回的分类）
    let category = video.videoCategory;
    
    // 如果没有 videoCategory，尝试从 videoType 推断（兼容旧数据）
    if (!category) {
      const videoTypeStr = String(video.videoType).toUpperCase();
      // 如果 videoType 是文件格式（如MP4），无法判断，返回未知
      if (['MP4', 'AVI', 'MOV', 'WMV', 'FLV', 'WEBM', 'MKV', 'M4V'].includes(videoTypeStr)) {
        return { label: '未知', color: 'gray' };
      }
      // 否则尝试作为分类处理
      category = videoTypeStr;
    }
    
    // 标准化分类值
    const normalizedCategory = String(category).toLowerCase();
    
    switch (normalizedCategory) {
      case 'course':
        return { label: '课程视频', color: 'blue' };
      case 'independent':
      case 'standalone':
        return { label: '独立视频', color: 'green' };
      case 'guest_speech':
      case 'guestspeech':
        return { label: '嘉宾讲话', color: 'purple' };
      default:
        return { label: '未知', color: 'gray' };
    }
  };

  const getStatusLabel = (status: VideoStatus | string) => {
    // 处理拼写错误
    let normalizedStatus = String(status).toLowerCase();
    
    // 容错处理：penaing -> pending
    if (normalizedStatus === 'penaing') {
      normalizedStatus = 'pending';
    }
    
    // 转换为大写进行匹配
    normalizedStatus = normalizedStatus.toUpperCase();
    
    switch (normalizedStatus) {
      case 'PENDING':
        return { label: '待审核', color: 'yellow' };
      case 'PUBLISHED':
        return { label: '已发布', color: 'green' };
      case 'TAKEN_DOWN':
      case 'OFFLINE':
        return { label: '已下架', color: 'red' };
      default:
        return { label: '未知', color: 'gray' };
    }
  };

  return (
    <div className="bg-[#F5F7FA] min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <Container size="xl" className="max-w-7xl mx-auto">
        {/* 返回按钮 */}
        <Button
          variant="subtle"
          leftSection={<ArrowLeft size={16} />}
          onClick={() => navigate(-1)}
          className="mb-4 text-gray-600 hover:text-gray-900"
        >
          返回
        </Button>

        <Paper shadow="lg" radius="xl" p={{ base: 24, sm: 32, md: 40 }} className="bg-white">
          <Stack gap="xl">
            {/* 头部 */}
            <Group justify="space-between" align="center">
              <div>
                <Title order={2} size="2rem" fw={700} className="text-gray-800 mb-2 flex items-center gap-3">
                  <VideoIcon size={32} weight="bold" className="text-indigo-600" />
                  我的视频
                </Title>
                <Text size="sm" c="dimmed">
                  管理您上传的所有视频，查看统计数据和视频详情
                </Text>
              </div>
              <Button
                leftSection={<Plus size={16} />}
                onClick={() => setUploadModalOpened(true)}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                上传视频
              </Button>
            </Group>

            {/* 统计概览 */}
            {statistics && (
              <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md">
                <Paper p="md" radius="md" withBorder className="bg-gradient-to-br from-blue-50 to-blue-100">
                  <Stack gap="xs">
                    <Text size="sm" c="dimmed">总视频数</Text>
                    <Text size="xl" fw={700} className="text-blue-600">
                      {statistics.totalVideos}
                    </Text>
                  </Stack>
                </Paper>
                <Paper p="md" radius="md" withBorder className="bg-gradient-to-br from-green-50 to-green-100">
                  <Stack gap="xs">
                    <Text size="sm" c="dimmed">总播放次数</Text>
                    <Text size="xl" fw={700} className="text-green-600">
                      {statistics.totalPlayCount.toLocaleString()}
                    </Text>
                  </Stack>
                </Paper>
                <Paper p="md" radius="md" withBorder className="bg-gradient-to-br from-purple-50 to-purple-100">
                  <Stack gap="xs">
                    <Text size="sm" c="dimmed">总学习人数</Text>
                    <Text size="xl" fw={700} className="text-purple-600">
                      {statistics.totalLearnerCount.toLocaleString()}
                    </Text>
                  </Stack>
                </Paper>
                <Paper p="md" radius="md" withBorder className="bg-gradient-to-br from-orange-50 to-orange-100">
                  <Stack gap="xs">
                    <Text size="sm" c="dimmed">平均评分</Text>
                    <Text size="xl" fw={700} className="text-orange-600">
                      {statistics.averageRating.toFixed(1)}
                    </Text>
                  </Stack>
                </Paper>
              </SimpleGrid>
            )}

            <Divider />

            {/* 筛选和搜索 */}
            <Group gap="md">
              <Select
                placeholder="选择企业"
                value={enterpriseId}
                onChange={setEnterpriseId}
                clearable
                style={{ flex: 1 }}
                data={enterprises.map((enterprise) => ({
                  value: String(enterprise.enterpriseId || enterprise.enterpriseApplicationId),
                  label: enterprise.companyName,
                }))}
              />
              <Select
                placeholder="视频类型"
                value={videoType}
                onChange={setVideoType}
                clearable
                data={[
                  { value: 'COURSE', label: '课程视频' },
                  { value: 'STANDALONE', label: '独立视频' },
                  { value: 'GUEST_SPEECH', label: '嘉宾讲话' },
                ]}
              />
              <Select
                placeholder="状态"
                value={status}
                onChange={setStatus}
                clearable
                data={[
                  { value: 'PENDING', label: '待审核' },
                  { value: 'PUBLISHED', label: '已发布' },
                  { value: 'TAKEN_DOWN', label: '已下架' },
                ]}
              />
              <TextInput
                placeholder="搜索视频名称"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                style={{ flex: 1 }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setPage(1);
                    loadData();
                  }
                }}
              />
            </Group>

            {/* 视频列表 */}
            {loading ? (
              <Center h={400}>
                <Loader size="lg" />
              </Center>
            ) : videos.length === 0 ? (
              <Center h={400}>
                <Stack align="center" gap="md">
                  <VideoIcon size={64} weight="light" className="text-gray-400" />
                  <Text size="lg" c="dimmed">暂无视频</Text>
                  <Text size="sm" c="dimmed">点击"上传视频"开始上传您的第一个视频</Text>
                </Stack>
              </Center>
            ) : (
              <>
                <Grid>
                  {videos.map((video) => {
                    const typeInfo = getVideoTypeLabel(video);
                    const statusInfo = getStatusLabel(video.status);
                    return (
                      <Grid.Col key={video.id} span={{ base: 12, sm: 6, md: 4 }}>
                        <Card
                          shadow="sm"
                          padding="lg"
                          radius="md"
                          withBorder
                          className="hover:shadow-md transition-shadow h-full flex flex-col"
                        >
                          <Stack gap="md" className="flex-1">
                            {/* 视频播放器 */}
                            <div className="relative aspect-video bg-gray-200 rounded-lg overflow-hidden">
                              {video.videoUrl && !videoLoadErrors.has(video.id) ? (
                                <video
                                  src={getVideoUrl(video.videoUrl)}
                                  className="w-full h-full object-cover"
                                  controls
                                  preload="metadata"
                                  playsInline
                                  crossOrigin="anonymous"
                                  onError={() => {
                                    // 视频加载失败，静默处理
                                    setVideoLoadErrors((prev) => new Set(prev).add(video.id));
                                  }}
                                />
                              ) : video.coverUrl && videoLoadErrors.has(video.id) ? (
                                <img
                                  src={getCoverUrl(video.coverUrl)}
                                  alt={video.videoName}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    // 如果封面图也加载失败，显示占位符
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                  }}
                                />
                              ) : (
                                <Center className="w-full h-full">
                                  <Stack align="center" gap="xs">
                                    <VideoIcon size={48} weight="light" className="text-gray-400" />
                                    {videoLoadErrors.has(video.id) && (
                                      <Text size="xs" c="dimmed" className="text-center px-2">
                                        视频无法加载
                                      </Text>
                                    )}
                                  </Stack>
                                </Center>
                              )}
                              <div className="absolute top-2 left-2 z-10">
                                <Badge color={typeInfo.color} variant="light" size="sm">
                                  {typeInfo.label}
                                </Badge>
                              </div>
                              <div className="absolute top-2 right-2 z-10">
                                <Badge color={statusInfo.color} variant="filled" size="sm">
                                  {statusInfo.label}
                                </Badge>
                              </div>
                            </div>

                            {/* 视频信息 */}
                            <div className="flex-1">
                              <Title order={5} size="1rem" fw={600} className="text-gray-800 mb-2 line-clamp-2">
                                {video.videoName}
                              </Title>
                              {video.enterpriseName && (
                                <Text size="xs" c="dimmed" mb="xs">
                                  {video.enterpriseName}
                                </Text>
                              )}
                              {video.duration && (
                                <Text size="xs" c="dimmed" mb="xs">
                                  时长：{video.duration}
                                </Text>
                              )}
                            </div>

                            {/* 统计数据 */}
                            <Group gap="md" className="text-xs text-gray-600">
                              {video.playCount !== undefined && (
                                <Group gap={4}>
                                  <Eye size={14} />
                                  <Text size="xs">{video.playCount}</Text>
                                </Group>
                              )}
                              {video.learnerCount !== undefined && (
                                <Group gap={4}>
                                  <Users size={14} />
                                  <Text size="xs">{video.learnerCount}</Text>
                                </Group>
                              )}
                              {video.averageRating !== undefined && (
                                <Group gap={4}>
                                  <Star size={14} weight="fill" className="text-yellow-500" />
                                  <Text size="xs">{video.averageRating.toFixed(1)}</Text>
                                </Group>
                              )}
                            </Group>

                            <Divider />

                            {/* 操作按钮 */}
                            <Group gap="xs" justify="flex-end">
                              <Tooltip label="编辑">
                                <ActionIcon variant="subtle" color="blue">
                                  <Pencil size={18} />
                                </ActionIcon>
                              </Tooltip>
                              <Tooltip label="查看统计">
                                <ActionIcon
                                  variant="subtle"
                                  color="purple"
                                  onClick={() => {
                                    setSelectedVideoForStats({ id: video.id, name: video.videoName });
                                    setStatisticsModalOpened(true);
                                  }}
                                >
                                  <ChartBar size={18} />
                                </ActionIcon>
                              </Tooltip>
                              <Tooltip label="删除">
                                <ActionIcon
                                  variant="subtle"
                                  color="red"
                                  onClick={() => handleDeleteClick(video.id, video.videoName)}
                                >
                                  <Trash size={18} />
                                </ActionIcon>
                              </Tooltip>
                            </Group>
                          </Stack>
                        </Card>
                      </Grid.Col>
                    );
                  })}
                </Grid>

                {/* 分页 */}
                {total > pageSize && (
                  <Group justify="center" mt="xl">
                    <Button
                      variant="subtle"
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      上一页
                    </Button>
                    <Text size="sm" c="dimmed">
                      第 {page} 页，共 {Math.ceil(total / pageSize)} 页
                    </Text>
                    <Button
                      variant="subtle"
                      onClick={() => setPage(p => p + 1)}
                      disabled={page >= Math.ceil(total / pageSize)}
                    >
                      下一页
                    </Button>
                  </Group>
                )}
              </>
            )}
          </Stack>
        </Paper>
      </Container>

      {/* 视频上传弹窗 */}
      <VideoUploadModal
        opened={uploadModalOpened}
        onClose={() => setUploadModalOpened(false)}
        onSubmit={() => {
          setUploadModalOpened(false);
          loadData();
        }}
      />

      {/* 视频统计弹窗 */}
      <VideoStatisticsModal
        opened={statisticsModalOpened}
        onClose={() => {
          setStatisticsModalOpened(false);
          setSelectedVideoForStats(null);
        }}
        videoId={selectedVideoForStats?.id || null}
        videoName={selectedVideoForStats?.name}
      />

      {/* 删除确认弹窗 */}
      <Modal
        opened={deleteModalOpened}
        onClose={() => {
          if (!deleting) {
            setDeleteModalOpened(false);
            setSelectedVideoForDelete(null);
          }
        }}
        title={
          <Group gap="xs">
            <Trash size={20} weight="bold" className="text-red-600" />
            <Text fw={600} size="lg">确认删除</Text>
          </Group>
        }
        size="md"
        radius="md"
        centered
        closeOnClickOutside={!deleting}
        closeOnEscape={!deleting}
        withCloseButton={!deleting}
      >
        <Stack gap="md">
          <Text size="sm">
            确定要删除视频 <Text component="span" fw={600} c="red">"{selectedVideoForDelete?.name}"</Text> 吗？
          </Text>
          <Text size="xs" c="dimmed">
            此操作不可恢复，删除后视频将无法恢复。
          </Text>
          <Group justify="flex-end" mt="md">
            <Button
              variant="subtle"
              onClick={() => {
                setDeleteModalOpened(false);
                setSelectedVideoForDelete(null);
              }}
              disabled={deleting}
            >
              取消
            </Button>
            <Button
              color="red"
              onClick={handleConfirmDelete}
              loading={deleting}
            >
              确认删除
            </Button>
          </Group>
        </Stack>
      </Modal>
    </div>
  );
}
