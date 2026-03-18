import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table,
  TextInput,
  Select,
  Badge,
  Group,
  Text,
  Paper,
  Button,
  Stack,
  Grid,
  Card,
  SimpleGrid,
  Loader,
  Center,
  Pagination,
  Box,
  ActionIcon,
  Tooltip,
  Modal,
} from '@mantine/core';
import {
  Funnel,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  X,
  Plus,
} from '@phosphor-icons/react';
import { notifications } from '@mantine/notifications';
import {
  getMatchList,
  cancelMatch,
  MatchStatus,
  MatchStatusMap,
  type MatchDetailDTO,
  type GetMatchListParams,
} from '../../api/teacherEnterpriseMatch';

export function MatchList() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<string | null>('all');
  const [teacherFilter, setTeacherFilter] = useState<string>('');
  const [enterpriseFilter, setEnterpriseFilter] = useState<string>('');
  const [matches, setMatches] = useState<MatchDetailDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState({
    pendingCount: 0,
    agreedCount: 0,
    rejectedCount: 0,
    cancelledCount: 0,
  });
  const [cancelModalOpened, setCancelModalOpened] = useState(false);
  const [cancelMatchId, setCancelMatchId] = useState<number | null>(null);
  const searchTimeoutRef = useRef<number | null>(null);

  // 获取匹配列表数据
  useEffect(() => {
    if (searchTimeoutRef.current !== null) {
      window.clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = window.setTimeout(() => {
      const fetchMatches = async () => {
        try {
          setLoading(true);
          setError(null);

          const params: GetMatchListParams = {
            page,
            pageSize,
          };

          if (statusFilter && statusFilter !== 'all') {
            params.matchStatus = parseInt(statusFilter);
          }

          if (teacherFilter && teacherFilter.trim()) {
            params.teacherNameOrEmail = teacherFilter.trim();
          }

          if (enterpriseFilter && enterpriseFilter.trim()) {
            params.companyName = enterpriseFilter.trim();
          }

          const response = await getMatchList(params);

          if (response.data) {
            setMatches(response.data.list || []);
            setTotal(response.data.total || 0);
          } else {
            setMatches([]);
            setTotal(0);
          }

          // 获取统计数据
          const [pendingRes, agreedRes, rejectedRes, cancelledRes] = await Promise.all([
            getMatchList({ page: 1, pageSize: 1, matchStatus: MatchStatus.PENDING }),
            getMatchList({ page: 1, pageSize: 1, matchStatus: MatchStatus.AGREED }),
            getMatchList({ page: 1, pageSize: 1, matchStatus: MatchStatus.REJECTED }),
            getMatchList({ page: 1, pageSize: 1, matchStatus: MatchStatus.CANCELLED }),
          ]);

          setStats({
            pendingCount: pendingRes.data?.total || 0,
            agreedCount: agreedRes.data?.total || 0,
            rejectedCount: rejectedRes.data?.total || 0,
            cancelledCount: cancelledRes.data?.total || 0,
          });
        } catch (err: any) {
          setError(err.message || '获取匹配列表失败，请稍后重试');
          setMatches([]);
          setTotal(0);
        } finally {
          setLoading(false);
        }
      };

      fetchMatches();
    }, 300);

    return () => {
      if (searchTimeoutRef.current !== null) {
        window.clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [page, pageSize, statusFilter, teacherFilter, enterpriseFilter]);

  // 打开取消匹配确认弹框
  const handleCancelMatch = (matchId: number) => {
    setCancelMatchId(matchId);
    setCancelModalOpened(true);
  };

  // 确认取消匹配
  const handleConfirmCancel = async () => {
    if (!cancelMatchId) {
      return;
    }

    try {
      await cancelMatch(cancelMatchId);
      notifications.show({
        title: '成功',
        message: '匹配已取消',
        color: 'green',
      });
      // 关闭弹框
      setCancelModalOpened(false);
      setCancelMatchId(null);
      // 刷新列表
      const params: GetMatchListParams = {
        page,
        pageSize,
      };
      if (statusFilter && statusFilter !== 'all') {
        params.matchStatus = parseInt(statusFilter);
      }
      if (teacherFilter && teacherFilter.trim()) {
        params.teacherNameOrEmail = teacherFilter.trim();
      }
      if (enterpriseFilter && enterpriseFilter.trim()) {
        params.companyName = enterpriseFilter.trim();
      }
      const response = await getMatchList(params);
      if (response.data) {
        setMatches(response.data.list || []);
        setTotal(response.data.total || 0);
      }
    } catch (err: any) {
      notifications.show({
        title: '错误',
        message: err.message || '取消匹配失败',
        color: 'red',
      });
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

  const statsList = [
    { label: '待确认', value: stats.pendingCount, color: 'orange' },
    { label: '已同意', value: stats.agreedCount, color: 'green' },
    { label: '已拒绝', value: stats.rejectedCount, color: 'red' },
    { label: '已取消', value: stats.cancelledCount, color: 'gray' },
  ];

  const rows = matches.map((match) => {
    const statusConfig = getStatusConfig(match.matchStatus);
    const StatusIcon = statusConfig.icon;

    return (
      <Table.Tr key={match.id}>
        <Table.Td>
          <Group gap="sm">
            <div>
              <Text size="sm" fw={500}>
                {match.teacherInfo?.fullName || '未知'}
              </Text>
              <Text size="xs" c="dimmed">
                {match.teacherInfo?.email || ''}
              </Text>
            </div>
          </Group>
        </Table.Td>
        <Table.Td>
          <Text size="sm" fw={500}>
            {match.enterprise?.companyName || '未知企业'}
          </Text>
          <Text size="xs" c="dimmed">
            {match.enterprise?.courseField || ''}
          </Text>
        </Table.Td>
        <Table.Td>
          <Text size="sm">{match.teacherInfo?.subject || '未指定'}</Text>
        </Table.Td>
        <Table.Td>
          <Badge
            variant="light"
            color={statusConfig.color}
            leftSection={<StatusIcon size={14} />}
          >
            {statusConfig.label}
          </Badge>
        </Table.Td>
        <Table.Td>
          <Text size="sm" c="dimmed">
            {match.matchedAt ? new Date(match.matchedAt).toLocaleString('zh-CN') : '-'}
          </Text>
        </Table.Td>
        <Table.Td>
          <Text size="sm" c="dimmed">
            {match.teacherResponseAt
              ? new Date(match.teacherResponseAt).toLocaleString('zh-CN')
              : '-'}
          </Text>
        </Table.Td>
        <Table.Td>
          <Group gap="xs">
            <Tooltip label="查看详情">
              <ActionIcon
                variant="subtle"
                color="blue"
                onClick={() => navigate(`/instructor/match-detail/${match.id}`)}
              >
                <Eye size={16} />
              </ActionIcon>
            </Tooltip>
            {match.matchStatus === MatchStatus.PENDING && match.matchSource === 'admin' && (
              <Tooltip label="取消匹配">
                <ActionIcon
                  variant="subtle"
                  color="red"
                  onClick={() => handleCancelMatch(match.id)}
                >
                  <X size={16} />
                </ActionIcon>
              </Tooltip>
            )}
          </Group>
        </Table.Td>
      </Table.Tr>
    );
  });

  return (
    <Stack gap="lg" p="md">
      {/* 统计卡片 */}
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
        {statsList.map((stat, index) => {
          const Icon =
            stat.label === '待确认'
              ? Clock
              : stat.label === '已同意'
              ? CheckCircle
              : stat.label === '已拒绝'
              ? XCircle
              : X;
          return (
            <Card key={index} padding="lg" radius="md" withBorder>
              <Group justify="space-between">
                <Stack gap={0}>
                  <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                    {stat.label}
                  </Text>
                  <Text fw={700} size="xl" c={stat.color} mt="sm">
                    {stat.value}
                  </Text>
                </Stack>
                <Icon size={32} color={`var(--mantine-color-${stat.color}-6)`} weight="duotone" />
              </Group>
            </Card>
          );
        })}
      </SimpleGrid>

      {/* 搜索和筛选 */}
      <Paper p="md" radius="md" withBorder>
        <Grid align="center">
          <Grid.Col span={{ base: 12, sm: 4 }}>
            <Select
              placeholder="全部状态"
              leftSection={<Funnel size={16} />}
              value={statusFilter}
              onChange={setStatusFilter}
              data={[
                { value: 'all', label: '全部状态' },
                { value: String(MatchStatus.PENDING), label: '待讲师确认' },
                { value: String(MatchStatus.AGREED), label: '讲师已同意' },
                { value: String(MatchStatus.REJECTED), label: '讲师已拒绝' },
                { value: String(MatchStatus.CANCELLED), label: '管理员已取消' },
              ]}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 4 }}>
            <TextInput
              placeholder="讲师名称或邮箱"
              value={teacherFilter}
              onChange={(e) => setTeacherFilter(e.currentTarget.value)}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 4 }}>
            <TextInput
              placeholder="企业名称"
              value={enterpriseFilter}
              onChange={(e) => setEnterpriseFilter(e.currentTarget.value)}
            />
          </Grid.Col>
        </Grid>
      </Paper>

      {/* 操作栏 */}
      <Group justify="space-between">
        <Text size="lg" fw={600}>
          讲师企业匹配管理
        </Text>
        <Button
          leftSection={<Plus size={16} />}
          onClick={() => navigate('/instructor/create-match')}
        >
          创建匹配
        </Button>
      </Group>

      {/* 匹配列表 */}
      <Card withBorder radius="md" p={0}>
        {loading ? (
          <Center p="xl">
            <Loader size="lg" />
          </Center>
        ) : error ? (
          <Center p="xl">
            <Text c="red">{error}</Text>
          </Center>
        ) : (
          <>
            <Table verticalSpacing="md" highlightOnHover>
              <Table.Thead bg="gray.0">
                <Table.Tr>
                  <Table.Th>讲师信息</Table.Th>
                  <Table.Th>企业信息</Table.Th>
                  <Table.Th>专业领域</Table.Th>
                  <Table.Th>匹配状态</Table.Th>
                  <Table.Th>匹配时间</Table.Th>
                  <Table.Th>响应时间</Table.Th>
                  <Table.Th>操作</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {rows.length > 0 ? (
                  rows
                ) : (
                  <Table.Tr>
                    <Table.Td colSpan={7}>
                      <Center p="xl">
                        <Text c="dimmed">暂无数据</Text>
                      </Center>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>

            {total > 0 && (
              <Box
                mt="md"
                p="md"
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <Group gap="xs">
                  <Text size="sm" c="dimmed">
                    每页显示：
                  </Text>
                  <Select
                    value={String(pageSize)}
                    onChange={(value) => setPageSize(Number(value))}
                    data={[
                      { value: '10', label: '10条' },
                      { value: '20', label: '20条' },
                      { value: '50', label: '50条' },
                      { value: '100', label: '100条' },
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

      {/* 取消匹配确认弹框 */}
      <Modal
        opened={cancelModalOpened}
        onClose={() => {
          setCancelModalOpened(false);
          setCancelMatchId(null);
        }}
        title="确认取消"
        centered
      >
        <Text size="sm" mb="md">
          确定要取消该匹配吗？
        </Text>
        <Group justify="flex-end" mt="md">
          <Button
            variant="default"
            onClick={() => {
              setCancelModalOpened(false);
              setCancelMatchId(null);
            }}
          >
            取消
          </Button>
          <Button color="red" onClick={handleConfirmCancel}>
            确定
          </Button>
        </Group>
      </Modal>
    </Stack>
  );
}
