import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
} from '@phosphor-icons/react';
import {
  Button,
  Group,
  Title,
  Text,
  Paper,
  Grid,
  Badge,
  Stack,
  Modal,
  Textarea,
  Box,
  Loader,
  Center,
  Alert,
  Divider,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { getVideoDetail, reviewVideo } from '../../api/videoReview';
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

export function VideoReviewDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [video, setVideo] = useState<VideoReview | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [approving, setApproving] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [offlining, setOfflining] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  // 获取视频详情
  useEffect(() => {
    const loadVideo = async () => {
      if (!id) return;

      try {
        setLoading(true);
        const response = await getVideoDetail(Number(id));
        if (response.code === 200 && response.data) {
          setVideo(response.data);
          // 初始化状态
          const status = response.data.status;
          setIsPending(status === 'pending');
          setIsPublished(status === 'published');
          setIsOffline(status === 'offline');
        } else {
          notifications.show({
            title: '加载失败',
            message: response.message || '获取视频详情失败',
            color: 'red',
          });
        }
      } catch (error: any) {
        notifications.show({
          title: '加载失败',
          message: error?.message || '获取视频详情失败',
          color: 'red',
        });
      } finally {
        setLoading(false);
      }
    };

    loadVideo();
  }, [id]);

  // 同步 video.status 变化到状态
  useEffect(() => {
    if (video) {
      const status = video.status;
      setIsPending(status === 'pending');
      setIsPublished(status === 'published');
      setIsOffline(status === 'offline');
    }
  }, [video?.status]);

  // 审核通过
  const handleApprove = async () => {
    if (!id) {
      notifications.show({
        title: '错误',
        message: '视频ID不存在',
        color: 'red',
      });
      return;
    }

    setApproving(true);
    try {
      const response = await reviewVideo(Number(id), {
        action: 'approve',
        reason: '审核通过',
      });

      if (response.code === 200 || response.code === 0) {
        // 如果审核接口返回了数据，优先使用审核接口的数据
        if (response.data) {
          setVideo({
            ...response.data,
            status: 'published',
          });
        }
        
        // 立即更新状态
        setIsPending(false);
        setIsPublished(true);
        setIsOffline(false);

        notifications.show({
          title: '审核成功',
          message: '视频已通过审核',
          color: 'green',
        });

        // 立即重新加载完整数据以确保状态和UI同步更新
        try {
          const detailResponse = await getVideoDetail(Number(id));

          if (detailResponse.code === 200 || detailResponse.code === 0) {
            if (detailResponse.data) {
              const detailStatus = detailResponse.data.status;
              // 如果详情接口返回的状态是published，使用详情接口的数据
              if (detailStatus === 'published') {
                setVideo(detailResponse.data);
                setIsPending(false);
                setIsPublished(true);
                setIsOffline(false);
              } else {
                // 如果详情接口返回的状态还是pending，说明后端可能还没更新，保持已发布状态
                if (response.data) {
                  setVideo({
                    ...response.data,
                    status: 'published',
                  });
                } else {
                  setVideo({
                    ...detailResponse.data,
                    status: 'published',
                  });
                }
                setIsPending(false);
                setIsPublished(true);
                setIsOffline(false);
              }
            } else if (response.data) {
              setVideo({
                ...response.data,
                status: 'published',
              });
            } else if (video) {
              setVideo({
                ...video,
                status: 'published',
              });
            }
          } else if (response.data) {
            setVideo({
              ...response.data,
              status: 'published',
            });
          } else if (video) {
            setVideo({
              ...video,
              status: 'published',
            });
          }
        } catch (error) {
          // 如果重新加载失败，使用审核接口返回的数据或本地更新
          if (response.data) {
            setVideo({
              ...response.data,
              status: 'published',
            });
          } else if (video) {
            setVideo({
              ...video,
              status: 'published',
            });
          }
        }
      } else {
        notifications.show({
          title: '审核失败',
          message: response.message || '审核失败，请稍后重试',
          color: 'red',
        });
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || '审核失败，请稍后重试';
      notifications.show({
        title: '审核失败',
        message: errorMessage,
        color: 'red',
      });
    } finally {
      setApproving(false);
    }
  };

  // 审核驳回
  const handleReject = async () => {
    if (!id) {
      notifications.show({
        title: '错误',
        message: '视频ID不存在',
        color: 'red',
      });
      return;
    }

    if (!rejectReason.trim()) {
      notifications.show({
        title: '提示',
        message: '请填写驳回理由',
        color: 'yellow',
      });
      return;
    }

    setRejecting(true);
    try {
      const response = await reviewVideo(Number(id), {
        action: 'reject',
        reason: rejectReason.trim(),
      });

      if (response.code === 200 || response.code === 0) {
        // 如果审核接口返回了数据，优先使用审核接口的数据
        if (response.data) {
          setVideo({
            ...response.data,
            status: 'offline',
          });
        }
        
        // 立即更新状态
        setIsPending(false);
        setIsPublished(false);
        setIsOffline(true);

        notifications.show({
          title: '审核成功',
          message: '视频已驳回',
          color: 'green',
        });
        setShowRejectModal(false);
        setRejectReason('');

        // 立即重新加载完整数据以确保状态和UI同步更新
        try {
          const detailResponse = await getVideoDetail(Number(id));

          if (detailResponse.code === 200 || detailResponse.code === 0) {
            if (detailResponse.data) {
              const detailStatus = detailResponse.data.status;
              // 如果详情接口返回的状态是offline，使用详情接口的数据
              if (detailStatus === 'offline') {
                setVideo(detailResponse.data);
                setIsPending(false);
                setIsPublished(false);
                setIsOffline(true);
              } else {
                // 如果详情接口返回的状态不是offline，说明后端可能还没更新，保持已驳回状态
                if (response.data) {
                  setVideo({
                    ...response.data,
                    status: 'offline',
                  });
                } else {
                  setVideo({
                    ...detailResponse.data,
                    status: 'offline',
                  });
                }
                setIsPending(false);
                setIsPublished(false);
                setIsOffline(true);
              }
            } else if (response.data) {
              setVideo({
                ...response.data,
                status: 'offline',
              });
            } else if (video) {
              setVideo({
                ...video,
                status: 'offline',
              });
            }
          } else if (response.data) {
            setVideo({
              ...response.data,
              status: 'offline',
            });
          } else if (video) {
            setVideo({
              ...video,
              status: 'offline',
            });
          }
        } catch (error) {
          // 如果重新加载失败，使用审核接口返回的数据或本地更新
          if (response.data) {
            setVideo({
              ...response.data,
              status: 'offline',
            });
          } else if (video) {
            setVideo({
              ...video,
              status: 'offline',
            });
          }
        }
      } else {
        notifications.show({
          title: '审核失败',
          message: response.message || '审核失败，请稍后重试',
          color: 'red',
        });
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || '审核失败，请稍后重试';
      notifications.show({
        title: '审核失败',
        message: errorMessage,
        color: 'red',
      });
    } finally {
      setRejecting(false);
    }
  };

  // 下架视频
  const handleOffline = async () => {
    if (!id) {
      notifications.show({
        title: '错误',
        message: '视频ID不存在',
        color: 'red',
      });
      return;
    }

    setOfflining(true);
    try {
      const response = await reviewVideo(Number(id), {
        action: 'offline',
        reason: '视频已下架',
      });

      if (response.code === 200 || response.code === 0) {
        // 如果下架接口返回了数据，优先使用下架接口的数据
        if (response.data) {
          setVideo({
            ...response.data,
            status: 'offline',
          });
        }
        
        // 立即更新状态
        setIsPending(false);
        setIsPublished(false);
        setIsOffline(true);

        notifications.show({
          title: '操作成功',
          message: '视频已下架',
          color: 'green',
        });

        // 立即重新加载完整数据以确保状态和UI同步更新
        try {
          const detailResponse = await getVideoDetail(Number(id));

          if (detailResponse.code === 200 || detailResponse.code === 0) {
            if (detailResponse.data) {
              const detailStatus = detailResponse.data.status;
              // 如果详情接口返回的状态是offline，使用详情接口的数据
              if (detailStatus === 'offline') {
                setVideo(detailResponse.data);
                setIsPending(false);
                setIsPublished(false);
                setIsOffline(true);
              } else {
                // 如果详情接口返回的状态不是offline，说明后端可能还没更新，保持已下架状态
                if (response.data) {
                  setVideo({
                    ...response.data,
                    status: 'offline',
                  });
                } else {
                  setVideo({
                    ...detailResponse.data,
                    status: 'offline',
                  });
                }
                setIsPending(false);
                setIsPublished(false);
                setIsOffline(true);
              }
            } else if (response.data) {
              setVideo({
                ...response.data,
                status: 'offline',
              });
            } else if (video) {
              setVideo({
                ...video,
                status: 'offline',
              });
            }
          } else if (response.data) {
            setVideo({
              ...response.data,
              status: 'offline',
            });
          } else if (video) {
            setVideo({
              ...video,
              status: 'offline',
            });
          }
        } catch (error) {
          // 如果重新加载失败，使用审核接口返回的数据或本地更新
          if (response.data) {
            setVideo({
              ...response.data,
              status: 'offline',
            });
          } else if (video) {
            setVideo({
              ...video,
              status: 'offline',
            });
          }
        }
      } else {
        notifications.show({
          title: '操作失败',
          message: response.message || '下架失败，请稍后重试',
          color: 'red',
        });
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || '下架失败，请稍后重试';
      notifications.show({
        title: '操作失败',
        message: errorMessage,
        color: 'red',
      });
    } finally {
      setOfflining(false);
    }
  };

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

  // 清理视频URL
  const cleanVideoUrl = (url?: string): string => {
    if (!url) return '';
    try {
      let processedUrl = url.trim();
      if (!processedUrl.startsWith('http://') && !processedUrl.startsWith('https://')) {
        if (!processedUrl.startsWith('/')) {
          processedUrl = '/' + processedUrl;
        }
        processedUrl = 'https://doc.corporate-advisory.cn' + processedUrl;
      }
      if (processedUrl.includes('://')) {
        const [protocol, ...pathParts] = processedUrl.split('://');
        const path = pathParts.join('://');
        const cleanedPath = path.replace(/\/+/g, '/');
        return `${protocol}://${cleanedPath}`;
      }
      return processedUrl.replace(/\/+/g, '/');
    } catch (e) {
      return url;
    }
  };

  if (loading) {
    return (
      <Box p="md">
        <Center h={400}>
          <Loader size="lg" />
        </Center>
      </Box>
    );
  }

  if (!video) {
    return (
      <Box p="md">
        <Alert color="red" title="错误">
          视频不存在或已删除
        </Alert>
      </Box>
    );
  }

  const statusConfig = STATUS_MAP[video.status] || { label: video.status, color: 'gray' };

  return (
    <Box 
      p="md" 
      style={{ 
        height: '100%', 
        overflowY: 'auto', 
        overflowX: 'hidden' 
      }}
    >
      <Stack gap="lg">
        {/* 头部 */}
        <Group justify="space-between">
          <Group>
            <Button
              variant="subtle"
              leftSection={<ArrowLeft size={16} />}
              onClick={() => navigate('/video/review')}
            >
              返回列表
            </Button>
            <Title order={2}>视频审核详情</Title>
          </Group>
          <Group>
            <Badge color={statusConfig.color} size="lg" variant="dot">
              {statusConfig.label}
            </Badge>
            {/* 只有待审核状态才显示审核按钮 */}
            {isPending && !isPublished && !isOffline && (
              <>
                <Button
                  color="green"
                  leftSection={<CheckCircle size={16} />}
                  onClick={handleApprove}
                  loading={approving}
                  disabled={approving || rejecting}
                >
                  审核通过
                </Button>
                <Button
                  color="red"
                  leftSection={<XCircle size={16} />}
                  onClick={() => setShowRejectModal(true)}
                  loading={rejecting}
                  disabled={approving || rejecting}
                >
                  审核驳回
                </Button>
              </>
            )}
            {/* 已发布状态显示下架按钮 */}
            {isPublished && !isPending && (
              <Button
                color="orange"
                leftSection={<XCircle size={16} />}
                onClick={handleOffline}
                loading={offlining}
                disabled={offlining}
              >
                下架视频
              </Button>
            )}
          </Group>
        </Group>

        <Grid>
          {/* 左侧：视频信息 */}
          <Grid.Col span={8}>
            <Paper shadow="sm" p="lg" radius="md" withBorder>
              <Stack gap="md">
                <Group justify="space-between">
                  <Title order={3}>{video.videoName}</Title>
                  <Badge color={statusConfig.color} variant="dot">
                    {statusConfig.label}
                  </Badge>
                </Group>

                <Divider />

                <Grid>
                  <Grid.Col span={6}>
                    <Stack gap="xs">
                      <Text size="sm" c="dimmed">视频类型</Text>
                      <Text fw={500}>
                        {VIDEO_CATEGORY_MAP[video.videoCategory || ''] || video.videoCategory || '-'}
                      </Text>
                    </Stack>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Stack gap="xs">
                      <Text size="sm" c="dimmed">视频格式</Text>
                      <Text fw={500}>{video.videoType || '-'}</Text>
                    </Stack>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Stack gap="xs">
                      <Text size="sm" c="dimmed">视频时长</Text>
                      <Text fw={500}>{video.duration || '-'}</Text>
                    </Stack>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Stack gap="xs">
                      <Text size="sm" c="dimmed">文件大小</Text>
                      <Text fw={500}>{formatFileSize(video.fileSize)}</Text>
                    </Stack>
                  </Grid.Col>
                  <Grid.Col span={12}>
                    <Stack gap="xs">
                      <Text size="sm" c="dimmed">视频描述</Text>
                      <Text fw={500}>{video.description || '-'}</Text>
                    </Stack>
                  </Grid.Col>
                  {video.tags && (
                    <Grid.Col span={12}>
                      <Stack gap="xs">
                        <Text size="sm" c="dimmed">标签</Text>
                        <Group gap="xs">
                          {video.tags.split(',').map((tag, index) => (
                            <Badge key={index} variant="light" color="blue">
                              {tag.trim()}
                            </Badge>
                          ))}
                        </Group>
                      </Stack>
                    </Grid.Col>
                  )}
                </Grid>

                {video.videoCategory === 'guest_speech' && (
                  <>
                    <Divider />
                    <Title order={4}>活动信息</Title>
                    <Grid>
                      <Grid.Col span={6}>
                        <Stack gap="xs">
                          <Text size="sm" c="dimmed">活动名称</Text>
                          <Text fw={500}>{video.eventName || '-'}</Text>
                        </Stack>
                      </Grid.Col>
                      <Grid.Col span={6}>
                        <Stack gap="xs">
                          <Text size="sm" c="dimmed">活动主题</Text>
                          <Text fw={500}>{video.eventTheme || '-'}</Text>
                        </Stack>
                      </Grid.Col>
                      <Grid.Col span={6}>
                        <Stack gap="xs">
                          <Text size="sm" c="dimmed">活动日期</Text>
                          <Text fw={500}>{video.eventDate || '-'}</Text>
                        </Stack>
                      </Grid.Col>
                      <Grid.Col span={6}>
                        <Stack gap="xs">
                          <Text size="sm" c="dimmed">活动地点</Text>
                          <Text fw={500}>{video.eventLocation || '-'}</Text>
                        </Stack>
                      </Grid.Col>
                    </Grid>
                  </>
                )}

                <Divider />

                <Stack gap="xs">
                  <Text size="sm" c="dimmed">视频URL</Text>
                  <Box
                    style={{
                      padding: '12px',
                      backgroundColor: 'var(--mantine-color-gray-0)',
                      borderRadius: '4px',
                      wordBreak: 'break-all',
                    }}
                  >
                    <Text size="sm" c="dimmed">{video.videoUrl}</Text>
                  </Box>
                </Stack>

                {video.videoUrl && (
                  <Box>
                    <Text size="sm" c="dimmed" mb="xs">视频预览</Text>
                    <Box
                      style={{
                        position: 'relative',
                        width: '100%',
                        paddingBottom: '56.25%', // 16:9 aspect ratio
                        backgroundColor: 'var(--mantine-color-gray-1)',
                        borderRadius: '8px',
                        overflow: 'hidden',
                      }}
                    >
                      <video
                        controls
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: '100%',
                        }}
                        src={cleanVideoUrl(video.videoUrl)}
                      >
                        您的浏览器不支持视频播放
                      </video>
                    </Box>
                  </Box>
                )}
              </Stack>
            </Paper>
          </Grid.Col>

          {/* 右侧：其他信息 */}
          <Grid.Col span={4}>
            <Paper shadow="sm" p="lg" radius="md" withBorder>
              <Stack gap="md">
                <Title order={4}>基本信息</Title>
                <Divider />
                <Stack gap="sm">
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">视频ID</Text>
                    <Text fw={500}>{video.id}</Text>
                  </Group>
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">企业ID</Text>
                    <Text fw={500}>{video.enterpriseId}</Text>
                  </Group>
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">教师ID</Text>
                    <Text fw={500}>{video.teacherId}</Text>
                  </Group>
                  {video.courseChapterId && (
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">课程章节ID</Text>
                      <Text fw={500}>{video.courseChapterId}</Text>
                    </Group>
                  )}
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">创建时间</Text>
                    <Text fw={500}>{formatDate(video.createdAt)}</Text>
                  </Group>
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">更新时间</Text>
                    <Text fw={500}>{formatDate(video.updatedAt)}</Text>
                  </Group>
                </Stack>
              </Stack>
            </Paper>
          </Grid.Col>
        </Grid>
      </Stack>

      {/* 驳回理由弹窗 */}
      <Modal
        opened={showRejectModal}
        onClose={() => {
          setShowRejectModal(false);
          setRejectReason('');
        }}
        title="审核驳回"
        centered
      >
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            请填写驳回理由，这将帮助教师了解审核未通过的原因。
          </Text>
          <Textarea
            placeholder="请输入驳回理由..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.currentTarget.value)}
            minRows={4}
            autosize
          />
          <Group justify="flex-end">
            <Button
              variant="subtle"
              onClick={() => {
                setShowRejectModal(false);
                setRejectReason('');
              }}
            >
              取消
            </Button>
            <Button
              color="red"
              onClick={handleReject}
              loading={rejecting}
              disabled={rejecting}
            >
              确认驳回
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Box>
  );
}
