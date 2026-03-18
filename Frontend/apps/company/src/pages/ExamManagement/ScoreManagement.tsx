import { useState, useEffect } from 'react';
import {
  PencilSimple,
  Clock,
  ChartBar,
} from '@phosphor-icons/react';
import {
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
  ActionIcon,
  Modal,
  Textarea,
  NumberInput,
  Tabs,
  Paper,
  Grid,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  getAdminExamAttempts,
  adjustScore,
  handleAppeal,
  getAppeals,
  getExamStatistics,
  type ExamAttempt,
  type ExamStatistics,
} from '../../api/examAttempt';
import { getExams, type Exam } from '../../api/exam';

// 状态映射
const STATUS_MAP: Record<number, { label: string; color: string }> = {
  0: { label: '进行中', color: 'blue' },
  1: { label: '已完成', color: 'green' },
  2: { label: '超时', color: 'orange' },
  3: { label: '放弃', color: 'gray' },
  4: { label: '作弊', color: 'red' },
};

// 申诉状态映射
const APPEAL_STATUS_MAP: Record<number, { label: string; color: string }> = {
  0: { label: '无申诉', color: 'gray' },
  1: { label: '申诉中', color: 'yellow' },
  2: { label: '申诉通过', color: 'green' },
  3: { label: '申诉驳回', color: 'red' },
};

