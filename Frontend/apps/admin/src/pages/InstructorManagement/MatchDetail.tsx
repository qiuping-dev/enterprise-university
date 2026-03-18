import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Button,
  Group,
  Title,
  Text,
  Badge,
  Stack,
  Grid,
  Card,
  Loader,
  Center,
  Timeline,
  Divider,
  Modal,
  Alert,
  Box,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  ArrowLeft,
  User,
  Building,
  Clock,
  CheckCircle,
  XCircle,
  X,
  Envelope,
  FileText,
} from '@phosphor-icons/react';
import {
  getMatchDetail,
  cancelMatch,
  MatchStatus,
  MatchStatusMap,
  type MatchDetailDTO,
} from '../../api/teacherEnterpriseMatch';

export function MatchDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [match, setMatch] = useState<MatchDetailDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelModalOpened, setCancelModalOpened] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const fetchMatchDetail = async () => {
      if (!id) {
        setError('匹配ID不存在');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const response = await getMatchDetail(parseInt(id));
        if (response.data) {
          setMatch(response.data);
        } else {
          setError('未找到匹配记录');
        }
      } catch (err: any) {
        setError(err.message || '获取匹配详情失败');
      } finally {
        setLoading(false);
      }
    };

    fetchMatchDetail();
  }, [id]);

  const handleCancelMatch = async () => {
    if (!id) return;

    try {
      setCancelling(true);
      await cancelMatch(parseInt(id));
      notifications.show({
        title: '成功',
        message: '匹配已取消',
        color: 'green',
      });
      setCancelModalOpened(false);
      // 刷新详情
      const response = await getMatchDetail(parseInt(id));
      if (response.data) {
        setMatch(response.data);
      }
    } catch (err: any) {
      notifications.show({
        title: '错误',
        message: err.message || '取消匹配失败',
        color: 'red',
      });
    } finally {
      setCancelling(false);
    }
  };

  const getStatusConfig = (status: number) => {
    switch (status) {
      case MatchStatus.PENDING:
        return { icon: Clock, color: 'orange', label: MatchStatusMap[status] };
      case MatchStatus.AGREED:
        return { icon: CheckCircle, color: 'green', label: MatchStatusMap[status] };
      case MatchStatus.REJECTED:
        return { icon: XCircle, color: 'red', label: MatchStatusMap[status] };
      case MatchStatus.CANCELLED:
        return { icon: X, color: 'gray', label: MatchStatusMap[status] };
      default:
        return { icon: Clock, color: 'gray', label: '未知' };
    }
  };

  if (loading) {
    return (
      <Box style={{ height: '100%', overflow: 'auto' }}>
        <Center p="xl" style={{ height: '100%' }}>
          <Loader size="lg" />
        </Center>
      </Box>
    );
  }

  if (error || !match) {
    return (
      <Box style={{ height: '100%', overflow: 'auto' }}>
        <Stack gap="md" p="md">
          <Group>
            <Button
              variant="subtle"
              leftSection={<ArrowLeft size={16} />}
              onClick={() => navigate('/instructor/assignment')}
            >
              返回列表
            </Button>
          </Group>
          <Alert color="red">{error || '未找到匹配记录'}</Alert>
        </Stack>
      </Box>
    );
  }

  const statusConfig = getStatusConfig(match.matchStatus);
  const StatusIcon = statusConfig.icon;

  return (
    <Box style={{ height: '100%', overflow: 'auto' }}>
      <Stack gap="lg" p="md">
        {/* 头部 */}
        <Group justify="space-between">
          <Group>
            <Button
              variant="subtle"
              leftSection={<ArrowLeft size={16} />}
              onClick={() => navigate('/instructor/assignment')}
            >
              返回列表
            </Button>
            <Title order={2}>匹配详情</Title>
          </Group>
          {match.matchStatus === MatchStatus.PENDING && match.matchSource === 'admin' && (
            <Button
              variant="light"
              color="red"
              leftSection={<X size={16} />}
              onClick={() => setCancelModalOpened(true)}
            >
              取消匹配
            </Button>
          )}
        </Group>

      {/* 状态卡片 */}
      <Card withBorder radius="md" p="lg">
        <Group>
          <StatusIcon size={32} color={`var(--mantine-color-${statusConfig.color}-6)`} />
          <div>
            <Text size="lg" fw={600}>
              匹配状态
            </Text>
            <Badge
              size="lg"
              variant="light"
              color={statusConfig.color}
              leftSection={<StatusIcon size={16} />}
            >
              {statusConfig.label}
            </Badge>
          </div>
        </Group>
      </Card>

      <Grid>
        {/* 讲师信息 */}
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card withBorder radius="md" p="lg">
            <Stack gap="md">
              <Group>
                <User size={24} />
                <Title order={3}>讲师信息</Title>
              </Group>
              <Divider />
              <Stack gap="xs">
                <Group>
                  <Text size="sm" c="dimmed" w={100}>
                    姓名：
                  </Text>
                  <Text fw={500}>{match.teacherInfo?.fullName || '未知'}</Text>
                </Group>
                <Group>
                  <Text size="sm" c="dimmed" w={100}>
                    邮箱：
                  </Text>
                  <Group gap={4}>
                    <Envelope size={16} />
                    <Text>{match.teacherInfo?.email || '-'}</Text>
                  </Group>
                </Group>
                <Group>
                  <Text size="sm" c="dimmed" w={100}>
                    专业领域：
                  </Text>
                  <Text>{match.teacherInfo?.subject || '未指定'}</Text>
                </Group>
              </Stack>
            </Stack>
          </Card>
        </Grid.Col>

        {/* 企业信息 */}
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card withBorder radius="md" p="lg">
            <Stack gap="md">
              <Group>
                <Building size={24} />
                <Title order={3}>企业信息</Title>
              </Group>
              <Divider />
              <Stack gap="xs">
                <Group>
                  <Text size="sm" c="dimmed" w={100}>
                    企业名称：
                  </Text>
                  <Text fw={500}>{match.enterprise?.companyName || '未知'}</Text>
                </Group>
                <Group>
                  <Text size="sm" c="dimmed" w={100}>
                    课程领域：
                  </Text>
                  <Text>{match.enterprise?.courseField || '-'}</Text>
                </Group>
                <Group>
                  <Text size="sm" c="dimmed" w={100}>
                    企业简介：
                  </Text>
                  <Text size="sm" style={{ flex: 1 }}>
                    {match.enterprise?.companyIntro || '-'}
                  </Text>
                </Group>
                <Group>
                  <Text size="sm" c="dimmed" w={100}>
                    建设目标：
                  </Text>
                  <Text size="sm" style={{ flex: 1 }}>
                    {match.enterprise?.universityGoals || '-'}
                  </Text>
                </Group>
              </Stack>
            </Stack>
          </Card>
        </Grid.Col>
      </Grid>

      {/* 匹配信息 */}
      <Card withBorder radius="md" p="lg">
        <Stack gap="md">
          <Group>
            <FileText size={24} />
            <Title order={3}>匹配信息</Title>
          </Group>
          <Divider />
          <Stack gap="md">
            <Group>
              <Text size="sm" c="dimmed" w={120}>
                匹配原因：
              </Text>
              <Text style={{ flex: 1 }}>{match.matchReason || '未填写'}</Text>
            </Group>
            <Group>
              <Text size="sm" c="dimmed" w={120}>
                匹配操作人：
              </Text>
              <Text>{match.matchedBy || '-'}</Text>
            </Group>
            <Group>
              <Text size="sm" c="dimmed" w={120}>
                匹配时间：
              </Text>
              <Text>
                {match.matchedAt
                  ? new Date(match.matchedAt).toLocaleString('zh-CN')
                  : '-'}
              </Text>
            </Group>
            {match.teacherResponseAt && (
              <Group>
                <Text size="sm" c="dimmed" w={120}>
                  讲师响应时间：
                </Text>
                <Text>
                  {new Date(match.teacherResponseAt).toLocaleString('zh-CN')}
                </Text>
              </Group>
            )}
            {match.teacherResponseComment && (
              <Group>
                <Text size="sm" c="dimmed" w={120}>
                  讲师响应备注：
                </Text>
                <Text style={{ flex: 1 }}>{match.teacherResponseComment}</Text>
              </Group>
            )}
          </Stack>
        </Stack>
      </Card>

      {/* 时间线 */}
      <Card withBorder radius="md" p="lg">
        <Stack gap="md">
          <Title order={3}>匹配流程</Title>
          <Divider />
          <Timeline active={match.matchStatus} bulletSize={24} lineWidth={2}>
            <Timeline.Item
              bullet={<Clock size={12} />}
              title="创建匹配"
              color="blue"
            >
              <Text c="dimmed" size="sm">
                {match.matchedAt
                  ? new Date(match.matchedAt).toLocaleString('zh-CN')
                  : '未知时间'}
              </Text>
            </Timeline.Item>
            {match.matchStatus >= MatchStatus.AGREED && (
              <Timeline.Item
                bullet={<CheckCircle size={12} />}
                title="讲师已同意"
                color="green"
              >
                <Text c="dimmed" size="sm">
                  {match.teacherResponseAt
                    ? new Date(match.teacherResponseAt).toLocaleString('zh-CN')
                    : '未知时间'}
                </Text>
              </Timeline.Item>
            )}
            {match.matchStatus === MatchStatus.REJECTED && (
              <Timeline.Item
                bullet={<XCircle size={12} />}
                title="讲师已拒绝"
                color="red"
              >
                <Text c="dimmed" size="sm">
                  {match.teacherResponseAt
                    ? new Date(match.teacherResponseAt).toLocaleString('zh-CN')
                    : '未知时间'}
                </Text>
                {match.teacherResponseComment && (
                  <Text c="dimmed" size="sm" mt="xs">
                    备注：{match.teacherResponseComment}
                  </Text>
                )}
              </Timeline.Item>
            )}
            {match.matchStatus === MatchStatus.CANCELLED && (
              <Timeline.Item
                bullet={<X size={12} />}
                title="管理员已取消"
                color="gray"
              >
                <Text c="dimmed" size="sm">匹配已取消</Text>
              </Timeline.Item>
            )}
          </Timeline>
        </Stack>
      </Card>

        {/* 取消匹配确认弹窗 */}
        <Modal
          opened={cancelModalOpened}
          onClose={() => setCancelModalOpened(false)}
          title="确认取消匹配"
          centered
        >
          <Stack gap="md">
            <Text>确定要取消该匹配吗？此操作不可撤销。</Text>
            <Group justify="flex-end">
              <Button variant="subtle" onClick={() => setCancelModalOpened(false)}>
                取消
              </Button>
              <Button color="red" onClick={handleCancelMatch} loading={cancelling}>
                确认取消
              </Button>
            </Group>
          </Stack>
        </Modal>
      </Stack>
    </Box>
  );
}
