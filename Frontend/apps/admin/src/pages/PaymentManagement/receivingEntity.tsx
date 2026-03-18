import { useState, useEffect, useCallback } from 'react';
import { MagnifyingGlass, Funnel, Plus, Pencil, Eye, CheckCircle, XCircle, X, CaretDown, CaretUp } from '@phosphor-icons/react';
import {
  Container,
  Paper,
  TextInput,
  Select,
  Button,
  Table,
  Badge,
  Group,
  Text,
  Stack,
  Grid,
  Pagination,
  Loader,
  Center,
  Alert,
  Box,
  Collapse,
  ActionIcon,
} from '@mantine/core';
import {
  getPaymentMainList,
  type PaymentMain,
  type GetPaymentMainListParams,
} from '../../api/payment';
import type { PageResponse } from '../../api/types/common';
import { getApplicationList } from '../../api/application';
import type { ApplicationRaw } from '../../api/types/application';
import { PaymentMainModal } from './components/PaymentMainModal';

export function PaymentReceiverList() {
  // 搜索筛选字段
  const [searchCode, setSearchCode] = useState('');
  const [searchName, setSearchName] = useState('');
  const [searchIcbcAppId, setSearchIcbcAppId] = useState('');
  const [searchIcbcMerId, setSearchIcbcMerId] = useState('');
  const [searchRemark, setSearchRemark] = useState('');
  const [filterStatus, setFilterStatus] = useState<string | null>('all');
  const [filterEnterpriseId, setFilterEnterpriseId] = useState<string | null>(null);
  
  // 分页
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  
  // 数据状态
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receivers, setReceivers] = useState<PaymentMain[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    pageSize: 10,
  });
  
  // 弹框状态
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [selectedReceiverId, setSelectedReceiverId] = useState<number | undefined>(undefined);
  
  // 企业映射
  const [enterpriseMap, setEnterpriseMap] = useState<Map<number, string>>(new Map());
  const [enterpriseOptions, setEnterpriseOptions] = useState<Array<{ value: string; label: string }>>([]);
  
  // 搜索卡片折叠状态
  const [searchExpanded, setSearchExpanded] = useState(true);

  // 获取企业列表并建立映射
  const fetchEnterpriseMap = useCallback(async () => {
    try {
      const response = await getApplicationList({ status: 1, pageSize: 1000 });
      const map = new Map<number, string>();
      const options: Array<{ value: string; label: string }> = [
        { value: '', label: '全部机构' },
        { value: '0', label: '总平台' },
      ];
      
      // 总平台
      map.set(0, '总平台');
      
      if (response.data) {
        // 检查是否是分页响应
        const applications = Array.isArray(response.data)
          ? response.data
          : (response.data as any).list || [];
        
        const approvedApplications = applications.filter(
          (app: ApplicationRaw) => app.status === 1 && app.enterpriseId
        );
        
        // 企业
        approvedApplications.forEach((app: ApplicationRaw) => {
          const enterpriseId = app.enterpriseId as number;
          if (enterpriseId) {
            map.set(enterpriseId, app.companyName);
            options.push({
              value: enterpriseId.toString(),
              label: app.companyName,
            });
          }
        });
      }
      
      setEnterpriseMap(map);
      setEnterpriseOptions(options);
    } catch (err) {
      console.error('获取企业列表失败:', err);
      // 至少设置总平台
      const map = new Map<number, string>();
      map.set(0, '总平台');
      setEnterpriseMap(map);
      setEnterpriseOptions([
        { value: '', label: '全部机构' },
        { value: '0', label: '总平台' },
      ]);
    }
  }, []);

  // 获取企业名称
  const getEnterpriseName = (enterpriseId: number): string => {
    return enterpriseMap.get(enterpriseId) || `机构ID: ${enterpriseId}`;
  };

  // 获取收款主体列表
  const fetchReceivers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params: GetPaymentMainListParams = {
        page: currentPage,
        pageSize: pageSize,
        enablePagination: true,
      };

      // 机构筛选
      if (filterEnterpriseId && filterEnterpriseId !== '') {
        params.enterpriseId = parseInt(filterEnterpriseId);
      }

      // 状态筛选
      if (filterStatus && filterStatus !== 'all') {
        params.status = parseInt(filterStatus);
      }

      // 搜索参数 - 根据接口文档，支持多个独立的搜索字段
      if (searchCode.trim()) {
        params.code = searchCode.trim();
      }
      if (searchName.trim()) {
        params.name = searchName.trim();
      }
      if (searchIcbcAppId.trim()) {
        params.icbcAppId = searchIcbcAppId.trim();
      }
      if (searchIcbcMerId.trim()) {
        params.icbcMerId = searchIcbcMerId.trim();
      }
      if (searchRemark.trim()) {
        params.remark = searchRemark.trim();
      }

      const response = await getPaymentMainList(params);

      if (response.code === 200) {
        const data = response.data as PageResponse<PaymentMain>;
        setReceivers(data.list || []);
        setPagination({
          total: data.total || 0,
          page: data.page || 1,
          pageSize: data.pageSize || 10,
        });
      } else {
        setError(response.message || '获取数据失败');
      }
    } catch (err: any) {
      setError(err.message || '获取数据失败');
      console.error('获取收款主体数据失败:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, filterStatus, filterEnterpriseId, searchCode, searchName, searchIcbcAppId, searchIcbcMerId, searchRemark]);

  // 初始加载企业映射
  useEffect(() => {
    fetchEnterpriseMap();
  }, [fetchEnterpriseMap]);

  // 初始加载和参数变化时重新获取数据
  useEffect(() => {
    fetchReceivers();
  }, [fetchReceivers]);

  // 重置搜索
  const handleResetSearch = () => {
    setSearchCode('');
    setSearchName('');
    setSearchIcbcAppId('');
    setSearchIcbcMerId('');
    setSearchRemark('');
    setFilterStatus('all');
    setFilterEnterpriseId(null);
    setCurrentPage(1);
  };

  // 创建
  const handleCreate = () => {
    setModalMode('create');
    setSelectedReceiverId(undefined);
    setShowModal(true);
  };

  // 编辑
  const handleEdit = (receiver: PaymentMain) => {
    setModalMode('edit');
    setSelectedReceiverId(receiver.id);
    setShowModal(true);
  };

  // 查看
  const handleView = (receiver: PaymentMain) => {
    setModalMode('view');
    setSelectedReceiverId(receiver.id);
    setShowModal(true);
  };

  // 弹框成功回调
  const handleModalSuccess = () => {
    fetchReceivers();
  };

  // 格式化时间
  const formatDateTime = (dateTime?: string) => {
    if (!dateTime) return '-';
    const date = new Date(dateTime);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const totalPages = Math.ceil(pagination.total / pageSize);

  return (
    <Container size="xl" className="py-6">
      <Stack gap="lg">
        {/* 标题和新建按钮 */}
        <Group justify="space-between" wrap="wrap">
          <div>
            <Text size="xl" fw={600} c="gray.9">
              收款主体管理
            </Text>
            <Text size="sm" c="gray.6" mt={4}>
              管理和配置收款主体信息
            </Text>
          </div>
          <Button
            leftSection={<Plus size={16} />}
            onClick={handleCreate}
          >
            新建主体
          </Button>
        </Group>

        {/* 筛选和搜索区域 */}
        <Paper shadow="sm" p="lg" radius="md" withBorder>
          <Stack gap="md">
            {/* 标题和折叠按钮 */}
            <Group justify="space-between" wrap="wrap">
              <Group gap="xs">
                <Funnel size={20} />
                <Text size="lg" fw={500}>
                  搜索筛选
                </Text>
              </Group>
              <ActionIcon
                variant="subtle"
                onClick={() => setSearchExpanded(!searchExpanded)}
                aria-label={searchExpanded ? '折叠' : '展开'}
              >
                {searchExpanded ? <CaretUp size={20} /> : <CaretDown size={20} />}
              </ActionIcon>
            </Group>

            {/* 搜索字段 - 可折叠 */}
            <Collapse in={searchExpanded}>
              <Grid>
              <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                <TextInput
                  label="代码"
                  placeholder="代码模糊搜索"
                  leftSection={<MagnifyingGlass size={16} />}
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.currentTarget.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setCurrentPage(1);
                    }
                  }}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                <TextInput
                  label="名称"
                  placeholder="名称关键词搜索"
                  leftSection={<MagnifyingGlass size={16} />}
                  value={searchName}
                  onChange={(e) => setSearchName(e.currentTarget.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setCurrentPage(1);
                    }
                  }}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                <TextInput
                  label="ICBC应用ID"
                  placeholder="ICBC应用ID搜索"
                  leftSection={<MagnifyingGlass size={16} />}
                  value={searchIcbcAppId}
                  onChange={(e) => setSearchIcbcAppId(e.currentTarget.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setCurrentPage(1);
                    }
                  }}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                <TextInput
                  label="ICBC商户ID"
                  placeholder="ICBC商户ID搜索"
                  leftSection={<MagnifyingGlass size={16} />}
                  value={searchIcbcMerId}
                  onChange={(e) => setSearchIcbcMerId(e.currentTarget.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setCurrentPage(1);
                    }
                  }}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                <TextInput
                  label="备注"
                  placeholder="备注模糊搜索"
                  leftSection={<MagnifyingGlass size={16} />}
                  value={searchRemark}
                  onChange={(e) => setSearchRemark(e.currentTarget.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setCurrentPage(1);
                    }
                  }}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                <Select
                  label="所属机构"
                  placeholder="选择机构"
                  value={filterEnterpriseId}
                  onChange={setFilterEnterpriseId}
                  data={enterpriseOptions}
                  clearable
                  searchable
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                <Select
                  label="状态"
                  placeholder="选择状态"
                  value={filterStatus}
                  onChange={setFilterStatus}
                  data={[
                    { value: 'all', label: '全部状态' },
                    { value: '1', label: '启用' },
                    { value: '0', label: '禁用' },
                  ]}
                  searchable
                />
              </Grid.Col>
            </Grid>

            {/* 操作按钮 */}
            <Group justify="flex-end" gap="sm">
              <Button
                variant="subtle"
                leftSection={<X size={16} />}
                onClick={handleResetSearch}
              >
                重置
              </Button>
            </Group>
            </Collapse>
          </Stack>
        </Paper>

        {/* 错误提示 */}
        {error && (
          <Alert color="red" title="错误" onClose={() => setError(null)} withCloseButton>
            {error}
          </Alert>
        )}

        {/* 主体列表 */}
        <Paper shadow="sm" radius="md" withBorder>
          {loading ? (
            <Center p="xl">
              <Loader size="lg" />
            </Center>
          ) : receivers.length === 0 ? (
            <Center p="xl">
              <Text c="gray.6">暂无数据</Text>
            </Center>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table striped highlightOnHover>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>代码</Table.Th>
                      <Table.Th>名称</Table.Th>
                      <Table.Th>所属机构</Table.Th>
                      <Table.Th>状态</Table.Th>
                      <Table.Th>更新时间</Table.Th>
                      <Table.Th>操作</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {receivers.map((receiver) => {
                      return (
                        <Table.Tr key={receiver.id}>
                          <Table.Td>
                            <Text size="sm" fw={500}>
                              {receiver.code}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Group gap="xs">
                              <Text size="sm" fw={500}>
                                {receiver.name}
                              </Text>
                            </Group>
                          </Table.Td>
                          <Table.Td>
                            <Stack gap={2}>
                              <Text size="sm">{getEnterpriseName(receiver.enterpriseId)}</Text>
                            </Stack>
                          </Table.Td>
                         
                          <Table.Td>
                            <Badge
                              leftSection={
                                receiver.status === 1 ? (
                                  <CheckCircle size={14} weight="fill" />
                                ) : (
                                  <XCircle size={14} weight="fill" />
                                )
                              }
                              color={receiver.status === 1 ? 'green' : 'red'}
                              variant="light"
                            >
                              {receiver.status === 1 ? '启用' : '禁用'}
                            </Badge>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm" c="gray.7">
                              {formatDateTime(receiver.updatedAt)}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Group gap="xs">
                              <Button
                                variant="subtle"
                                size="xs"
                                leftSection={<Eye size={14} />}
                                onClick={() => handleView(receiver)}
                              >
                                查看
                              </Button>
                              <Button
                                variant="subtle"
                                size="xs"
                                leftSection={<Pencil size={14} />}
                                onClick={() => handleEdit(receiver)}
                              >
                                编辑
                              </Button>
                            </Group>
                          </Table.Td>
                        </Table.Tr>
                      );
                    })}
                  </Table.Tbody>
                </Table>
              </div>

              {/* 分页 - 始终显示在列表底部 */}
              <Box p="md" className="border-t border-gray-200">
                <Group justify="space-between" wrap="wrap">
                  <Group gap="md">
                    <Group gap="xs">
                      <Text size="sm" c="gray.6">
                        每页显示:
                      </Text>
                      <Select
                        value={pageSize.toString()}
                        onChange={(value) => {
                          const newPageSize = parseInt(value || '10');
                          setPageSize(newPageSize);
                          setCurrentPage(1); // 重置到第一页
                        }}
                        data={[
                          { value: '10', label: '10条' },
                          { value: '20', label: '20条' },
                          { value: '50', label: '50条' },
                          { value: '100', label: '100条' },
                        ]}
                        style={{ width: 100 }}
                        size="sm"
                        searchable
                      />
                    </Group>
                    <Text size="sm" c="gray.6">
                      共 {pagination.total} 条{pagination.total > 0 ? `，第 ${currentPage} / ${totalPages} 页` : ''}
                    </Text>
                  </Group>
                  {pagination.total > 0 && (
                    <Pagination
                      value={currentPage}
                      onChange={setCurrentPage}
                      total={totalPages}
                      size="sm"
                    />
                  )}
                </Group>
              </Box>
            </>
          )}
        </Paper>

        {/* 创建/编辑/查看弹窗 */}
        <PaymentMainModal
          opened={showModal}
          onClose={() => setShowModal(false)}
          mode={modalMode}
          receiverId={selectedReceiverId}
          onSuccess={handleModalSuccess}
          getEnterpriseName={getEnterpriseName}
        />
      </Stack>
    </Container>
  );
}