export default function ScoreManagement() {
  const [activeTab, setActiveTab] = useState<string>('list');
  const [examFilter, setExamFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [appealStatusFilter, setAppealStatusFilter] = useState<string>('all');
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [exams, setExams] = useState<Exam[]>([]);

  // 对话框状态
  const [showAdjustScoreModal, setShowAdjustScoreModal] = useState(false);
  const [showAppealModal, setShowAppealModal] = useState(false);
  const [selectedAttempt, setSelectedAttempt] = useState<ExamAttempt | null>(null);
  const [newScore, setNewScore] = useState<number | ''>('');
  const [adjustReason, setAdjustReason] = useState('');
  const [appealAction, setAppealAction] = useState<'approve' | 'reject'>('approve');
  const [appealComment, setAppealComment] = useState('');

  // 统计信息
  const [statistics, setStatistics] = useState<ExamStatistics | null>(null);
  const [selectedExamId, setSelectedExamId] = useState<number | null>(null);

  // 获取试卷列表
  useEffect(() => {
    fetchExams();
  }, []);

  // 获取考试记录列表
  useEffect(() => {
    if (activeTab === 'list') {
      fetchAttempts();
    } else if (activeTab === 'appeals') {
      fetchAppeals();
    } else if (activeTab === 'statistics' && selectedExamId) {
      fetchStatistics(selectedExamId);
    }
  }, [activeTab, page, pageSize, examFilter, statusFilter, appealStatusFilter, selectedExamId]);

  const fetchExams = async () => {
    try {
      // TODO: 获取企业ID
      const enterpriseId = 0; // 临时使用0，实际应从上下文获取
      const response = await getExams(enterpriseId);
      if (response.code === 200 && response.data) {
        setExams(response.data);
      }
    } catch (err) {
      console.error('获取试卷列表失败:', err);
    }
  };

  const fetchAttempts = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        examId: examFilter && examFilter !== '' ? parseInt(examFilter) : undefined,
        status: statusFilter && statusFilter !== 'all' ? parseInt(statusFilter) : undefined,
        page,
        size: pageSize,
      };

      const response = await getAdminExamAttempts(params);
      if (response.code === 200 && response.data) {
        setAttempts(response.data.content || []);
        setTotal(response.data.totalElements || 0);
      } else {
        setError(response.message || '获取考试记录失败');
        setAttempts([]);
        setTotal(0);
      }
    } catch (err: any) {
      console.error('获取考试记录失败:', err);
      setError(err.message || '获取考试记录失败');
      setAttempts([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  const fetchAppeals = async () => {
    try {
      setLoading(true);
      setError(null);

      const status = appealStatusFilter && appealStatusFilter !== 'all' 
        ? parseInt(appealStatusFilter) 
        : undefined;

      const response = await getAppeals(status, page, pageSize);
      if (response.code === 200 && response.data) {
        setAttempts(response.data.content || []);
        setTotal(response.data.totalElements || 0);
      } else {
        setError(response.message || '获取申诉列表失败');
        setAttempts([]);
        setTotal(0);
      }
    } catch (err: any) {
      console.error('获取申诉列表失败:', err);
      setError(err.message || '获取申诉列表失败');
      setAttempts([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async (examId: number) => {
    try {
      const response = await getExamStatistics(examId);
      if (response.code === 200 && response.data) {
        setStatistics(response.data);
      }
    } catch (err) {
      console.error('获取统计信息失败:', err);
      notifications.show({
        title: '错误',
        message: '获取统计信息失败',
        color: 'red',
      });
    }
  };

  const handleAdjustScore = (attempt: ExamAttempt) => {
    setSelectedAttempt(attempt);
    setNewScore(attempt.totalScore || 0);
    setAdjustReason('');
    setShowAdjustScoreModal(true);
  };

  const confirmAdjustScore = async () => {
    if (!selectedAttempt || newScore === '') return;

    try {
      const response = await adjustScore(selectedAttempt.id, {
        newScore: Number(newScore),
        reason: adjustReason,
      });
      if (response.code === 200) {
        notifications.show({
          title: '成功',
          message: '分数调整成功',
          color: 'green',
        });
        setShowAdjustScoreModal(false);
        setSelectedAttempt(null);
        fetchAttempts();
      } else {
        throw new Error(response.message || '调整分数失败');
      }
    } catch (error: any) {
      notifications.show({
        title: '错误',
        message: error.message || '调整分数失败',
        color: 'red',
      });
    }
  };

  const handleAppealAction = (attempt: ExamAttempt) => {
    setSelectedAttempt(attempt);
    setAppealAction('approve');
    setAppealComment('');
    setShowAppealModal(true);
  };

  const confirmHandleAppeal = async () => {
    if (!selectedAttempt) return;

    try {
      const response = await handleAppeal(selectedAttempt.id, {
        action: appealAction,
        comment: appealComment,
      });
      if (response.code === 200) {
        notifications.show({
          title: '成功',
          message: '申诉处理成功',
          color: 'green',
        });
        setShowAppealModal(false);
        setSelectedAttempt(null);
        if (activeTab === 'appeals') {
          fetchAppeals();
        } else {
          fetchAttempts();
        }
      } else {
        throw new Error(response.message || '处理申诉失败');
      }
    } catch (error: any) {
      notifications.show({
        title: '错误',
        message: error.message || '处理申诉失败',
        color: 'red',
      });
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    try {
      const date = new Date(dateStr);
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="h-full w-full flex flex-col overflow-hidden p-6">
      <Stack gap="md" className="h-full">
        {/* 头部 */}
        <Card
          p="lg"
          style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          }}
        >
          <Text fw={600} size="xl" mb="md">
            评分管理
          </Text>

          <Tabs value={activeTab} onChange={(value) => setActiveTab(value || 'list')}>
            <Tabs.List>
              <Tabs.Tab value="list" leftSection={<ChartBar size={18} />}>
                考试记录
              </Tabs.Tab>
              <Tabs.Tab value="appeals" leftSection={<Clock size={18} />}>
                申诉处理
              </Tabs.Tab>
              <Tabs.Tab value="statistics" leftSection={<ChartBar size={18} />}>
                评分统计
              </Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="list" pt="md">
              <Group gap="md">
                <Select
                  placeholder="选择试卷"
                  value={examFilter}
                  onChange={(value) => setExamFilter(value || '')}
                  data={[
                    { value: '', label: '全部试卷' },
                    ...exams.map((exam) => ({
                      value: exam.id?.toString() || '',
                      label: exam.title,
                    })),
                  ]}
                  style={{ width: 200 }}
                  clearable
                />
                <Select
                  placeholder="筛选状态"
                  value={statusFilter}
                  onChange={(value) => setStatusFilter(value || 'all')}
                  data={[
                    { value: 'all', label: '全部状态' },
                    { value: '0', label: '进行中' },
                    { value: '1', label: '已完成' },
                    { value: '2', label: '超时' },
                    { value: '3', label: '放弃' },
                    { value: '4', label: '作弊' },
                  ]}
                  style={{ width: 150 }}
                />
              </Group>
            </Tabs.Panel>

            <Tabs.Panel value="appeals" pt="md">
              <Select
                placeholder="筛选申诉状态"
                value={appealStatusFilter}
                onChange={(value) => setAppealStatusFilter(value || 'all')}
                data={[
                  { value: 'all', label: '全部状态' },
                  { value: '1', label: '申诉中' },
                  { value: '2', label: '申诉通过' },
                  { value: '3', label: '申诉驳回' },
                ]}
                style={{ width: 200 }}
              />
            </Tabs.Panel>

            <Tabs.Panel value="statistics" pt="md">
              <Select
                placeholder="选择试卷查看统计"
                value={selectedExamId?.toString() || ''}
                onChange={(value) => setSelectedExamId(value ? parseInt(value) : null)}
                data={exams.map((exam) => ({
                  value: exam.id?.toString() || '',
                  label: exam.title,
                }))}
                style={{ width: 300 }}
                clearable
              />
            </Tabs.Panel>
          </Tabs>
        </Card>

        {/* 内容区域 */}
        <Card
          p="lg"
          style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            flex: 1,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {activeTab === 'list' && (
            <>
              {loading ? (
                <Center h={400}>
                  <Loader size="lg" />
                </Center>
              ) : error ? (
                <Center h={400}>
                  <Text c="red">{error}</Text>
                </Center>
              ) : attempts.length === 0 ? (
                <Center h={400}>
                  <Text c="dimmed" size="lg">
                    暂无考试记录
                  </Text>
                </Center>
              ) : (
                <>
                  <Table.ScrollContainer minWidth={1000}>
                    <Table verticalSpacing="md" highlightOnHover>
                      <Table.Thead>
                        <Table.Tr>
                          <Table.Th>考生ID</Table.Th>
                          <Table.Th>试卷</Table.Th>
                          <Table.Th>得分</Table.Th>
                          <Table.Th>是否通过</Table.Th>
                          <Table.Th>状态</Table.Th>
                          <Table.Th>申诉状态</Table.Th>
                          <Table.Th>完成时间</Table.Th>
                          <Table.Th style={{ textAlign: 'right', position: 'sticky', right: 0, backgroundColor: 'white', zIndex: 10 }}>操作</Table.Th>
                        </Table.Tr>
                      </Table.Thead>
                      <Table.Tbody>
                        {attempts.map((attempt) => {
                          const status = STATUS_MAP[attempt.status ?? 0];
                          const appealStatus = APPEAL_STATUS_MAP[attempt.appealStatus ?? 0];
                          return (
                            <Table.Tr key={attempt.id}>
                              <Table.Td>{attempt.userId}</Table.Td>
                              <Table.Td>
                                <Text size="sm">{attempt.examTitle || `试卷${attempt.examId}`}</Text>
                              </Table.Td>
                              <Table.Td>
                                <Text fw={500} size="sm">
                                  {attempt.totalScore?.toFixed(2) || '-'} 分
                                </Text>
                              </Table.Td>
                              <Table.Td>
                                {attempt.isPassed ? (
                                  <Badge color="green" variant="light">
                                    通过
                                  </Badge>
                                ) : (
                                  <Badge color="red" variant="light">
                                    未通过
                                  </Badge>
                                )}
                              </Table.Td>
                              <Table.Td>
                                <Badge color={status.color} variant="light">
                                  {status.label}
                                </Badge>
                              </Table.Td>
                              <Table.Td>
                                <Badge color={appealStatus.color} variant="light">
                                  {appealStatus.label}
                                </Badge>
                              </Table.Td>
                              <Table.Td>
                                <Text size="sm">{formatDate(attempt.finishedAt)}</Text>
                              </Table.Td>
                              <Table.Td style={{ position: 'sticky', right: 0, backgroundColor: 'white', zIndex: 10 }}>
                                <Group gap="xs" justify="flex-end">
                                  {attempt.status === 1 && (
                                    <ActionIcon
                                      variant="light"
                                      color="orange"
                                      onClick={() => handleAdjustScore(attempt)}
                                      title="调整分数"
                                    >
                                      <PencilSimple size={18} />
                                    </ActionIcon>
                                  )}
                                  {attempt.appealStatus === 1 && (
                                    <ActionIcon
                                      variant="light"
                                      color="yellow"
                                      onClick={() => handleAppealAction(attempt)}
                                      title="处理申诉"
                                    >
                                      <Clock size={18} />
                                    </ActionIcon>
                                  )}
                                </Group>
                              </Table.Td>
                            </Table.Tr>
                          );
                        })}
                      </Table.Tbody>
                    </Table>
                  </Table.ScrollContainer>

                  <Box mt="md">
                    <Group justify="space-between" align="center">
                      <Text size="sm" c="dimmed">
                        共{total}条，第{page + 1}/{Math.max(1, Math.ceil(total / pageSize))}页
                      </Text>
                      <Pagination
                        total={Math.max(1, Math.ceil(total / pageSize))}
                        value={page + 1}
                        onChange={(value) => setPage(value - 1)}
                        size="sm"
                      />
                    </Group>
                  </Box>
                </>
              )}
            </>
          )}

          {activeTab === 'appeals' && (
            <>
              {loading ? (
                <Center h={400}>
                  <Loader size="lg" />
                </Center>
              ) : error ? (
                <Center h={400}>
                  <Text c="red">{error}</Text>
                </Center>
              ) : attempts.length === 0 ? (
                <Center h={400}>
                  <Text c="dimmed" size="lg">
                    暂无申诉记录
                  </Text>
                </Center>
              ) : (
                <>
                  <Table.ScrollContainer minWidth={1000}>
                    <Table verticalSpacing="md" highlightOnHover>
                      <Table.Thead>
                        <Table.Tr>
                          <Table.Th>考生ID</Table.Th>
                          <Table.Th>试卷</Table.Th>
                          <Table.Th>得分</Table.Th>
                          <Table.Th>申诉状态</Table.Th>
                          <Table.Th>申诉原因</Table.Th>
                          <Table.Th>申诉时间</Table.Th>
                          <Table.Th style={{ textAlign: 'right', position: 'sticky', right: 0, backgroundColor: 'white', zIndex: 10 }}>操作</Table.Th>
                        </Table.Tr>
                      </Table.Thead>
                      <Table.Tbody>
                        {attempts.map((attempt) => {
                          const appealStatus = APPEAL_STATUS_MAP[attempt.appealStatus ?? 0];
                          return (
                            <Table.Tr key={attempt.id}>
                              <Table.Td>{attempt.userId}</Table.Td>
                              <Table.Td>
                                <Text size="sm">{attempt.examTitle || `试卷${attempt.examId}`}</Text>
                              </Table.Td>
                              <Table.Td>
                                <Text fw={500} size="sm">
                                  {attempt.totalScore?.toFixed(2) || '-'} 分
                                </Text>
                              </Table.Td>
                              <Table.Td>
                                <Badge color={appealStatus.color} variant="light">
                                  {appealStatus.label}
                                </Badge>
                              </Table.Td>
                              <Table.Td>
                                <Text size="sm" lineClamp={2}>
                                  {attempt.appealReason || '-'}
                                </Text>
                              </Table.Td>
                              <Table.Td>
                                <Text size="sm">{formatDate(attempt.appealAt)}</Text>
                              </Table.Td>
                              <Table.Td style={{ position: 'sticky', right: 0, backgroundColor: 'white', zIndex: 10 }}>
                                <Group gap="xs" justify="flex-end">
                                  {attempt.appealStatus === 1 && (
                                    <ActionIcon
                                      variant="light"
                                      color="yellow"
                                      onClick={() => handleAppealAction(attempt)}
                                      title="处理申诉"
                                    >
                                      <Clock size={18} />
                                    </ActionIcon>
                                  )}
                                </Group>
                              </Table.Td>
                            </Table.Tr>
                          );
                        })}
                      </Table.Tbody>
                    </Table>
                  </Table.ScrollContainer>

                  <Box mt="md">
                    <Group justify="space-between" align="center">
                      <Text size="sm" c="dimmed">
                        共{total}条，第{page + 1}/{Math.max(1, Math.ceil(total / pageSize))}页
                      </Text>
                      <Pagination
                        total={Math.max(1, Math.ceil(total / pageSize))}
                        value={page + 1}
                        onChange={(value) => setPage(value - 1)}
                        size="sm"
                      />
                    </Group>
                  </Box>
                </>
              )}
            </>
          )}

          {activeTab === 'statistics' && (
            <>
              {!selectedExamId ? (
                <Center h={400}>
                  <Text c="dimmed" size="lg">
                    请选择试卷查看统计信息
                  </Text>
                </Center>
              ) : statistics ? (
                <Grid>
                  <Grid.Col span={3}>
                    <Paper p="md" withBorder>
                      <Text size="sm" c="dimmed" mb="xs">
                        参考人数
                      </Text>
                      <Text size="xl" fw={700}>
                        {statistics.totalAttempts}
                      </Text>
                    </Paper>
                  </Grid.Col>
                  <Grid.Col span={3}>
                    <Paper p="md" withBorder>
                      <Text size="sm" c="dimmed" mb="xs">
                        通过人数
                      </Text>
                      <Text size="xl" fw={700} c="green">
                        {statistics.passedCount}
                      </Text>
                    </Paper>
                  </Grid.Col>
                  <Grid.Col span={3}>
                    <Paper p="md" withBorder>
                      <Text size="sm" c="dimmed" mb="xs">
                        通过率
                      </Text>
                      <Text size="xl" fw={700}>
                        {statistics.passRate}%
                      </Text>
                    </Paper>
                  </Grid.Col>
                  <Grid.Col span={3}>
                    <Paper p="md" withBorder>
                      <Text size="sm" c="dimmed" mb="xs">
                        平均分
                      </Text>
                      <Text size="xl" fw={700}>
                        {statistics.averageScore}
                      </Text>
                    </Paper>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Paper p="md" withBorder>
                      <Text size="sm" c="dimmed" mb="xs">
                        最高分
                      </Text>
                      <Text size="xl" fw={700} c="green">
                        {statistics.maxScore}
                      </Text>
                    </Paper>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Paper p="md" withBorder>
                      <Text size="sm" c="dimmed" mb="xs">
                        最低分
                      </Text>
                      <Text size="xl" fw={700} c="red">
                        {statistics.minScore}
                      </Text>
                    </Paper>
                  </Grid.Col>
                  <Grid.Col span={12}>
                    <Paper p="md" withBorder>
                      <Text size="sm" c="dimmed" mb="md">
                        分数分布
                      </Text>
                      <Stack gap="xs">
                        <Group justify="space-between">
                          <Text size="sm">0-60分</Text>
                          <Text fw={500}>{statistics.scoreDistribution['0-60']}人</Text>
                        </Group>
                        <Group justify="space-between">
                          <Text size="sm">60-70分</Text>
                          <Text fw={500}>{statistics.scoreDistribution['60-70']}人</Text>
                        </Group>
                        <Group justify="space-between">
                          <Text size="sm">70-80分</Text>
                          <Text fw={500}>{statistics.scoreDistribution['70-80']}人</Text>
                        </Group>
                        <Group justify="space-between">
                          <Text size="sm">80-90分</Text>
                          <Text fw={500}>{statistics.scoreDistribution['80-90']}人</Text>
                        </Group>
                        <Group justify="space-between">
                          <Text size="sm">90-100分</Text>
                          <Text fw={500}>{statistics.scoreDistribution['90-100']}人</Text>
                        </Group>
                      </Stack>
                    </Paper>
                  </Grid.Col>
                </Grid>
              ) : (
                <Center h={400}>
                  <Loader size="lg" />
                </Center>
              )}
            </>
          )}
        </Card>
      </Stack>

      {/* 调整分数对话框 */}
      <Modal
        opened={showAdjustScoreModal}
        onClose={() => {
          setShowAdjustScoreModal(false);
          setSelectedAttempt(null);
          setNewScore('');
          setAdjustReason('');
        }}
        title="调整分数"
        centered
      >
        <Stack gap="md">
          <NumberInput
            label="新分数"
            value={newScore}
            onChange={(value) => {
              if (value === '' || value === null || value === undefined) {
                setNewScore('');
              } else {
                const numValue = typeof value === 'number' ? value : Number(value);
                setNewScore(isNaN(numValue) ? '' : numValue);
              }
            }}
            min={0}
            max={100}
            decimalScale={2}
            required
          />
          <Textarea
            label="调整原因"
            placeholder="请输入调整原因"
            value={adjustReason}
            onChange={(e) => setAdjustReason(e.target.value)}
            minRows={3}
          />
          <Group justify="flex-end" mt="md">
            <Button
              variant="subtle"
              onClick={() => {
                setShowAdjustScoreModal(false);
                setSelectedAttempt(null);
                setNewScore('');
                setAdjustReason('');
              }}
            >
              取消
            </Button>
            <Button color="orange" onClick={confirmAdjustScore}>
              确认调整
            </Button>
          </Group>
        </Stack>
      </Modal>

      {/* 处理申诉对话框 */}
      <Modal
        opened={showAppealModal}
        onClose={() => {
          setShowAppealModal(false);
          setSelectedAttempt(null);
          setAppealAction('approve');
          setAppealComment('');
        }}
        title="处理申诉"
        centered
      >
        <Stack gap="md">
          <Select
            label="处理动作"
            value={appealAction}
            onChange={(value) => setAppealAction((value as 'approve' | 'reject') || 'approve')}
            data={[
              { value: 'approve', label: '通过' },
              { value: 'reject', label: '驳回' },
            ]}
          />
          <Textarea
            label="处理意见"
            placeholder="请输入处理意见"
            value={appealComment}
            onChange={(e) => setAppealComment(e.target.value)}
            minRows={3}
          />
          <Group justify="flex-end" mt="md">
            <Button
              variant="subtle"
              onClick={() => {
                setShowAppealModal(false);
                setSelectedAttempt(null);
                setAppealAction('approve');
                setAppealComment('');
              }}
            >
              取消
            </Button>
            <Button
              color={appealAction === 'approve' ? 'green' : 'red'}
              onClick={confirmHandleAppeal}
            >
              确认处理
            </Button>
          </Group>
        </Stack>
      </Modal>
    </div>
  );
}

