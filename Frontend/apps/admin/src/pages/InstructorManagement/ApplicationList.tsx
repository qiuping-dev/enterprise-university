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
  Avatar,
  Button,
  Stack,
  Grid,
  Card,
  SimpleGrid,
  Loader,
  Center,
  Pagination,
  Box
} from '@mantine/core';
import {
  MagnifyingGlass,
  Funnel,
  Clock,
  CheckCircle,
  XCircle,
  Eye
} from '@phosphor-icons/react';
import { getTeacherInfoList } from '../../api/teacherInfo';
import type { TeacherInfo } from '../../api/teacherInfo';

// 定义类型
export interface InstructorApplication {
  id: number;
  name: string;
  phone: string;
  email: string;
  submittedDate: string;
  status: '待审核' | '已通过' | '已驳回';
  teacherCertificate?: string;
  specialization: string[];
  experience: string; // 教学年限
  exemption?: number; // 豁免状态：0-未审核，1-豁免，2-不豁免
  certificates: {
    teacherCert: boolean;
    eduCert: boolean;
    profCert: boolean;
    achievementCert: boolean;
  };
}

// 状态码映射：0=待审核，1=已通过，2=已驳回
const STATUS_MAP: Record<number, InstructorApplication['status']> = {
  0: '待审核',
  1: '已通过',
  2: '已驳回',
};

// 将后端数据转换为前端格式
const transformTeacherInfo = (raw: TeacherInfo): InstructorApplication => {
  // 解析授课方向（subject）为专业领域数组
  const specialization = raw.subject ? raw.subject.split(/[,，、]/).map(s => s.trim()).filter(Boolean) : [];
  
  // 统计证书数量
  const certificates = {
    teacherCert: !!raw.teacherCertUrl,
    eduCert: !!raw.eduCertUrl,
    profCert: !!raw.profCertUrl,
    achievementCert: !!raw.achievementCertUrl,
  };

  return {
    id: raw.id,
    name: raw.fullName,
    phone: raw.phone,
    email: raw.email,
    submittedDate: raw.createdAt ? raw.createdAt.split('T')[0] : '',
    status: STATUS_MAP[raw.status] || '待审核',
    teacherCertificate: raw.teacherCertUrl,
    specialization: specialization.length > 0 ? specialization : [raw.subject || '未指定'],
    experience: raw.teachingYears || '未知',
    exemption: raw.exemption ?? 0,
    certificates,
  };
};

