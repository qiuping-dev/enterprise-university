import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MagnifyingGlass,
  PencilSimple,
  Eye,
  Prohibit,
  Plus,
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
  ActionIcon,
  Modal,
  Textarea,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { getExams, takeDownExam, type Exam } from '../../api/exam';
import { getCourseChapterById } from '../../api/courseChapter';
import { getApplicationList } from '../../api/application';
import type { ApplicationRaw } from '../../api/types/application';
import { ExamDetailDialog } from './components/ExamDetailDialog';

// 状态映射
const STATUS_MAP: Record<number, { label: string; color: string }> = {
  0: { label: '草稿', color: 'gray' },
  1: { label: '已发布', color: 'green' },
  2: { label: '已下架', color: 'yellow' },
  3: { label: '已过期', color: 'red' },
};

// 考试模式映射
const EXAM_MODE_MAP: Record<number, string> = {
  0: '固定题',
  1: '随机题目',
  2: '随机选项',
};

interface Enterprise {
  id: number;
  enterpriseId: number;
  name: string;
}

export default function ExamList() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>('all');
  const [selectedEnterpriseId, setSelectedEnterpriseId] = useState<number | null>(null);
  const [enterprises, setEnterprises] = useState<Enterprise[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const searchTimeoutRef = useRef<number | null>(null);

  // 操作对话框状态
  const [showTakeDownModal, setShowTakeDownModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [selectedExamId, setSelectedExamId] = useState<number | null>(null);
  const [takeDownReason, setTakeDownReason] = useState('');
  // 课程名称映射：courseChapterId -> courseName
  const [courseNameMap, setCourseNameMap] = useState<Record<number, string>>({});

  // 加载企业列表
  useEffect(() => {
    const loadEnterprises = async () => {
      try {
        const applicationsResponse = await getApplicationList({
          page: 1,
          pageSize: 1000,
          status: 1, // 审核通过
        });
        
        let applications: ApplicationRaw[] = [];
        if (applicationsResponse.data) {
          if (Array.isArray(applicationsResponse.data)) {
            applications = applicationsResponse.data;
          } else if ('list' in applicationsResponse.data) {
            applications = applicationsResponse.data.list;
          }
        }
        
        const enterprisesData = applications
          .filter((app: ApplicationRaw) => app.enterpriseId != null && app.enterpriseId !== undefined)
          .map((app: ApplicationRaw) => ({
            id: app.id,
            enterpriseId: app.enterpriseId!,
            name: app.companyName,
          }));
        
        setEnterprises(enterprisesData);
      } catch (error: any) {
      }
    };

    loadEnterprises();
  }, []);

  // 获取试卷列表
  useEffect(() => {
    if (searchTimeoutRef.current !== null) {
      window.clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = window.setTimeout(() => {
      fetchExams();
    }, 300);

    return () => {
      if (searchTimeoutRef.current !== null) {
        window.clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchTerm, statusFilter, selectedEnterpriseId, page, pageSize]);

  // 批量获取课程名称
  const fetchCourseNames = async (courseChapterIds: number[]) => {
    const uniqueIds = [...new Set(courseChapterIds.filter(id => id > 0))];
    if (uniqueIds.length === 0) return {};

    const nameMap: Record<number, string> = {};
    
    // 并行获取所有课程信息
    await Promise.all(
      uniqueIds.map(async (id) => {
        try {
          const response = await getCourseChapterById(id);
          if (response.code === 200 && response.data) {
            nameMap[id] = response.data.name;
          }
        } catch (error) {
          nameMap[id] = '未知课程';
        }
      })
    );

    return nameMap;
  };

  const fetchExams = async () => {
    try {
      setLoading(true);
      setError(null);

      // 传递企业ID参数（如果已选择）
      const response = await getExams(selectedEnterpriseId || undefined);
      
      if (response.code === 200 && response.data) {
        let filteredExams = response.data;

        // 收集所有需要查询的 courseChapterId
        const courseChapterIds = filteredExams
          .map(exam => exam.courseChapterId)
          .filter(id => id !== undefined && id > 0) as number[];

        // 批量获取课程名称
        if (courseChapterIds.length > 0) {
          const nameMap = await fetchCourseNames(courseChapterIds);
          setCourseNameMap(nameMap);
        } else {
          setCourseNameMap({});
        }

        // 搜索过滤
        if (searchTerm.trim()) {
          filteredExams = filteredExams.filter(
            (exam) =>
              exam.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
              exam.description?.toLowerCase().includes(searchTerm.toLowerCase())
          );
        }

        // 状态过滤
        if (statusFilter && statusFilter !== 'all') {
          const statusCode = parseInt(statusFilter);
          filteredExams = filteredExams.filter((exam) => exam.status === statusCode);
        }

        // 分页
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const paginatedExams = filteredExams.slice(startIndex, endIndex);

        setExams(paginatedExams);
        setTotal(filteredExams.length);
      } else {
        setError(response.message || '获取试卷列表失败');
        setExams([]);
        setTotal(0);
      }
    } catch (err: any) {
      setError(err.message || '获取试卷列表失败');
      setExams([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  // 编辑试卷
  const handleEdit = (exam: Exam) => {
    navigate(`/exam/paper?examId=${exam.id}`);
  };

  // 查看试卷详情
  const handleView = (exam: Exam) => {
    if (exam.id) {
      setSelectedExamId(exam.id);
      setShowDetailModal(true);
    }
  };

  // 下架试卷
  const handleTakeDown = (exam: Exam) => {
    setSelectedExam(exam);
    setTakeDownReason('');
    setShowTakeDownModal(true);
  };

  const confirmTakeDown = async () => {
    if (!selectedExam) return;

    try {
      const response = await takeDownExam(selectedExam.id!, takeDownReason || '管理员下架');
      if (response.code === 200) {
        notifications.show({
          title: '成功',
          message: '试卷已下架',
          color: 'green',
        });
        setShowTakeDownModal(false);
        setSelectedExam(null);
        fetchExams();
      } else {
        throw new Error(response.message || '下架失败');
      }
    } catch (error: any) {
      notifications.show({
        title: '错误',
        message: error.message || '下架试卷失败',
        color: 'red',
      });
    }
  };

  // 创建新试卷
  const handleCreate = () => {
    navigate('/exam/paper');
  };

  // 格式化日期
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
        {/* 头部操作栏 */}
        <Card
          p="lg"
          style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          }}
        >
          <Group justify="space-between" align="center">
            <Text fw={600} size="xl">
              试卷管理
            </Text>
            <Button
              leftSection={<Plus size={20} />}
              onClick={handleCreate}
              style={{
                background: 'linear-gradient(to right, #3b82f6, #2563eb)',
                borderRadius: '12px',
              }}
            >
              创建试卷
            </Button>
          </Group>

          {/* 搜索和筛选 */}
          <Group mt="md" gap="md">
            <Select
              placeholder="筛选企业"
              value={selectedEnterpriseId?.toString() || null}
              onChange={(value) => {
                setSelectedEnterpriseId(value ? Number(value) : null);
                setPage(1); // 重置到第一页
              }}
              data={[
                { value: '', label: '全部企业' },
                ...enterprises.map((e) => ({
                  value: e.enterpriseId.toString(),
                  label: e.name,
                })),
              ]}
              searchable
              clearable
              style={{ width: 200 }}
              styles={{
                input: {
                  borderRadius: '12px',
                },
              }}
            />
            <TextInput
              placeholder="搜索试卷标题或说明..."
              leftSection={<MagnifyingGlass size={18} />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ flex: 1 }}
              styles={{
                input: {
                  borderRadius: '12px',
                },
              }}
            />
            <Select
              placeholder="筛选状态"
              value={statusFilter}
              onChange={setStatusFilter}
              data={[
                { value: 'all', label: '全部状态' },
                { value: '0', label: '草稿' },
                { value: '1', label: '已发布' },
                { value: '2', label: '已下架' },
                { value: '3', label: '已过期' },
              ]}
              style={{ width: 150 }}
              styles={{
                input: {
                  borderRadius: '12px',
                },
              }}
            />
          </Group>
        </Card>

        {/* 试卷列表 */}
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
          {loading ? (
            <Center h={400}>
              <Loader size="lg" />
            </Center>
          ) : error ? (
            <Center h={400}>
              <Text c="red">{error}</Text>
            </Center>
          ) : exams.length === 0 ? (
            <Center h={400}>
              <Stack align="center" gap="md">
                <Text c="dimmed" size="lg">
                  暂无试卷
                </Text>
                <Button onClick={handleCreate} leftSection={<Plus size={20} />}>
                  创建第一个试卷
                </Button>
              </Stack>
            </Center>
          ) : (
            <>
              <Table.ScrollContainer minWidth={800}>
                <Table verticalSpacing="md" highlightOnHover>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>试卷标题</Table.Th>
                      <Table.Th>状态</Table.Th>
                      <Table.Th>挂靠课程</Table.Th>
                      <Table.Th>考试模式</Table.Th>
                      <Table.Th>时长/总分/合格分</Table.Th>
                      <Table.Th>创建时间</Table.Th>
                      <Table.Th>发布时间</Table.Th>
                      <Table.Th style={{ textAlign: 'right' }}>操作</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {exams.map((exam) => {
                      const status = STATUS_MAP[exam.status ?? 0];
                      return (
                        <Table.Tr key={exam.id}>
                          <Table.Td>
                            <Stack gap={4}>
                              <Text fw={500}>{exam.title}</Text>
                              {exam.description && (
                                <Text size="xs" c="dimmed" lineClamp={1}>
                                  {exam.description}
                                </Text>
                              )}
                            </Stack>
                          </Table.Td>
                          <Table.Td>
                            <Badge color={status.color} variant="light">
                              {status.label}
                            </Badge>
                          </Table.Td>
                          <Table.Td>
                            {exam.courseChapterId && exam.courseChapterId > 0 ? (
                              <Text size="sm" c="blue">
                                {courseNameMap[exam.courseChapterId] || '加载中...'}
                              </Text>
                            ) : (
                              <Text size="sm" c="dimmed">
                                不挂靠
                              </Text>
                            )}
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm">
                              {EXAM_MODE_MAP[exam.examMode ?? 0] || '固定题'}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm">
                              {exam.durationMinutes || 0}分钟 / {exam.totalScore || 0}分 /{' '}
                              {exam.passingScore || 0}分
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm">{formatDate(exam.createdAt)}</Text>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm">{formatDate(exam.publishedAt) || '-'}</Text>
                          </Table.Td>
                          <Table.Td>
                            <Group gap="xs" justify="flex-end">
                              <ActionIcon
                                variant="light"
                                color="blue"
                                onClick={() => handleView(exam)}
                                title="查看详情"
                              >
                                <Eye size={18} />
                              </ActionIcon>
                              {exam.status === 0 && (
                                <ActionIcon
                                  variant="light"
                                  color="green"
                                  onClick={() => handleEdit(exam)}
                                  title="编辑"
                                >
                                  <PencilSimple size={18} />
                                </ActionIcon>
                              )}
                              {exam.status === 1 && (
                                <ActionIcon
                                  variant="light"
                                  color="yellow"
                                  onClick={() => handleTakeDown(exam)}
                                  title="下架"
                                >
                                  <Prohibit size={18} />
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

              {/* 分页 */}
              <Box mt="md">
                <Group justify="space-between" align="center" wrap="wrap">
                  <Group gap="md" align="center">
                    <Text size="sm" c="dimmed">
                      共{total}条，第{page}/{Math.max(1, Math.ceil(total / pageSize))}页
                    </Text>
                    <Group gap="xs" align="center">
                      <Text size="sm" c="dimmed">
                        每页显示:
                      </Text>
                      <Select
                        value={pageSize.toString()}
                        onChange={(value) => {
                          setPageSize(Number(value));
                          setPage(1); // 重置到第一页
                        }}
                        data={[
                          { value: '10', label: '10条' },
                          { value: '20', label: '20条' },
                          { value: '50', label: '50条' },
                          { value: '100', label: '100条' },
                        ]}
                        style={{ width: 100 }}
                        size="xs"
                        styles={{
                          input: {
                            borderRadius: '8px',
                          },
                        }}
                      />
                    </Group>
                  </Group>
                  <Pagination
                    total={Math.max(1, Math.ceil(total / pageSize))}
                    value={page}
                    onChange={setPage}
                    size="sm"
                  />
                </Group>
              </Box>
            </>
          )}
        </Card>
      </Stack>

      {/* 下架确认对话框 */}
      <Modal
        opened={showTakeDownModal}
        onClose={() => {
          setShowTakeDownModal(false);
          setSelectedExam(null);
          setTakeDownReason('');
        }}
        title="下架试卷"
        centered
      >
        <Stack gap="md">
          <Text>
            确定要下架试卷 <Text component="span" fw={600}>{selectedExam?.title}</Text> 吗？
          </Text>
          <Textarea
            label="下架原因（可选）"
            placeholder="请输入下架原因"
            value={takeDownReason}
            onChange={(e) => setTakeDownReason(e.target.value)}
            minRows={3}
          />
          <Group justify="flex-end" mt="md">
            <Button
              variant="subtle"
              onClick={() => {
                setShowTakeDownModal(false);
                setSelectedExam(null);
                setTakeDownReason('');
              }}
            >
              取消
            </Button>
            <Button color="yellow" onClick={confirmTakeDown}>
              确认下架
            </Button>
          </Group>
        </Stack>
      </Modal>

      {/* 试卷详情对话框 */}
      <ExamDetailDialog
        opened={showDetailModal}
        onClose={() => {
          setShowDetailModal(false);
          setSelectedExamId(null);
        }}
        examId={selectedExamId}
        onRefresh={fetchExams}
      />
    </div>
  );
}

