import { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  Trophy,
  Certificate,
  CheckCircle
} from '@phosphor-icons/react';
import { 
  Card, 
  Text, 
  Grid, 
  Group, 
  Stack,
  Select,
  Table,
  Badge
} from '@mantine/core';
import { 
  BarChart, 
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis, 
  YAxis, 
  ResponsiveContainer, 
  Tooltip,
  Legend
} from 'recharts';
import { getTeacherEnterprises } from '../../../../api/teacherEnterprise';

// 假数据
const mockStatistics = {
  averageScore: 85.2,
  passRate: 0.9,
  totalExams: 120,
  totalCertificates: 45,
  gradeDistribution: {
    excellent: 20,
    good: 30,
    pass: 30,
    fail: 10,
  },
};

const mockStudentExams = [
  {
    studentId: 1,
    studentName: '张三',
    examAttempts: [
      {
        examId: 1,
        examName: 'Python基础考试',
        score: 85,
        status: 'passed',
        completedAt: '2024-01-15T10:00:00',
      },
      {
        examId: 2,
        examName: '机器学习入门考试',
        score: 90,
        status: 'passed',
        completedAt: '2024-01-10T14:00:00',
      },
    ],
    certificates: [
      {
        id: 1,
        name: 'Python基础认证',
        issuedAt: '2024-01-15T10:00:00',
      },
    ],
  },
  {
    studentId: 2,
    studentName: '李四',
    examAttempts: [
      {
        examId: 1,
        examName: 'Python基础考试',
        score: 78,
        status: 'passed',
        completedAt: '2024-01-14T09:00:00',
      },
    ],
    certificates: [],
  },
  {
    studentId: 3,
    studentName: '王五',
    examAttempts: [
      {
        examId: 1,
        examName: 'Python基础考试',
        score: 55,
        status: 'failed',
        completedAt: '2024-01-12T16:00:00',
      },
    ],
    certificates: [],
  },
];

const mockGradeDistribution = [
  { grade: '优秀', count: mockStatistics.gradeDistribution.excellent, name: '优秀(90-100)', color: '#51cf66' },
  { grade: '良好', count: mockStatistics.gradeDistribution.good, name: '良好(80-89)', color: '#74c0fc' },
  { grade: '及格', count: mockStatistics.gradeDistribution.pass, name: '及格(60-79)', color: '#ffd43b' },
  { grade: '不及格', count: mockStatistics.gradeDistribution.fail, name: '不及格(<60)', color: '#ff8787' },
];

const mockCertificateTypes = [
  { type: 'Python基础认证', count: 20 },
  { type: '机器学习认证', count: 15 },
  { type: '深度学习认证', count: 10 },
];

const formatTime = (isoString: string) => {
  const date = new Date(isoString);
  return date.toLocaleDateString('zh-CN', { 
    year: 'numeric',
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const TeacherAssessment = () => {
  const [selectedEnterprise, setSelectedEnterprise] = useState<string>('all');
  const [enterprises, setEnterprises] = useState<Array<{ value: string; label: string }>>([
    { value: 'all', label: '全部企业' }
  ]);

  // 获取企业列表
  useEffect(() => {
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

    fetchEnterprises();
  }, []);

  const examRows = mockStudentExams.map((student) => (
    <Table.Tr key={student.studentId}>
      <Table.Td>
        <Text size="sm" fw={500}>{student.studentName}</Text>
      </Table.Td>
      <Table.Td>
        <Stack gap="xs">
          {student.examAttempts.map((exam, idx) => (
            <div key={idx}>
              <Text size="sm">{exam.examName}</Text>
              <Group gap="xs" mt={4}>
                <Badge color={exam.status === 'passed' ? 'green' : 'red'}>
                  {exam.score}分
                </Badge>
                <Text size="xs" c="dimmed">{formatTime(exam.completedAt)}</Text>
              </Group>
            </div>
          ))}
        </Stack>
      </Table.Td>
      <Table.Td>
        <Stack gap="xs">
          {student.certificates.length > 0 ? (
            student.certificates.map((cert, idx) => (
              <Group key={idx} gap="xs">
                <Certificate size={14} />
                <Text size="sm">{cert.name}</Text>
              </Group>
            ))
          ) : (
            <Text size="sm" c="dimmed">暂无证书</Text>
          )}
        </Stack>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <Stack gap="md">
      {/* 统计卡片 */}
      <Grid>
        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group gap="xs" mb="xs">
              <Trophy size={20} weight="duotone" />
              <Text size="sm" c="dimmed">平均分</Text>
            </Group>
            <Text size="xl" fw={600}>{mockStatistics.averageScore}分</Text>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group gap="xs" mb="xs">
              <CheckCircle size={20} weight="duotone" />
              <Text size="sm" c="dimmed">及格率</Text>
            </Group>
            <Text size="xl" fw={600}>{(mockStatistics.passRate * 100).toFixed(1)}%</Text>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group gap="xs" mb="xs">
              <GraduationCap size={20} weight="duotone" />
              <Text size="sm" c="dimmed">总考试次数</Text>
            </Group>
            <Text size="xl" fw={600}>{mockStatistics.totalExams}</Text>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Group gap="xs" mb="xs">
              <Certificate size={20} weight="duotone" />
              <Text size="sm" c="dimmed">已颁发证书</Text>
            </Group>
            <Text size="xl" fw={600}>{mockStatistics.totalCertificates}</Text>
          </Card>
        </Grid.Col>
      </Grid>

      {/* 筛选条件 */}
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Select
          label="企业筛选"
          placeholder="选择企业"
          data={enterprises}
          value={selectedEnterprise}
          onChange={(value) => setSelectedEnterprise(value || 'all')}
          style={{ width: 200 }}
        />
      </Card>

      {/* 成绩分布 */}
      <Grid>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Text fw={500} mb="md">成绩分布</Text>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={mockGradeDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${((percent ?? 0) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {mockGradeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Text fw={500} mb="md">证书类型分布</Text>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={mockCertificateTypes} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="type" stroke="#868e96" fontSize={12} tickLine={false} />
                <YAxis stroke="#868e96" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #dee2e6',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                  cursor={{ fill: '#f1f3f5' }}
                />
                <Bar dataKey="count" fill="#495057" radius={[4, 4, 0, 0]} name="证书数量" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Grid.Col>
      </Grid>

      {/* 学生考试情况 */}
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Text fw={500} mb="md">学生考试情况</Text>
        <Table.ScrollContainer minWidth={600}>
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>学生姓名</Table.Th>
                <Table.Th>考试记录</Table.Th>
                <Table.Th>证书</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {examRows}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Card>
    </Stack>
  );
};

export default TeacherAssessment;