export function InstructorApplicationList() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>('all');
  const [applications, setApplications] = useState<InstructorApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState({
    pendingCount: 0,
    approvedCount: 0,
    rejectedCount: 0,
  });
  const searchTimeoutRef = useRef<number | null>(null);

  // 获取申请列表数据（带分页和筛选）
  useEffect(() => {
    // 清除之前的定时器
    if (searchTimeoutRef.current !== null) {
      window.clearTimeout(searchTimeoutRef.current);
    }

    // 搜索防抖：延迟 300ms 执行
    searchTimeoutRef.current = window.setTimeout(() => {
      const fetchApplications = async () => {
        try {
          setLoading(true);
          setError(null);
          
          const params: any = {
            page,
            pageSize,
          };
          
          // 根据搜索关键词判断是手机号还是邮箱
          if (searchTerm.trim()) {
            const trimmedSearch = searchTerm.trim();
            // 简单判断：如果包含@则是邮箱，否则可能是手机号或姓名
            if (trimmedSearch.includes('@')) {
              params.email = trimmedSearch;
            } else if (/^\d+$/.test(trimmedSearch)) {
              // 纯数字，可能是手机号
              params.phone = trimmedSearch;
            } else {
              // 可能是姓名，但后端不支持姓名搜索，这里先搜索手机号和邮箱
              // 可以后续扩展后端接口支持姓名搜索
            }
          }
          
          if (statusFilter && statusFilter !== 'all') {
            // 将中文状态转换为状态码：0=待审核，1=已通过，2=已驳回
            const statusCodeMap: Record<string, number> = {
              '待审核': 0,
              '已通过': 1,
              '已驳回': 2,
            };
            params.status = statusCodeMap[statusFilter];
          }

          const response = await getTeacherInfoList(params);
          
          if (response.data) {
            // 检查是否是分页响应
            if (Array.isArray(response.data)) {
              // 如果是数组，直接转换
              const transformed = response.data.map(transformTeacherInfo);
              setApplications(transformed);
              setTotal(response.data.length);
            } else if ('list' in response.data) {
              // 如果是分页响应
              const transformed = response.data.list.map(transformTeacherInfo);
              setApplications(transformed);
              setTotal(response.data.total);
            } else {
              setApplications([]);
              setTotal(0);
            }
          } else {
            setApplications([]);
            setTotal(0);
          }
          
          // 获取统计数据（分别获取各状态的统计）
          const [pendingRes, approvedRes, rejectedRes] = await Promise.all([
            getTeacherInfoList({ page: 1, pageSize: 1, status: 0 }),
            getTeacherInfoList({ page: 1, pageSize: 1, status: 1 }),
            getTeacherInfoList({ page: 1, pageSize: 1, status: 2 }),
          ]);
          
          // 提取统计数据
          const getTotal = (res: typeof pendingRes): number => {
            if (!res.data) return 0;
            if (Array.isArray(res.data)) return res.data.length;
            if ('total' in res.data) return res.data.total;
            return 0;
          };
          
          setStats({
            pendingCount: getTotal(pendingRes),
            approvedCount: getTotal(approvedRes),
            rejectedCount: getTotal(rejectedRes),
          });
        } catch (err: any) {
          console.error('获取申请列表失败:', err);
          setError(err.message || '获取申请列表失败，请稍后重试');
          setApplications([]);
          setTotal(0);
        } finally {
          setLoading(false);
        }
      };

      fetchApplications();
    }, 300);

    // 清理函数
    return () => {
      if (searchTimeoutRef.current !== null) {
        window.clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [page, pageSize, searchTerm, statusFilter]);

  // 分页大小改变时重置到第一页
  useEffect(() => {
    setPage(1);
  }, [pageSize]);

  // 搜索或筛选时重置到第一页
  useEffect(() => {
    setPage(1);
  }, [searchTerm, statusFilter]);

  const getStatusConfig = (status: InstructorApplication['status']) => {
    switch (status) {
      case '待审核':
        return { icon: Clock, color: 'orange', label: '待审核' };
      case '已通过':
        return { icon: CheckCircle, color: 'green', label: '已通过' };
      case '已驳回':
        return { icon: XCircle, color: 'red', label: '已驳回' };
      default:
        return { icon: Clock, color: 'gray', label: status };
    }
  };

  // 统计各状态的数量
  const statsList = [
    { label: '待审核', value: stats.pendingCount, color: 'orange' },
    { label: '已通过', value: stats.approvedCount, color: 'green' },
    { label: '已驳回', value: stats.rejectedCount, color: 'red' },
  ];

  // 豁免状态映射
  const exemptionMap: Record<number, { label: string; color: string }> = {
    0: { label: '未审核', color: 'gray' },
    1: { label: '豁免', color: 'green' },
    2: { label: '不豁免', color: 'orange' },
  };

  const rows = applications.map((app) => {
    const statusConfig = getStatusConfig(app.status);
    const StatusIcon = statusConfig.icon;
    const certCount = Object.values(app.certificates).filter(Boolean).length;
    const exemptionInfo = exemptionMap[app.exemption ?? 0] || exemptionMap[0];

    return (
      <Table.Tr key={app.id}>
        <Table.Td>
          <Group gap="sm">
            <Avatar radius="xl" size="md" color="blue" name={app.name}>
              {app.name.charAt(0)}
            </Avatar>
            <div>
              <Text size="sm" fw={500}>
                {app.name}
              </Text>
              <Text size="xs" c="dimmed">
                {app.email}
              </Text>
            </div>
          </Group>
        </Table.Td>
        <Table.Td>
          <Group gap={4}>
            {app.specialization.slice(0, 2).map((spec, idx) => (
              <Badge key={idx} size="sm" variant="light" color="violet">
                {spec}
              </Badge>
            ))}
            {app.specialization.length > 2 && (
              <Badge size="sm" variant="light" color="gray">
                +{app.specialization.length - 2}
              </Badge>
            )}
          </Group>
        </Table.Td>
        <Table.Td>
          <Text size="sm">{app.experience}</Text>
        </Table.Td>
        <Table.Td>
          <Stack gap={0}>
            <Text size="sm" fw={500}>
              {certCount} 个证书
            </Text>
            {app.certificates.teacherCert && (
              <Text size="xs" c="dimmed">
                含教师资格证
              </Text>
            )}
          </Stack>
        </Table.Td>
        <Table.Td>
          <Text size="sm" c="dimmed">{app.submittedDate}</Text>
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
          <Badge
            variant="light"
            color={exemptionInfo.color}
            size="md"
          >
            {exemptionInfo.label}
          </Badge>
        </Table.Td>
        <Table.Td>
          <Button
            variant="subtle"
            size="xs"
            onClick={() => navigate(`/instructor/application/${app.id}`)}
            leftSection={<Eye size={14} />}
          >
            审核详情
          </Button>
        </Table.Td>
      </Table.Tr>
    );
  });

  return (
    <Stack gap="lg" p="md">
      {/* 统计卡片 */}
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
        {statsList.map((stat, index) => {
          const Icon = stat.label === '待审核' ? Clock : stat.label === '已通过' ? CheckCircle : XCircle;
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
          <Grid.Col span={{ base: 12, sm: 8 }}>
            <TextInput
              placeholder="搜索讲师手机号、邮箱..."
              leftSection={<MagnifyingGlass size={16} />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.currentTarget.value)}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 4 }}>
            <Select
              placeholder="全部状态"
              leftSection={<Funnel size={16} />}
              value={statusFilter}
              onChange={setStatusFilter}
              data={[
                { value: 'all', label: '全部状态' },
                { value: '待审核', label: '待审核' },
                { value: '已通过', label: '已通过' },
                { value: '已驳回', label: '已驳回' },
              ]}
            />
          </Grid.Col>
        </Grid>
      </Paper>

      {/* 申请列表 */}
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
                  <Table.Th>专业领域</Table.Th>
                  <Table.Th>教学经验</Table.Th>
                  <Table.Th>资质证书</Table.Th>
                  <Table.Th>提交日期</Table.Th>
                  <Table.Th>状态</Table.Th>
                  <Table.Th>豁免状态</Table.Th>
                  <Table.Th>操作</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {rows.length > 0 ? (
                  rows
                ) : (
                  <Table.Tr>
                    <Table.Td colSpan={8}>
                      <Center p="xl">
                        <Text c="dimmed">暂无数据</Text>
                      </Center>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
            
            {total > 0 && (
              <Box mt="md" p="md" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Group gap="xs">
                  <Text size="sm" c="dimmed">每页显示：</Text>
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
    </Stack>
  );
}
