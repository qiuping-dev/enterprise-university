import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MagnifyingGlass,
  Funnel,
  CheckCircle,
  XCircle,
  Clock,
  Play,
} from '@phosphor-icons/react';
import {
  TextInput,
  Select,
  Table,
  Badge,
  Button,
  Group,
  Text,
  Stack,
  Card,
  Loader,
  Center,
  Pagination,
  Box,
  Checkbox,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { getPendingVideos, getAllVideos, batchReviewVideos } from '../../api/videoReview';
import type { VideoReview } from '../../api/videoReview';

// 状态映射
const STATUS_MAP: Record<string, { label: string; color: string }> = {
  pending: { label: '待审核', color: 'orange' },
  published: { label: '已发布', color: 'green' },
  offline: { label: '已下架', color: 'red' },
};

// 视频类型映射
const VIDEO_CATEGORY_MAP: Record<string, string> = {
  course: '课程视频',
  independent: '独立视频',
  guest_speech: '嘉宾讲话',
};

export function VideoReviewList() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>('all');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [videos, setVideos] = useState<VideoReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [stats, setStats] = useState({
    pending: 0,
    published: 0,
    offline: 0,
  });
  const searchTimeoutRef = useRef<number | null>(null);

  // 获取各状态的统计数据
  const fetchStats = async () => {
    try {
      // 只获取第一页，pageSize=1，仅用于获取总数
      const [pendingRes, publishedRes, offlineRes] = await Promise.all([
        getPendingVideos({ page: 1, pageSize: 1 }),
        getAllVideos({ status: 'published', page: 1, pageSize: 1 }),
        getAllVideos({ status: 'offline', page: 1, pageSize: 1 }),
      ]);

      setStats({
        pending: pendingRes.data && 'total' in pendingRes.data ? pendingRes.data.total : 0,
        published: publishedRes.data && 'total' in publishedRes.data ? publishedRes.data.total : 0,
        offline: offlineRes.data && 'total' in offlineRes.data ? offlineRes.data.total : 0,
      });
    } catch (err) {
      // 静默失败，不影响主列表加载
    }
  };

  useEffect(() => {
    fetchStats();
  }, []); // 只在组件挂载时获取一次

  // 获取视频列表数据
  useEffect(() => {
    if (searchTimeoutRef.current !== null) {
      window.clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = window.setTimeout(() => {
      const fetchVideos = async () => {
        try {
          setLoading(true);
          setError(null);

          const params: any = {
            page,
            pageSize,
          };

          if (searchTerm.trim()) {
            params.keyword = searchTerm.trim();
          }

          if (statusFilter && statusFilter !== 'all') {
            params.status = statusFilter;
          }

          if (categoryFilter && categoryFilter !== 'all') {
            params.videoCategory = categoryFilter;
          }

          const response = statusFilter === 'pending' 
            ? await getPendingVideos(params)
            : await getAllVideos(params);

          if (response.data) {
            if ('list' in response.data && 'total' in response.data) {
              setVideos(response.data.list);
              setTotal(response.data.total);
            } else if (Array.isArray(response.data)) {
              const dataArray = response.data as VideoReview[];
              setVideos(dataArray);
              setTotal(dataArray.length);
            } else {
              setVideos([]);
              setTotal(0);
            }
          } else {
            setVideos([]);
            setTotal(0);
          }

          // 如果当前筛选的是某个状态，更新对应的统计数据
          if (statusFilter === 'pending' || statusFilter === 'published' || statusFilter === 'offline') {
            if (response.data && 'total' in response.data) {
              setStats(prev => ({
                ...prev,
                [statusFilter]: response.data.total,
              }));
            }
          }
        } catch (err: any) {
          setError(err.message || '获取视频列表失败，请稍后重试');
          setVideos([]);
          setTotal(0);
        } finally {
          setLoading(false);
        }
      };

      fetchVideos();
    }, 300);

    return () => {
      if (searchTimeoutRef.current !== null) {
        window.clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [page, pageSize, searchTerm, statusFilter, categoryFilter]);

  useEffect(() => {
    setPage(1);
  }, [pageSize]);

  useEffect(() => {
    setPage(1);
    setSelectedIds([]);
  }, [searchTerm, statusFilter, categoryFilter]);

  // 格式化文件大小
  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return '-';
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    return `${size.toFixed(2)} ${units[unitIndex]}`;
  };

  // 格式化日期
  const formatDate = (dateStr?: string): string => {
    if (!dateStr) return '-';
    return dateStr.split('T')[0];
  };

  // 全选/取消全选
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(videos.map(v => v.id));
    } else {
      setSelectedIds([]);
    }
  };

  // 单个选择
  const handleSelect = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedIds([...selectedIds, id]);
    } else {
      setSelectedIds(selectedIds.filter(vid => vid !== id));
    }
  };

  // 批量审核
  const handleBatchReview = async (action: 'approve' | 'reject' | 'offline') => {
    if (selectedIds.length === 0) {
      notifications.show({
        title: '提示',
        message: '请先选择要审核的视频',
        color: 'orange',
      });
      return;
    }

    try {
      const response = await batchReviewVideos({
        videoIds: selectedIds,
        action,
        reason: action === 'approve' ? '批量审核通过' : '批量审核驳回',
      });

      if (response.code === 200 || response.code === 0) {
        const result = response.data;
        notifications.show({
          title: '批量审核完成',
          message: `成功: ${result.successCount}，失败: ${result.failCount}`,
          color: result.failCount === 0 ? 'green' : 'orange',
        });
        setSelectedIds([]);
        
        // 重新获取统计数据以确保准确性
        await fetchStats();
        
        // 重新加载当前列表数据
        const params: any = {
          page,
          pageSize,
        };
        if (searchTerm.trim()) {
          params.keyword = searchTerm.trim();
        }
        if (statusFilter && statusFilter !== 'all') {
          params.status = statusFilter;
        }
        if (categoryFilter && categoryFilter !== 'all') {
          params.videoCategory = categoryFilter;
        }
        const listResponse = statusFilter === 'pending' 
          ? await getPendingVideos(params)
          : await getAllVideos(params);
        if (listResponse.data) {
          if ('list' in listResponse.data) {
            setVideos(listResponse.data.list);
            setTotal(listResponse.data.total);
          }
        }
      }
    } catch (err: any) {
      notifications.show({
        title: '批量审核失败',
        message: err.message || '批量审核失败，请稍后重试',
        color: 'red',
      });
    }
  };

  const statsList = [
    { 
      label: '待审核', 
      value: stats.pending, 
      color: 'orange', 
      icon: Clock,
      onClick: () => setStatusFilter('pending'),
      isActive: statusFilter === 'pending',
    },
    { 
      label: '已发布', 
      value: stats.published, 
      color: 'green', 
      icon: CheckCircle,
      onClick: () => setStatusFilter('published'),
      isActive: statusFilter === 'published',
    },
    { 
      label: '已下架', 
      value: stats.offline, 
      color: 'red', 
      icon: XCircle,
      onClick: () => setStatusFilter('offline'),
      isActive: statusFilter === 'offline',
    },
  ];

  return (
    <Stack gap="lg" p="md">
      <Group grow>
        {statsList.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card 
              key={index} 
              shadow="sm" 
              padding="lg" 
              radius="md" 
              withBorder
              style={{ 
                cursor: 'pointer',
                borderColor: stat.isActive ? `var(--mantine-color-${stat.color}-6)` : undefined,
                borderWidth: stat.isActive ? 2 : undefined,
              }}
              onClick={stat.onClick}
            >
              <Group justify="space-between">
                <Stack gap={0}>
                  <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                    {stat.label}
                  </Text>
                  <Text fw={700} size="xl">
                    {stat.value}
                  </Text>
                </Stack>
                <Icon size={32} color={`var(--mantine-color-${stat.color}-6)`} weight="duotone" />
              </Group>
            </Card>
          );
        })}
      </Group>

      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Stack gap="md">
          <Group>
            <TextInput
              placeholder="搜索视频名称"
              leftSection={<MagnifyingGlass size={16} />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.currentTarget.value)}
              style={{ flex: 1 }}
            />
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              data={[
                { value: 'all', label: '全部状态' },
                { value: 'pending', label: '待审核' },
                { value: 'published', label: '已发布' },
                { value: 'offline', label: '已下架' },
              ]}
              leftSection={<Funnel size={16} />}
              w={150}
            />
            <Select
              value={categoryFilter}
              onChange={setCategoryFilter}
              data={[
                { value: 'all', label: '全部类型' },
                { value: 'course', label: '课程视频' },
                { value: 'independent', label: '独立视频' },
                { value: 'guest_speech', label: '嘉宾讲话' },
              ]}
              w={150}
            />
          </Group>

          {selectedIds.length > 0 && statusFilter === 'pending' && (
            <Group>
              <Text size="sm" c="dimmed">
                已选择 {selectedIds.length} 个视频
              </Text>
              <Button
                size="xs"
                color="green"
                onClick={() => handleBatchReview('approve')}
              >
                批量通过
              </Button>
              <Button
                size="xs"
                color="red"
                onClick={() => handleBatchReview('reject')}
              >
                批量驳回
              </Button>
            </Group>
          )}
        </Stack>
      </Card>

      <Card shadow="sm" padding="lg" radius="md" withBorder>
        {error ? (
          <Center p="xl">
            <Text c="red">{error}</Text>
          </Center>
        ) : loading ? (
          <Center p="xl">
            <Loader size="md" />
          </Center>
        ) : videos.length === 0 ? (
          <Center p="xl">
            <Text c="dimmed">暂无视频数据</Text>
          </Center>
        ) : (
          <>
            <Table striped highlightOnHover verticalSpacing="sm">
              <Table.Thead>
                <Table.Tr>
                  {statusFilter === 'pending' && (
                    <Table.Th style={{ width: 50 }}>
                      <Checkbox
                        checked={selectedIds.length === videos.length && videos.length > 0}
                        indeterminate={selectedIds.length > 0 && selectedIds.length < videos.length}
                        onChange={(e) => handleSelectAll(e.currentTarget.checked)}
                      />
                    </Table.Th>
                  )}
                  <Table.Th>视频名称</Table.Th>
                  <Table.Th>视频类型</Table.Th>
                  <Table.Th>时长</Table.Th>
                  <Table.Th>文件大小</Table.Th>
                  <Table.Th>上传时间</Table.Th>
                  <Table.Th>状态</Table.Th>
                  <Table.Th>操作</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {videos.map((video) => {
                  const statusConfig = STATUS_MAP[video.status] || { label: video.status, color: 'gray' };
                  const isSelected = selectedIds.includes(video.id);

                  return (
                    <Table.Tr key={video.id}>
                      {statusFilter === 'pending' && (
                        <Table.Td>
                          <Checkbox
                            checked={isSelected}
                            onChange={(e) => handleSelect(video.id, e.currentTarget.checked)}
                          />
                        </Table.Td>
                      )}
                      <Table.Td>
                        <Text size="sm" fw={500} lineClamp={1}>
                          {video.videoName}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" c="dimmed">
                          {VIDEO_CATEGORY_MAP[video.videoCategory || ''] || video.videoCategory || '-'}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" c="dimmed">
                          {video.duration || '-'}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" c="dimmed">
                          {formatFileSize(video.fileSize)}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" c="dimmed">
                          {formatDate(video.createdAt)}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Badge color={statusConfig.color} variant="dot">
                          {statusConfig.label}
                        </Badge>
                      </Table.Td>
                      <Table.Td>
                        <Group gap="xs">
                          <Button
                            variant="subtle"
                            size="xs"
                            leftSection={<Play size={14} />}
                            onClick={() => navigate(`/video/review/${video.id}`)}
                          >
                            查看详情
                          </Button>
                        </Group>
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
              </Table.Tbody>
            </Table>
            {total > 0 && (
              <Box mt="md" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Group gap="xs">
                  <Text size="sm" c="dimmed">每页显示：</Text>
                  <Select
                    value={String(pageSize)}
                    onChange={(value) => setPageSize(Number(value))}
                    data={[
                      { value: '5', label: '5条' },
                      { value: '10', label: '10条' },
                      { value: '20', label: '20条' },
                      { value: '50', label: '50条' },
                    ]}
                    size="sm"
                    w={100}
                  />
                </Group>
                <Pagination
                  value={page}
                  onChange={setPage}
                  total={Math.ceil(total / pageSize)}
                  size="sm"
                />
              </Box>
            )}
          </>
        )}
      </Card>
    </Stack>
  );
}
