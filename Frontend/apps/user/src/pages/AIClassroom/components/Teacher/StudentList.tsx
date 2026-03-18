import { useState, useEffect } from 'react';
import { 
  Users, 
  MagnifyingGlass, 
  Eye,
  Phone,
  Envelope,
  Clock,
  BookOpen
} from '@phosphor-icons/react';
import { 
  Card, 
  Text, 
  TextInput, 
  Button, 
  Table, 
  Group, 
  Stack,
  Select,
  Badge,
  ActionIcon,
  Modal,
  Grid,
  Loader,
  Center
} from '@mantine/core';
import { getTeacherStudents, getTeacherStudentDetail, type Student, type StudentDetail } from '../../../../api/aiClassroom';
import { getTeacherEnterprises } from '../../../../api/teacherEnterprise';
import { formatStudyDurationFromHours } from '../../../../utils/formatDuration';

const formatTime = (isoString: string) => {
  const date = new Date(isoString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) {
    return '今天';
  } else if (days === 1) {
    return '昨天';
  } else if (days < 7) {
    return `${days}天前`;
  } else {
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
  }
};

const StudentList = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [selectedEnterprise, setSelectedEnterprise] = useState<string>('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedStudent, setSelectedStudent] = useState<StudentDetail | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [enterprises, setEnterprises] = useState<Array<{ value: string; label: string }>>([
    { value: 'all', label: '全部企业' }
  ]);

  // 获取企业列表
  const fetchEnterprises = async () => {
    try {
      const enterpriseList = await getTeacherEnterprises();
      // 只显示状态为通过的企业（status === 1）
      const activeEnterprises = enterpriseList
        .filter(enterprise => enterprise.status === 1 && enterprise.enterpriseId)
        .map(enterprise => ({
          value: String(enterprise.enterpriseId!),
          label: enterprise.companyName
        }));
      setEnterprises([{ value: 'all', label: '全部企业' }, ...activeEnterprises]);
    } catch (error) {
      // 获取企业列表失败，静默处理
    }
  };

  // 获取学生列表
  const fetchStudents = async () => {
    try {
      setLoading(true);
      const enterpriseId = selectedEnterprise !== 'all' ? Number(selectedEnterprise) : undefined;
      const keyword = searchKeyword.trim() || undefined;
      const status = statusFilter !== 'all' ? statusFilter : undefined;
      
      const response = await getTeacherStudents(page, pageSize, enterpriseId, keyword, status);
      setStudents(response.list || []);
      setTotal(response.total || 0);
    } catch (error) {
      // 获取学生列表失败，静默处理
    } finally {
      setLoading(false);
    }
  };

  // 初始化时获取企业列表
  useEffect(() => {
    fetchEnterprises();
  }, []);

  // 当筛选条件或页码改变时重新获取数据
  useEffect(() => {
    fetchStudents();
  }, [page, selectedEnterprise, statusFilter, searchKeyword]);

  // 计算学生状态（基于最后学习时间）
  const getStudentStatus = (student: Student): 'active' | 'inactive' => {
    if (!student.lastStudyTime) return 'inactive';
    const lastStudy = new Date(student.lastStudyTime);
    const now = new Date();
    const daysDiff = Math.floor((now.getTime() - lastStudy.getTime()) / (1000 * 60 * 60 * 24));
    return daysDiff <= 7 ? 'active' : 'inactive';
  };

  // 获取用户类型显示信息
  const getUserTypeInfo = (userType?: string): { label: string; color: string } => {
    switch (userType) {
      case 'scholar':
        return { label: '学者', color: 'blue' };
      case 'teacher':
        return { label: '教师', color: 'green' };
      case 'enterprise':
        return { label: '企业用户', color: 'orange' };
      case 'admin':
        return { label: '管理员', color: 'red' };
      default:
        return { label: '未知', color: 'gray' };
    }
  };

  const handleViewDetail = async (student: Student) => {
    try {
      setDetailLoading(true);
      const detail = await getTeacherStudentDetail(student.id);
      setSelectedStudent(detail);
      setDetailModalOpen(true);
    } catch (error) {
      // 获取学生详情失败，静默处理
    } finally {
      setDetailLoading(false);
    }
  };

  // 处理搜索（防抖）
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (searchKeyword !== '') {
        setPage(1); // 重置到第一页
      }
    }, 500);
    return () => clearTimeout(timeout);
  }, [searchKeyword]);

  const rows = students.map((student) => {
    const status = getStudentStatus(student);
    const userTypeInfo = getUserTypeInfo(student.userType);
    return (
      <Table.Tr key={student.id}>
        <Table.Td>
          <Text size="sm" fw={500}>{student.name}</Text>
        </Table.Td>
        <Table.Td>
          <Badge color={userTypeInfo.color} variant="light">
            {userTypeInfo.label}
          </Badge>
        </Table.Td>
        <Table.Td>
          <Group gap="xs">
            <Phone size={14} />
            <Text size="sm">{student.phone}</Text>
          </Group>
        </Table.Td>
        <Table.Td>
          <Group gap="xs">
            <Envelope size={14} />
            <Text size="sm">{student.email}</Text>
          </Group>
        </Table.Td>
        <Table.Td>
          <Group gap="xs">
            <Clock size={14} />
            <Text size="sm">{formatStudyDurationFromHours(student.totalHours || 0)}</Text>
          </Group>
        </Table.Td>
        <Table.Td>
          <Group gap="xs">
            <BookOpen size={14} />
            <Text size="sm">{student.coursesCompleted || 0}/{((student.coursesCompleted || 0) + (student.coursesInProgress || 0))}</Text>
          </Group>
        </Table.Td>
        <Table.Td>
          <Badge color={status === 'active' ? 'green' : 'gray'}>
            {status === 'active' ? '活跃' : '不活跃'}
          </Badge>
        </Table.Td>
        <Table.Td>
          <Text size="sm" c="dimmed">
            {student.lastStudyTime ? formatTime(student.lastStudyTime) : '从未学习'}
          </Text>
        </Table.Td>
        <Table.Td>
          <ActionIcon
            variant="subtle"
            color="blue"
            onClick={() => handleViewDetail(student)}
            loading={detailLoading}
          >
            <Eye size={16} />
          </ActionIcon>
        </Table.Td>
      </Table.Tr>
    );
  });

  return (
    <Stack gap="md">
      {/* 统计卡片 */}
      <Grid>
        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group gap="xs" mb="xs">
              <Users size={20} weight="duotone" />
              <Text size="sm" c="dimmed">总学生数</Text>
            </Group>
            <Text size="xl" fw={600}>{total}</Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group gap="xs" mb="xs">
              <Clock size={20} weight="duotone" />
              <Text size="sm" c="dimmed">总学时</Text>
            </Group>
            <Text size="xl" fw={600}>
              {formatStudyDurationFromHours(students.reduce((sum, s) => sum + (s.totalHours || 0), 0))}
            </Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group gap="xs" mb="xs">
              <Users size={20} weight="duotone" />
              <Text size="sm" c="dimmed">活跃学生</Text>
            </Group>
            <Text size="xl" fw={600}>
              {students.filter(s => getStudentStatus(s) === 'active').length}
            </Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group gap="xs" mb="xs">
              <BookOpen size={20} weight="duotone" />
              <Text size="sm" c="dimmed">平均学时</Text>
            </Group>
            <Text size="xl" fw={600}>
              {formatStudyDurationFromHours(students.length > 0 ? students.reduce((sum, s) => sum + (s.totalHours || 0), 0) / students.length : 0)}
            </Text>
          </Card>
        </Grid.Col>
      </Grid>

      {/* 筛选和搜索 */}
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Group gap="md">
          <Select
            label="企业筛选"
            placeholder="选择企业"
            data={enterprises}
            value={selectedEnterprise}
            onChange={(value) => {
              setSelectedEnterprise(value || 'all');
              setPage(1); // 重置到第一页
            }}
            style={{ width: 200 }}
          />
          <Select
            label="学习状态"
            placeholder="选择状态"
            data={[
              { value: 'all', label: '全部' },
              { value: 'active', label: '活跃' },
              { value: 'inactive', label: '不活跃' },
            ]}
            value={statusFilter}
            onChange={(value) => {
              setStatusFilter(value || 'all');
              setPage(1); // 重置到第一页
            }}
            style={{ width: 150 }}
          />
          <TextInput
            label="搜索"
            placeholder="姓名/手机号/邮箱"
            leftSection={<MagnifyingGlass size={16} />}
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            style={{ flex: 1 }}
          />
        </Group>
      </Card>

      {/* 学生列表 */}
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Group justify="space-between" mb="md">
          <Text fw={500}>学生列表</Text>
          <Text size="sm" c="dimmed">共 {total} 名学生</Text>
        </Group>
        {loading ? (
          <Center py="xl">
            <Loader />
          </Center>
        ) : (
          <Table.ScrollContainer minWidth={800}>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>姓名</Table.Th>
                  <Table.Th>用户类型</Table.Th>
                  <Table.Th>手机号</Table.Th>
                  <Table.Th>邮箱</Table.Th>
                  <Table.Th>累计学时</Table.Th>
                  <Table.Th>课程进度</Table.Th>
                  <Table.Th>状态</Table.Th>
                  <Table.Th>最后学习</Table.Th>
                  <Table.Th>操作</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {rows.length > 0 ? rows : (
                  <Table.Tr>
                    <Table.Td colSpan={9}>
                      <Center py="xl">
                        <Text size="sm" c="dimmed">暂无学生数据</Text>
                      </Center>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}
        {/* 分页 */}
        {total > pageSize && (
          <Group justify="center" mt="md">
            <Button
              variant="subtle"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              上一页
            </Button>
            <Text size="sm">
              第 {page} 页，共 {Math.ceil(total / pageSize)} 页
            </Text>
            <Button
              variant="subtle"
              onClick={() => setPage(p => Math.min(Math.ceil(total / pageSize), p + 1))}
              disabled={page >= Math.ceil(total / pageSize)}
            >
              下一页
            </Button>
          </Group>
        )}
      </Card>

      {/* 学生详情模态框 */}
      <Modal
        opened={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title="学生详情"
        size="lg"
      >
        {detailLoading ? (
          <Center py="xl">
            <Loader />
          </Center>
        ) : selectedStudent ? (
          <Stack gap="md">
            <Grid>
              <Grid.Col span={6}>
                <Text size="sm" c="dimmed">姓名</Text>
                <Text fw={500}>{selectedStudent.name}</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text size="sm" c="dimmed">用户类型</Text>
                <Badge color={getUserTypeInfo(selectedStudent.userType).color} variant="light">
                  {getUserTypeInfo(selectedStudent.userType).label}
                </Badge>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text size="sm" c="dimmed">手机号</Text>
                <Text fw={500}>{selectedStudent.phone}</Text>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text size="sm" c="dimmed">邮箱</Text>
                <Text fw={500}>{selectedStudent.email}</Text>
              </Grid.Col>
              {selectedStudent.studyHours && (
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">累计学时</Text>
                  <Text fw={500}>{formatStudyDurationFromHours(selectedStudent.studyHours.totalHours || 0)}</Text>
                </Grid.Col>
              )}
              {selectedStudent.courseProgress && (
                <Grid.Col span={6}>
                  <Text size="sm" c="dimmed">课程完成情况</Text>
                  <Text fw={500}>
                    已完成 {selectedStudent.courseProgress.filter((c: any) => c.status === 'completed').length} 门，
                    进行中 {selectedStudent.courseProgress.filter((c: any) => c.status === 'in-progress').length} 门
                  </Text>
                </Grid.Col>
              )}
            </Grid>
          </Stack>
        ) : (
          <Text size="sm" c="dimmed">暂无详情数据</Text>
        )}
      </Modal>
    </Stack>
  );
};

export default StudentList;
