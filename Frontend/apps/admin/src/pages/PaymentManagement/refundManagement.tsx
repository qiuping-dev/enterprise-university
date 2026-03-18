import { useState, useEffect, useCallback } from 'react';
import { MagnifyingGlass, Funnel, Check, X, Eye, WarningCircle } from '@phosphor-icons/react';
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
  Modal,
  Textarea,
} from '@mantine/core';
import { getOrderRefundList, reviewOrderRefund, getEnterpriseOptions, type OrderRefund, type GetOrderRefundListParams, type EnterpriseOption } from '../../api/payment';
import type { PageResponse } from '../../api/types/common';
import { useAuth } from '../../contexts/AuthContext';

export function RefundManagement() {
  const { user } = useAuth();
  const [searchText, setSearchText] = useState('');
  const [filterAppStatus, setFilterAppStatus] = useState<string | null>('all');
  const [filterRefundStatus, setFilterRefundStatus] = useState<string | null>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [applications, setApplications] = useState<OrderRefund[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    pageSize: 10,
  });
  const [selectedApplication, setSelectedApplication] = useState<OrderRefund | null>(null);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [auditAction, setAuditAction] = useState<'approve' | 'reject'>('approve');
  const [auditRemark, setAuditRemark] = useState('');
  const [auditLoading, setAuditLoading] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [detailApplication, setDetailApplication] = useState<OrderRefund | null>(null);

  // 企业名称映射
  const [enterpriseOptions, setEnterpriseOptions] = useState<EnterpriseOption[]>([]);
  const [enterpriseMap, setEnterpriseMap] = useState<Map<number, string>>(new Map());
  const [filterEnterprise, setFilterEnterprise] = useState<string | null>('all');

  // 获取企业列表（仅加载一次）
  useEffect(() => {
    const fetchEnterprises = async () => {
      try {
        const response = await getEnterpriseOptions();
        if (response.code === 200 && response.data) {
          setEnterpriseOptions(response.data);
          const map = new Map<number, string>();
          response.data.forEach((e: EnterpriseOption) => map.set(e.id, e.name));
          setEnterpriseMap(map);
        }
      } catch (err) {
        console.error('获取企业列表失败:', err);
      }
    };
    fetchEnterprises();
  }, []);

  // 根据 enterpriseId 获取企业名称
  const getEnterpriseName = (refund: OrderRefund): string => {
    const eid = refund.enterpriseId;
    if (eid === 0 || eid === undefined || eid === null) return '总平台';
    return enterpriseMap.get(eid) || `企业#${eid}`;
  };

  // 获取退款申请列表
  const fetchApplications = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError(null);

      const params: GetOrderRefundListParams = {
        page: currentPage,
        pageSize: pageSize,
        enablePagination: true,
      };

      // 申请状态筛选
      if (filterAppStatus && filterAppStatus !== 'all') {
        params.status = parseInt(filterAppStatus);
      }

      // 退款状态筛选
      if (filterRefundStatus && filterRefundStatus !== 'all') {
        params.refundStatus = parseInt(filterRefundStatus);
      }

      // 企业筛选
      if (filterEnterprise && filterEnterprise !== 'all') {
        params.enterpriseId = parseInt(filterEnterprise);
      }

      // 搜索参数
      if (searchText.trim()) {
        const searchTrimmed = searchText.trim();
        // 如果是纯数字，优先作为用户ID精确查询
        if (/^\d+$/.test(searchTrimmed)) {
          params.userId = parseInt(searchTrimmed);
        } else {
          // 否则作为退款单号模糊搜索
          params.refundNo = searchTrimmed;
        }
      }

      const response = await getOrderRefundList(params);

      if (response.code === 200) {
        const data = response.data as PageResponse<OrderRefund>;
        setApplications(data.list || []);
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
      console.error('获取退款申请数据失败:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [currentPage, pageSize, filterAppStatus, filterRefundStatus, filterEnterprise, searchText]);

  // 初始加载和参数变化时重新获取数据
  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // 搜索处理
  const handleSearch = useCallback(() => {
    setCurrentPage(1); // 重置到第一页
    fetchApplications();
  }, [fetchApplications]);

  // 申请状态配置
  const getApplicationStatusConfig = (status: number) => {
    switch (status) {
      case 1:
        return { label: '申请中', color: 'yellow', icon: WarningCircle };
      case 2:
        return { label: '已通过', color: 'green', icon: Check };
      case 3:
        return { label: '已拒绝', color: 'red', icon: X };
      case 0:
        return { label: '已取消', color: 'gray', icon: X };
      default:
        return { label: '未知', color: 'gray', icon: WarningCircle };
    }
  };

  // 退款状态配置
  const getRefundStatusConfig = (refundStatus: number) => {
    switch (refundStatus) {
      case 1:
        return { label: '退款成功', color: 'green' };
      case 2:
        return { label: '退款失败', color: 'red' };
      case 0:
      default:
        return { label: '未退款', color: 'gray' };
    }
  };

  // 处理审核
  const handleAudit = (application: OrderRefund, action: 'approve' | 'reject') => {
    setSelectedApplication(application);
    setAuditAction(action);
    setShowAuditModal(true);
    setAuditRemark('');
  };

  // 确认审核
  const confirmAudit = async () => {
    if (!selectedApplication || !user) return;

    try {
      setAuditLoading(true);
      const response = await reviewOrderRefund(
        {
          id: selectedApplication.id,
          status: auditAction === 'approve' ? 2 : 3,
          reviewComments: auditRemark || (auditAction === 'approve' ? '审核通过' : '审核拒绝'),
        },
        user.id
      );

      if (response.code === 200) {
        const newStatus = auditAction === 'approve' ? 2 : 3;
        // 乐观更新：立即更新本地表格状态
        setApplications((prev) =>
          prev.map((item) =>
            item.id === selectedApplication.id
              ? { ...item, status: newStatus, reviewComments: auditRemark || (auditAction === 'approve' ? '审核通过' : '审核拒绝'), reviewTime: new Date().toISOString() }
              : item
          )
        );
        setShowAuditModal(false);
        setSelectedApplication(null);
        setAuditRemark('');
        // 静默刷新获取服务端最新数据（不显示loading）
        fetchApplications(true);
      } else {
        setError(response.message || '审核失败');
      }
    } catch (err: any) {
      setError(err.message || '审核失败');
      console.error('审核失败:', err);
    } finally {
      setAuditLoading(false);
    }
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

  // 统计信息
  const stats = {
    total: pagination.total,
    pending: applications.filter((a) => a.status === 1).length,
    approved: applications.filter((a) => a.status === 2).length,
    rejected: applications.filter((a) => a.status === 3).length,
  };

  const totalPages = Math.ceil(pagination.total / pageSize);

  return (
    <Container size="xl" className="py-6">
      <Stack gap="lg">
        {/* 标题 */}
        <div>
          <Text size="xl" fw={600} c="gray.9">
            退款申请管理
          </Text>
          <Text size="sm" c="gray.6" mt={4}>
            查看、审核和管理退款申请
          </Text>
        </div>

        {/* 筛选和搜索区域 */}
        <Paper shadow="sm" p="lg" radius="md" withBorder>
          <Stack gap="md">
            {/* 搜索框 */}
            <TextInput
              placeholder="搜索用户ID、退款单号、备注..."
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
                  placeholder="全部申请状态"
                  value={filterAppStatus}
                  onChange={setFilterAppStatus}
                  data={[
                    { value: 'all', label: '全部申请状态' },
                    { value: '1', label: '申请中' },
                    { value: '2', label: '已通过' },
                    { value: '3', label: '已拒绝' },
                    { value: '0', label: '已取消' },
                  ]}
                  style={{ width: 150 }}
                />
              </Group>

              <Select
                placeholder="全部退款状态"
                value={filterRefundStatus}
                onChange={setFilterRefundStatus}
                data={[
                  { value: 'all', label: '全部退款状态' },
                  { value: '0', label: '未退款' },
                  { value: '1', label: '退款成功' },
                  { value: '2', label: '退款失败' },
                ]}
                style={{ width: 150 }}
              />

              <Select
                placeholder="全部企业"
                value={filterEnterprise}
                onChange={(val) => {
                  setFilterEnterprise(val);
                  setCurrentPage(1);
                }}
                data={[
                  { value: 'all', label: '全部企业' },
                  ...enterpriseOptions.map((e) => ({
                    value: String(e.id),
                    label: e.name,
                  })),
                ]}
                searchable
                style={{ width: 200 }}
              />
            </Group>
          </Stack>
        </Paper>

        {/* 统计摘要 */}
        <Grid>
          <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
            <Paper shadow="sm" p="md" radius="md" withBorder>
              <Text size="sm" c="gray.6">
                总申请数
              </Text>
              <Text size="xl" fw={600} c="gray.9" mt={4}>
                {stats.total}
              </Text>
            </Paper>
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
            <Paper shadow="sm" p="md" radius="md" withBorder>
              <Text size="sm" c="gray.6">
                申请中
              </Text>
              <Text size="xl" fw={600} c="yellow.6" mt={4}>
                {stats.pending}
              </Text>
            </Paper>
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
            <Paper shadow="sm" p="md" radius="md" withBorder>
              <Text size="sm" c="gray.6">
                已通过
              </Text>
              <Text size="xl" fw={600} c="green.6" mt={4}>
                {stats.approved}
              </Text>
            </Paper>
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
            <Paper shadow="sm" p="md" radius="md" withBorder>
              <Text size="sm" c="gray.6">
                已拒绝
              </Text>
              <Text size="xl" fw={600} c="red.6" mt={4}>
                {stats.rejected}
              </Text>
            </Paper>
          </Grid.Col>
        </Grid>

        {/* 错误提示 */}
        {error && (
          <Alert color="red" title="错误" onClose={() => setError(null)} withCloseButton>
            {error}
          </Alert>
        )}

        {/* 申请列表 */}
        <Paper shadow="sm" radius="md" withBorder>
          {loading ? (
            <Center p="xl">
              <Loader size="lg" />
            </Center>
          ) : applications.length === 0 ? (
            <Center p="xl">
              <Text c="gray.6">暂无数据</Text>
            </Center>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table striped highlightOnHover>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th style={{ whiteSpace: 'nowrap' }}>退款单号</Table.Th>
                      <Table.Th style={{ whiteSpace: 'nowrap' }}>所属企业</Table.Th>
                      <Table.Th style={{ whiteSpace: 'nowrap' }}>退款金额</Table.Th>
                      <Table.Th style={{ whiteSpace: 'nowrap' }}>申请状态</Table.Th>
                      <Table.Th style={{ whiteSpace: 'nowrap' }}>退款状态</Table.Th>
                      <Table.Th style={{ whiteSpace: 'nowrap' }}>创建时间</Table.Th>
                      <Table.Th style={{ whiteSpace: 'nowrap', position: 'sticky', right: 0, background: '#fff', zIndex: 1 }}>操作</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {applications.map((app) => {
                      const appStatusConfig = getApplicationStatusConfig(app.status);
                      const refundStatusConfig = getRefundStatusConfig(app.refundStatus);
                      const StatusIcon = appStatusConfig.icon;
                      return (
                        <Table.Tr key={app.id}>
                          <Table.Td>
                            <Stack gap={2}>
                              <Text size="sm" fw={500}>
                                {app.id}
                              </Text>
                              {app.refundNo && (
                                <Text size="xs" c="gray.6">
                                  {app.refundNo}
                                </Text>
                              )}
                            </Stack>
                          </Table.Td>
                          <Table.Td style={{ whiteSpace: 'nowrap' }}>
                            <Text size="sm">{getEnterpriseName(app)}</Text>
                          </Table.Td>
                          <Table.Td style={{ whiteSpace: 'nowrap' }}>
                            <Text size="sm" fw={600} c="red.6">
                              ¥{app.refundPrice.toFixed(2)}
                            </Text>
                          </Table.Td>
                          <Table.Td style={{ whiteSpace: 'nowrap' }}>
                            <Badge
                              leftSection={<StatusIcon size={14} />}
                              color={appStatusConfig.color}
                              variant="light"
                            >
                              {appStatusConfig.label}
                            </Badge>
                          </Table.Td>
                          <Table.Td style={{ whiteSpace: 'nowrap' }}>
                            <Badge
                              color={refundStatusConfig.color}
                              variant="light"
                            >
                              {refundStatusConfig.label}
                            </Badge>
                          </Table.Td>
                          <Table.Td style={{ whiteSpace: 'nowrap' }}>
                            <Text size="sm" c="gray.7">
                              {formatDateTime(app.createdAt)}
                            </Text>
                            {app.reviewTime && (
                              <Text size="xs" c="gray.5">
                                审核: {formatDateTime(app.reviewTime)}
                              </Text>
                            )}
                          </Table.Td>
                          <Table.Td style={{ whiteSpace: 'nowrap', position: 'sticky', right: 0, background: 'inherit', zIndex: 1 }}>
                            {app.status === 1 ? (
                              <Group gap="xs" wrap="nowrap">
                                <Button
                                  size="xs"
                                  color="green"
                                  variant="light"
                                  leftSection={<Check size={14} />}
                                  onClick={() => handleAudit(app, 'approve')}
                                >
                                  通过
                                </Button>
                                <Button
                                  size="xs"
                                  color="red"
                                  variant="light"
                                  leftSection={<X size={14} />}
                                  onClick={() => handleAudit(app, 'reject')}
                                >
                                  拒绝
                                </Button>
                              </Group>
                            ) : (
                              <Button
                                size="xs"
                                variant="light"
                                leftSection={<Eye size={14} />}
                                onClick={() => {
                                  setDetailApplication(app);
                                  setShowDetailModal(true);
                                }}
                              >
                                查看
                              </Button>
                            )}
                          </Table.Td>
                        </Table.Tr>
                      );
                    })}
                  </Table.Tbody>
                </Table>
              </div>

              {/* 分页 */}
              <Box p="md" className="border-t border-gray-200">
                <Group justify="space-between" wrap="wrap">
                  <Group gap="xs" align="center">
                    <Text size="sm" c="gray.6">每页显示</Text>
                    <Select
                      value={String(pageSize)}
                      onChange={(val) => {
                        setPageSize(Number(val));
                        setCurrentPage(1);
                      }}
                      data={[
                        { value: '10', label: '10条' },
                        { value: '20', label: '20条' },
                        { value: '50', label: '50条' },
                      ]}
                      size="xs"
                      style={{ width: 80 }}
                    />
                  </Group>
                  <Pagination
                    value={currentPage}
                    onChange={setCurrentPage}
                    total={totalPages || 1}
                    size="sm"
                  />
                </Group>
              </Box>
            </>
          )}
        </Paper>

        {/* 审核确认弹窗 */}
        <Modal
          opened={showAuditModal}
          onClose={() => {
            if (!auditLoading) {
              setShowAuditModal(false);
              setSelectedApplication(null);
              setAuditRemark('');
            }
          }}
          title={auditAction === 'approve' ? '确认通过退款申请' : '确认拒绝退款申请'}
          size="md"
        >
          {selectedApplication && (
            <Stack gap="md">
              <Paper p="md" bg="gray.0" radius="md">
                <Grid>
                  <Grid.Col span={6}>
                    <Text size="sm" c="gray.6">
                      用户ID
                    </Text>
                    <Text size="sm" fw={500} mt={4}>
                      {selectedApplication.userId}
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Text size="sm" c="gray.6">
                      退款金额
                    </Text>
                    <Text size="sm" fw={600} c="red.6" mt={4}>
                      ¥{selectedApplication.refundPrice.toFixed(2)}
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={12}>
                    <Text size="sm" c="gray.6">
                      退款原因
                    </Text>
                    <Text size="sm" mt={4}>
                      {selectedApplication.remark || '-'}
                    </Text>
                  </Grid.Col>
                </Grid>
              </Paper>

              <Textarea
                label="审核备注"
                placeholder="输入审核备注..."
                value={auditRemark}
                onChange={(e) => setAuditRemark(e.currentTarget.value)}
                rows={3}
              />

              <Group justify="flex-end" mt="md">
                <Button
                  variant="default"
                  onClick={() => {
                    setShowAuditModal(false);
                    setSelectedApplication(null);
                    setAuditRemark('');
                  }}
                  disabled={auditLoading}
                >
                  取消
                </Button>
                <Button
                  color={auditAction === 'approve' ? 'green' : 'red'}
                  onClick={confirmAudit}
                  loading={auditLoading}
                >
                  {auditAction === 'approve' ? '确认通过' : '确认拒绝'}
                </Button>
              </Group>
            </Stack>
          )}
        </Modal>

        {/* 详情查看弹窗 */}
        <Modal
          opened={showDetailModal}
          onClose={() => {
            setShowDetailModal(false);
            setDetailApplication(null);
          }}
          title="退款详情"
          size="md"
        >
          {detailApplication && (
            <Stack gap="md">
              <Paper p="md" bg="gray.0" radius="md">
                <Grid>
                  <Grid.Col span={6}>
                    <Text size="sm" c="gray.6">退款单号</Text>
                    <Text size="sm" fw={500} mt={4}>{detailApplication.id}</Text>
                    {detailApplication.refundNo && (
                      <Text size="xs" c="gray.5">{detailApplication.refundNo}</Text>
                    )}
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Text size="sm" c="gray.6">所属企业</Text>
                    <Text size="sm" fw={500} mt={4}>{getEnterpriseName(detailApplication)}</Text>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Text size="sm" c="gray.6">订单ID</Text>
                    <Text size="sm" fw={500} mt={4}>{detailApplication.paymentOrderId}</Text>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Text size="sm" c="gray.6">退款金额</Text>
                    <Text size="sm" fw={600} c="red.6" mt={4}>¥{detailApplication.refundPrice.toFixed(2)}</Text>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Text size="sm" c="gray.6">申请状态</Text>
                    <Badge
                      color={getApplicationStatusConfig(detailApplication.status).color}
                      variant="light"
                      mt={4}
                    >
                      {getApplicationStatusConfig(detailApplication.status).label}
                    </Badge>
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Text size="sm" c="gray.6">退款状态</Text>
                    <Badge
                      color={getRefundStatusConfig(detailApplication.refundStatus).color}
                      variant="light"
                      mt={4}
                    >
                      {getRefundStatusConfig(detailApplication.refundStatus).label}
                    </Badge>
                  </Grid.Col>
                  <Grid.Col span={12}>
                    <Text size="sm" c="gray.6">申请备注</Text>
                    <Text size="sm" mt={4}>{detailApplication.remark || '-'}</Text>
                  </Grid.Col>
                  {detailApplication.reviewComments && (
                    <Grid.Col span={12}>
                      <Text size="sm" c="gray.6">审核意见</Text>
                      <Text size="sm" mt={4}>{detailApplication.reviewComments}</Text>
                    </Grid.Col>
                  )}
                  <Grid.Col span={6}>
                    <Text size="sm" c="gray.6">创建时间</Text>
                    <Text size="sm" mt={4}>{formatDateTime(detailApplication.createdAt)}</Text>
                  </Grid.Col>
                  {detailApplication.reviewTime && (
                    <Grid.Col span={6}>
                      <Text size="sm" c="gray.6">审核时间</Text>
                      <Text size="sm" mt={4}>{formatDateTime(detailApplication.reviewTime)}</Text>
                    </Grid.Col>
                  )}
                  {detailApplication.refundTime && (
                    <Grid.Col span={6}>
                      <Text size="sm" c="gray.6">退款时间</Text>
                      <Text size="sm" mt={4}>{formatDateTime(detailApplication.refundTime)}</Text>
                    </Grid.Col>
                  )}
                </Grid>
              </Paper>
            </Stack>
          )}
        </Modal>
      </Stack>
    </Container>
  );
}
