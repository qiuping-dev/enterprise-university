import { useState, useEffect, useCallback } from 'react';
import { MagnifyingGlass, Funnel, Download, Buildings, DeviceMobile, CreditCard } from '@phosphor-icons/react';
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
  Pagination,
  Loader,
  Center,
  Alert,
  Box,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  getPaymentOrderList,
  getEnterpriseOptions,
  exportPaymentOrders,
  type PaymentOrder,
  type GetPaymentOrderListParams,
  type EnterpriseOption,
} from '../../api/payment';
import type { PageResponse } from '../../api/types/common';

export function PaymentOrderList() {
  const [searchText, setSearchText] = useState('');
  const [filterType, setFilterType] = useState<string | null>('all');
  const [filterStatus, setFilterStatus] = useState<string | null>('all');
  const [filterEnterprise, setFilterEnterprise] = useState<string | null>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orders, setOrders] = useState<PaymentOrder[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    pageSize: 10,
  });

  const [exporting, setExporting] = useState(false);

  // 企业选项列表
  const [enterpriseOptions, setEnterpriseOptions] = useState<EnterpriseOption[]>([]);
  const [enterpriseMap, setEnterpriseMap] = useState<Map<number, string>>(new Map());

  // 获取企业列表（仅加载一次）
  useEffect(() => {
    const fetchEnterprises = async () => {
      try {
        const response = await getEnterpriseOptions();
        if (response.code === 200 && response.data) {
          setEnterpriseOptions(response.data);
          const map = new Map<number, string>();
          response.data.forEach((e) => map.set(e.id, e.name));
          setEnterpriseMap(map);
        }
      } catch (err) {
        console.error('获取企业列表失败:', err);
      }
    };
    fetchEnterprises();
  }, []);

  // 获取订单列表
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params: GetPaymentOrderListParams = {
        page: currentPage,
        pageSize: pageSize,
        enablePagination: true,
      };

      // 订单类型筛选
      if (filterType && filterType !== 'all') {
        params.orderType = parseInt(filterType);
      }

      // 支付状态筛选
      if (filterStatus && filterStatus !== 'all') {
        params.payStatus = parseInt(filterStatus);
      }

      // 企业筛选
      if (filterEnterprise && filterEnterprise !== 'all') {
        params.filterEnterpriseId = parseInt(filterEnterprise);
      }

      // 搜索参数
      if (searchText.trim()) {
        const searchTrimmed = searchText.trim();
        if (/^\d+$/.test(searchTrimmed)) {
          params.userId = parseInt(searchTrimmed);
        } else {
          params.outTradeNo = searchTrimmed;
        }
      }

      const response = await getPaymentOrderList(params);

      if (response.code === 200) {
        const data = response.data as PageResponse<PaymentOrder>;
        setOrders(data.list || []);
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
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, filterType, filterStatus, filterEnterprise, searchText]);

  // 初始加载和参数变化时重新获取数据
  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // 搜索处理
  const handleSearch = useCallback(() => {
    setCurrentPage(1);
    fetchOrders();
  }, [fetchOrders]);

  // 页条数改变处理
  const handlePageSizeChange = useCallback((value: string | null) => {
    if (value) {
      setPageSize(parseInt(value));
      setCurrentPage(1);
    }
  }, []);

  // 获取企业名称
  const getEnterpriseName = (order: PaymentOrder): string => {
    // 优先使用后端返回的 enterpriseName
    if ((order as any).enterpriseName) {
      return (order as any).enterpriseName;
    }
    const eid = (order as any).enterpriseId;
    if (eid === 0 || eid === undefined || eid === null) return '总后台';
    return enterpriseMap.get(eid) || `企业#${eid}`;
  };

  // 订单类型配置
  const getOrderTypeConfig = (orderType: number) => {
    switch (orderType) {
      case 1:
        return { icon: Buildings, label: '工商银行', color: 'red' };
      case 2:
        return { icon: DeviceMobile, label: '微信支付', color: 'green' };
      case 3:
        return { icon: CreditCard, label: '支付宝', color: 'blue' };
      default:
        return { icon: CreditCard, label: '未知', color: 'gray' };
    }
  };

  // 支付状态配置
  const getStatusConfig = (payStatus: number) => {
    switch (payStatus) {
      case 0:
        return { label: '待支付', color: 'yellow' };
      case 1:
        return { label: '已支付', color: 'green' };
      case 2:
        return { label: '已退款', color: 'gray' };
      default:
        return { label: '未知', color: 'gray' };
    }
  };

  // 格式化金额（分转元）
  const formatAmount = (amount: number) => {
    return (amount / 100).toFixed(2);
  };

  // 格式化时间
  const formatDateTime = (dateTime: string) => {
    if (!dateTime) return '-';
    const date = new Date(dateTime);
    if (isNaN(date.getTime())) return String(dateTime);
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

  // 构建企业下拉选项
  const enterpriseSelectData = [
    { value: 'all', label: '全部企业' },
    ...enterpriseOptions.map((e) => ({
      value: String(e.id),
      label: e.name,
    })),
  ];

  return (
    <Container size="xl" className="py-6">
      <Stack gap="lg">
        {/* 标题 */}
        <div>
          <Text size="xl" fw={600} c="gray.9">
            支付订单列表
          </Text>
          <Text size="sm" c="gray.6" mt={4}>
            查询和管理所有支付订单信息
          </Text>
        </div>

        {/* 筛选和搜索区域 */}
        <Paper shadow="sm" p="lg" radius="md" withBorder>
          <Stack gap="md">
            {/* 搜索框 */}
            <TextInput
              placeholder="搜索用户ID、订单号、商户ID、应用ID..."
              leftSection={<MagnifyingGlass size={20} />}
              value={searchText}
              onChange={(e) => setSearchText(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSearch();
                }
              }}
            />

            {/* 筛选选项 */}
            <Group gap="md" wrap="wrap">
              <Group gap="xs">
                <Funnel size={16} />
                <Select
                  placeholder="全部企业"
                  value={filterEnterprise}
                  onChange={(value) => {
                    setFilterEnterprise(value);
                    setCurrentPage(1);
                  }}
                  data={enterpriseSelectData}
                  style={{ width: 200 }}
                  searchable
                  clearable={false}
                />
              </Group>

              <Select
                placeholder="全部类型"
                value={filterType}
                onChange={setFilterType}
                data={[
                  { value: 'all', label: '全部类型' },
                  { value: '1', label: '工商银行' },
                  { value: '2', label: '微信支付' },
                  { value: '3', label: '支付宝' },
                ]}
                style={{ width: 150 }}
              />

              <Select
                placeholder="全部状态"
                value={filterStatus}
                onChange={setFilterStatus}
                data={[
                  { value: 'all', label: '全部状态' },
                  { value: '0', label: '待支付' },
                  { value: '1', label: '已支付' },
                  { value: '2', label: '已退款' },
                ]}
                style={{ width: 150 }}
              />

              <Button
                leftSection={<Download size={16} />}
                ml="auto"
                loading={exporting}
                onClick={async () => {
                  try {
                    setExporting(true);
                    const params: Record<string, any> = {};
                    if (filterType && filterType !== 'all') params.orderType = parseInt(filterType);
                    if (filterStatus && filterStatus !== 'all') params.payStatus = parseInt(filterStatus);
                    if (filterEnterprise && filterEnterprise !== 'all') params.filterEnterpriseId = parseInt(filterEnterprise);
                    if (searchText.trim()) {
                      const s = searchText.trim();
                      if (/^\d+$/.test(s)) params.userId = parseInt(s);
                      else params.outTradeNo = s;
                    }
                    await exportPaymentOrders(params);
                    notifications.show({ title: '导出成功', message: '文件已开始下载', color: 'green' });
                  } catch (err: any) {
                    notifications.show({ title: '导出失败', message: err.message || '导出失败，请稍后重试', color: 'red' });
                  } finally {
                    setExporting(false);
                  }
                }}
              >
                导出
              </Button>
            </Group>
          </Stack>
        </Paper>

        {/* 错误提示 */}
        {error && (
          <Alert color="red" title="错误" onClose={() => setError(null)} withCloseButton>
            {error}
          </Alert>
        )}

        {/* 订单列表 */}
        <Paper shadow="sm" radius="md" withBorder p={0} style={{ display: 'flex', flexDirection: 'column', maxHeight: 'calc(100vh - 300px)' }}>
          {loading ? (
            <Center p="xl">
              <Loader size="lg" />
            </Center>
          ) : orders.length === 0 ? (
            <Center p="xl">
              <Text c="gray.6">暂无数据</Text>
            </Center>
          ) : (
            <>
              {/* 表格容器 */}
              <div
                style={{
                  overflowX: 'auto',
                  overflowY: 'auto',
                  flex: 1,
                  minHeight: 0,
                }}
              >
                <Table striped highlightOnHover>
                  <Table.Thead style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: 'var(--mantine-color-body)' }}>
                    <Table.Tr>
                      <Table.Th>订单ID</Table.Th>
                      <Table.Th>所属企业</Table.Th>
                      <Table.Th>支付类型</Table.Th>
                      <Table.Th>商户订单号</Table.Th>
                      <Table.Th>金额</Table.Th>
                      <Table.Th>状态</Table.Th>
                      <Table.Th>创建时间</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {orders.map((order) => {
                      const typeConfig = getOrderTypeConfig(order.orderType);
                      const statusConfig = getStatusConfig(order.payStatus);
                      const Icon = typeConfig.icon;
                      const enterpriseName = getEnterpriseName(order);
                      return (
                        <Table.Tr key={order.id}>
                          <Table.Td>
                            <Stack gap={2}>
                              <Text size="sm" fw={500}>
                                {order.id}
                              </Text>
                              {order.thirdPartyOrderId && (
                                <Text size="xs" c="gray.6">
                                  {order.thirdPartyOrderId}
                                </Text>
                              )}
                            </Stack>
                          </Table.Td>
                          <Table.Td>
                            <Badge
                              variant="light"
                              color={enterpriseName === '总后台' ? 'violet' : 'cyan'}
                              size="sm"
                            >
                              {enterpriseName}
                            </Badge>
                          </Table.Td>
                          <Table.Td>
                            <Badge
                              leftSection={<Icon size={14} />}
                              color={typeConfig.color}
                              variant="light"
                            >
                              {typeConfig.label}
                            </Badge>
                          </Table.Td>
                          <Table.Td>
                            <Stack gap={2}>
                              <Text size="sm">{order.outTradeNo}</Text>
                              {order.merchantId && (
                                <Text size="xs" c="gray.6">
                                  商户: {order.merchantId}
                                </Text>
                              )}
                            </Stack>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm" fw={600}>
                              ¥{formatAmount(order.totalAmt)}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Badge color={statusConfig.color} variant="light">
                              {statusConfig.label}
                            </Badge>
                          </Table.Td>
                          <Table.Td>
                            <Stack gap={2}>
                              <Text size="sm" c="gray.7">
                                {formatDateTime(order.createdAt)}
                              </Text>
                              {order.payTime && (
                                <Text size="xs" c="gray.5">
                                  支付: {formatDateTime(order.payTime)}
                                </Text>
                              )}
                            </Stack>
                          </Table.Td>
                        </Table.Tr>
                      );
                    })}
                  </Table.Tbody>
                </Table>
              </div>

              {/* 分页 */}
              <Box
                p="md"
                style={{
                  borderTop: '1px solid var(--mantine-color-gray-3)',
                  backgroundColor: 'var(--mantine-color-body)',
                  position: 'sticky',
                  bottom: 0,
                  zIndex: 10,
                }}
              >
                <Group justify="space-between" wrap="wrap">
                  <Group gap="md" wrap="wrap">
                    <Group gap="xs">
                      <Text size="sm" c="gray.6">
                        每页显示:
                      </Text>
                      <Select
                        value={pageSize.toString()}
                        onChange={handlePageSizeChange}
                        data={[
                          { value: '10', label: '10条' },
                          { value: '20', label: '20条' },
                          { value: '50', label: '50条' },
                          { value: '100', label: '100条' },
                        ]}
                        style={{ width: 100 }}
                        size="sm"
                      />
                    </Group>
                  </Group>
                  {totalPages > 1 && (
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
      </Stack>
    </Container>
  );
}
