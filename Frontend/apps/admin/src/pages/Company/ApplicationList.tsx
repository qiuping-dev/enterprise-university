import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MagnifyingGlass,
  Funnel,
  CheckCircle,
  XCircle,
  Clock,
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
} from '@mantine/core';
import { getApplicationList } from '../../api/application';
import type { ApplicationRaw } from '../../api/types/application';

export interface Application {
  id: string;
  companyName: string;
  type: '企业' | '高校';
  submittedDate: string;
  status: '待审核' | '已通过' | '已驳回';
  businessLicense: string;
  brandCertificate?: string;
  universityAuth?: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  description: string;
  reviewHistory?: {
    date: string;
    action: string;
    operator: string;
    comment?: string;
  }[];
}

// 状态码映射：0=待审核，1=已通过，2=已驳回
const STATUS_MAP: Record<number, Application['status']> = {
  0: '待审核',
  1: '已通过',
  2: '已驳回',
};

// 将后端数据转换为组件需要的格式
const transformApplication = (raw: ApplicationRaw): Application => {
  // 解析 JSON 字符串字段（认证证书）
  let certifications: string[] = [];
  
  try {
    if (raw.certifications) {
      certifications = JSON.parse(raw.certifications);
    }
  } catch (e) {
  }

  // 判断类型：如果有 universityGoals 字段，可能是高校，否则默认为企业
  const type: Application['type'] = raw.universityGoals ? '高校' : '企业';

  // 格式化日期
  const submittedDate = raw.createdAt ? raw.createdAt.split('T')[0] : '';

  return {
    id: String(raw.id),
    companyName: raw.companyName,
    type,
    submittedDate,
    status: STATUS_MAP[raw.status] || '待审核',
    businessLicense: raw.registrationNumber || '',
    brandCertificate: certifications.length > 0 ? certifications[0] : undefined,
    universityAuth: raw.universityGoals ? '高校认证' : undefined,
    contactName: raw.contactPerson,
    contactPhone: raw.contactPhone,
    contactEmail: raw.contactEmail,
    description: raw.joinReason || raw.companyIntro || '',
    reviewHistory: raw.reviewComments ? [
      {
        date: raw.updatedAt ? raw.updatedAt.split('T')[0] : '',
        action: raw.status === 2 ? '驳回' : raw.status === 1 ? '通过' : '审核',
        operator: '系统管理员',
        comment: raw.reviewComments,
      },
    ] : undefined,
  };
};

export function ApplicationList() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>('all');
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10); // 每页显示数量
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
          if (searchTerm.trim()) {
            params.companyName = searchTerm.trim();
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

          const response = await getApplicationList(params);
          
          if (response.data) {
            // 检查是否是分页响应
            if (Array.isArray(response.data)) {
              // 如果是数组，直接转换
              const transformed = response.data.map(transformApplication);
              setApplications(transformed);
              setTotal(response.data.length);
            } else if ('list' in response.data) {
              // 如果是分页响应
              const transformed = response.data.list.map(transformApplication);
              setApplications(transformed);
              setTotal(response.data.total);
              // 设置统计数据
              setStats({
                pendingCount: response.data.pendingCount || 0,
                approvedCount: response.data.approvedCount || 0,
                rejectedCount: response.data.rejectedCount || 0,
              });
            } else {
              setApplications([]);
              setTotal(0);
            }
          } else {
            setApplications([]);
            setTotal(0);
          }
        } catch (err: any) {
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

  const getStatusConfig = (status: Application['status']) => {
    switch (status) {
      case '待审核':
        return { color: 'orange', label: '待审核' };
      case '已通过':
        return { color: 'green', label: '已通过' };
      case '已驳回':
        return { color: 'red', label: '已驳回' };
      default:
        return { color: 'gray', label: status };
    }
  };

  // 统计各状态的数量（使用后端返回的统计数据）
  const statsList = [
    { label: '待审核', value: stats.pendingCount, color: 'orange', icon: Clock },
    { label: '已通过', value: stats.approvedCount, color: 'green', icon: CheckCircle },
    { label: '已驳回', value: stats.rejectedCount, color: 'red', icon: XCircle },
  ];

  return (
    <Stack gap="lg" p="md">
      <Group grow>
        {statsList.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} shadow="sm" padding="lg" radius="md" withBorder>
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
        <Group>
          <TextInput
            placeholder="搜索企业名称"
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
              { value: '待审核', label: '待审核' },
              { value: '已通过', label: '已通过' },
              { value: '已驳回', label: '已驳回' },
            ]}
            leftSection={<Funnel size={16} />}
            w={200}
          />
        </Group>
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
        ) : applications.length === 0 ? (
          <Center p="xl">
            <Text c="dimmed">暂无申请数据</Text>
          </Center>
        ) : (
          <>
            <Table striped highlightOnHover verticalSpacing="sm">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>申请企业</Table.Th>
                  <Table.Th>联系人</Table.Th>
                  <Table.Th>提交日期</Table.Th>
                  <Table.Th>状态</Table.Th>
                  <Table.Th>操作</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {applications.map((app) => {
                  const statusConfig = getStatusConfig(app.status);
                  
                  return (
                    <Table.Tr key={app.id}>
                      <Table.Td>
                        <Stack gap={2}>
                          <Text size="sm" fw={500}>{app.companyName}</Text>
                          <Text size="xs" c="dimmed">{app.businessLicense}</Text>
                        </Stack>
                      </Table.Td>
                      <Table.Td>
                        <Stack gap={2}>
                          <Text size="sm">{app.contactName}</Text>
                          <Text size="xs" c="dimmed">{app.contactPhone}</Text>
                        </Stack>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" c="dimmed">{app.submittedDate}</Text>
                      </Table.Td>
                      <Table.Td>
                        <Badge color={statusConfig.color} variant="dot">
                          {statusConfig.label}
                        </Badge>
                      </Table.Td>
                      <Table.Td>
                        <Button 
                          variant="subtle" 
                          size="xs" 
                          onClick={() => navigate(`/enterprise/application/${app.id}`)}
                        >
                          查看详情
                        </Button>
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
