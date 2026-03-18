import { useState, useEffect, useCallback } from 'react';
import { MagnifyingGlass, Funnel, Plus, Pencil, Eye, X, CaretDown, CaretUp, Trash } from '@phosphor-icons/react';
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
  UnstyledButton,
} from '@mantine/core';
import { getServiceFeeConfigList, deleteServiceFeeConfig, type ServiceFeeConfig, type GetServiceFeeConfigListParams } from '../../api/payment';
import type { PageResponse } from '../../api/types/common';
import { ServiceFeeConfigModal } from './components/ServiceFeeConfigModal';
import { getApplicationList } from '../../api/application';
import type { ApplicationRaw } from '../../api/types/application';
import { DeleteConfirmModal } from '../../components/DeleteConfirmModal';

export function ServiceFeeConfigList() {
  // 搜索筛选字段
  const [searchProjectCode, setSearchProjectCode] = useState('');
  const [searchTitle, setSearchTitle] = useState('');
  const [filterStatus, setFilterStatus] = useState<string | null>('all');
  
  // 分页
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  
  // 数据状态
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [configs, setConfigs] = useState<ServiceFeeConfig[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    pageSize: 10,
  });
  
  // 弹框状态
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [selectedConfigId, setSelectedConfigId] = useState<number | undefined>(undefined);
  
  // 删除状态
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [configToDelete, setConfigToDelete] = useState<ServiceFeeConfig | null>(null);
  const [deleting, setDeleting] = useState(false);
  
  // 企业映射
  const [enterpriseMap, setEnterpriseMap] = useState<Map<number, string>>(new Map());
  
  // 搜索卡片折叠状态
  const [searchExpanded, setSearchExpanded] = useState(true);

  // 获取企业列表并建立映射
  const fetchEnterpriseMap = useCallback(async () => {
    try {
      const response = await getApplicationList({ status: 1, pageSize: 1000 });
      const map = new Map<number, string>();
      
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
          }
        });
      }
      
      setEnterpriseMap(map);
    } catch (err) {
      console.error('获取企业列表失败:', err);
      // 至少设置总平台
      const map = new Map<number, string>();
      map.set(0, '总平台');
      setEnterpriseMap(map);
    }
  }, []);

  // 获取企业名称
  const getEnterpriseName = (enterpriseId: number): string => {
    return enterpriseMap.get(enterpriseId) || `机构ID: ${enterpriseId}`;
  };

  // 获取配置列表
  const fetchConfigs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params: GetServiceFeeConfigListParams = {
        page: currentPage,
        pageSize: pageSize,
        enablePagination: true,
      };

      // 状态筛选
      if (filterStatus && filterStatus !== 'all') {
        params.status = parseInt(filterStatus);
      }

      // 搜索参数 - 根据接口文档，支持多个独立的搜索字段
      if (searchProjectCode.trim()) {
        params.projectCode = searchProjectCode.trim();
      }
      if (searchTitle.trim()) {
        params.title = searchTitle.trim();
      }

      const response = await getServiceFeeConfigList(params);

      if (response.code === 200) {
        const data = response.data as PageResponse<ServiceFeeConfig>;
        setConfigs(data.list || []);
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
      console.error('获取配置数据失败:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, filterStatus, searchProjectCode, searchTitle]);

  // 初始加载企业映射
  useEffect(() => {
    fetchEnterpriseMap();
  }, [fetchEnterpriseMap]);

  // 初始加载和参数变化时重新获取数据
  useEffect(() => {
    fetchConfigs();
  }, [fetchConfigs]);

  // 重置搜索
  const handleResetSearch = () => {
    setSearchProjectCode('');
    setSearchTitle('');
    setFilterStatus('all');
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(pagination.total / pageSize);

  // 格式化金额
  const formatAmount = (amount: number) => {
    return (amount || 0).toFixed(2);
  };

  // 格式化日期时间
  const formatDateTime = (dateTime?: string) => {
    if (!dateTime) return '-';
    try {
      const date = new Date(dateTime);
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateTime;
    }
  };

  // 状态配置
  const getStatusConfig = (status: number) => {
    if (status === 1) {
      return { label: '启用', color: 'green' };
    }
    return { label: '禁用', color: 'red' };
  };

  // 创建
  const handleCreate = () => {
    setModalMode('create');
    setSelectedConfigId(undefined);
    setShowModal(true);
  };

  // 编辑
  const handleEdit = (config: ServiceFeeConfig) => {
    setModalMode('edit');
    setSelectedConfigId(config.id);
    setShowModal(true);
  };

  // 查看
  const handleView = (config: ServiceFeeConfig) => {
    setModalMode('view');
    setSelectedConfigId(config.id);
    setShowModal(true);
  };

  // 弹框成功回调
  const handleModalSuccess = () => {
    fetchConfigs();
  };

  // 删除
  const handleDelete = (config: ServiceFeeConfig) => {
    setConfigToDelete(config);
    setShowDeleteModal(true);
  };

  // 确认删除
  const confirmDelete = async () => {
    if (!configToDelete || !configToDelete.id) return;

    try {
      setDeleting(true);
      const response = await deleteServiceFeeConfig(configToDelete.id);

      if (response.code === 200) {
        setShowDeleteModal(false);
        setConfigToDelete(null);
        fetchConfigs(); // 刷新列表
      } else {
        setError(response.message || '删除失败');
      }
    } catch (err: any) {
      setError(err.message || '删除失败');
      console.error('删除配置失败:', err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Container size="xl" py="xl">
      <Stack gap="lg">
        {/* 标题 */}
        <Group justify="space-between" wrap="wrap">
          <div>
            <Text size="xl" fw={600} c="gray.9">
              服务收费配置
            </Text>
            <Text size="sm" c="gray.6" mt={4}>
              管理各种服务业务的收费标准
            </Text>
          </div>
          <Button
            leftSection={<Plus size={16} />}
            onClick={handleCreate}
          >
            新建配置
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
                    label="项目代码"
                    placeholder="项目代码模糊搜索"
                    leftSection={<MagnifyingGlass size={16} />}
                    value={searchProjectCode}
                    onChange={(e) => setSearchProjectCode(e.currentTarget.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setCurrentPage(1);
                      }
                    }}
                  />
                </Grid.Col>
                <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                  <TextInput
                    label="标题"
                    placeholder="标题关键词搜索"
                    leftSection={<MagnifyingGlass size={16} />}
                    value={searchTitle}
                    onChange={(e) => setSearchTitle(e.currentTarget.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setCurrentPage(1);
                      }
                    }}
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
              <Group justify="flex-end" gap="sm" mt="md">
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

        {/* 配置列表 */}
        <Paper shadow="sm" radius="md" withBorder>
          {loading ? (
            <Center p="xl">
              <Loader size="lg" />
            </Center>
          ) : configs.length === 0 ? (
            <Center p="xl">
              <Text c="gray.6">暂无数据</Text>
            </Center>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table striped highlightOnHover>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>项目代码</Table.Th>
                      <Table.Th>标题</Table.Th>
                      <Table.Th>所属机构</Table.Th>
                      <Table.Th>收费金额</Table.Th>
                      <Table.Th>状态</Table.Th>
                      <Table.Th>更新时间</Table.Th>
                      <Table.Th>操作</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {configs.map((config) => {
                      const statusConfig = getStatusConfig(config.status);
                      return (
                        <Table.Tr key={config.id}>
                          <Table.Td>
                            <Group gap="xs">
                              
                              <Text size="sm" fw={500}>
                                {config.code}
                              </Text>
                            </Group>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm" fw={500}>
                              {config.title}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm">
                              {getEnterpriseName((config as any).enterpriseId || 0)}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Stack gap={2}>
                              <Text size="sm" fw={600} c="blue.6">
                                ¥{formatAmount(config.price)}
                              </Text>
                              {config.currency && (
                                <Text size="xs" c="gray.6">
                                  {config.currency}
                                </Text>
                              )}
                            </Stack>
                          </Table.Td>
                          <Table.Td>
                            <Badge color={statusConfig.color} variant="light">
                              {statusConfig.label}
                            </Badge>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm" c="gray.7">
                              {formatDateTime(config.updatedAt || config.createdAt)}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Group gap="xs">
                              <UnstyledButton onClick={() => handleView(config)}>
                                <Eye color='skyblue' size={18} />
                              </UnstyledButton>
                              
                              <UnstyledButton onClick={() => handleEdit(config)}>
                                <Pencil color='skyblue' size={18} />
                              </UnstyledButton>

                              <UnstyledButton onClick={() => handleDelete(config)}>
                                <Trash color='red' size={18} />
                              </UnstyledButton>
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
        <ServiceFeeConfigModal
          opened={showModal}
          onClose={() => setShowModal(false)}
          mode={modalMode}
          configId={selectedConfigId}
          onSuccess={handleModalSuccess}
        />

        {/* 删除确认弹窗 */}
        <DeleteConfirmModal
          opened={showDeleteModal}
          onClose={() => {
            setShowDeleteModal(false);
            setConfigToDelete(null);
          }}
          onConfirm={confirmDelete}
          title="确认删除配置"
          itemName={configToDelete ? `${configToDelete.title} (${configToDelete.code})` : ''}
          loading={deleting}
        />
      </Stack>
    </Container>
  );
}
