import { useEffect, useState, useCallback } from 'react';
import {
  Stack,
  Text,
  Badge,
  Button,
  Loader,
  Center,
  Group,
  Pagination,
  Modal,
} from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { getMyRefundList, cancelRefund } from '../../api/refund';
import type { OrderRefund } from '../../api/refund';

export default function MyRefunds() {
  const [loading, setLoading] = useState(true);
  const [refunds, setRefunds] = useState<OrderRefund[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // 取消确认弹窗
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<OrderRefund | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchRefunds = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getMyRefundList({ page, pageSize });
      setRefunds(data.list || []);
      setTotal(data.total || 0);
    } catch (error) {
      console.error('获取退款列表失败', error);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchRefunds();
  }, [fetchRefunds]);

  const getStatusBadge = (status: number) => {
    switch (status) {
      case 0:
        return <Badge color="gray" variant="light">已取消</Badge>;
      case 1:
        return <Badge color="blue" variant="light">申请中</Badge>;
      case 2:
        return <Badge color="teal" variant="light">审核通过</Badge>;
      case 3:
        return <Badge color="red" variant="light">已拒绝</Badge>;
      default:
        return <Badge color="gray" variant="light">未知</Badge>;
    }
  };

  const getRefundStatusBadge = (refundStatus: number, status: number) => {
    // 仅审核通过后显示退款执行状态
    if (status !== 2) return null;
    switch (refundStatus) {
      case 0:
        return <Badge color="orange" variant="outline" size="xs">待退款</Badge>;
      case 1:
        return <Badge color="green" variant="outline" size="xs">退款成功</Badge>;
      case 2:
        return <Badge color="red" variant="outline" size="xs">退款失败</Badge>;
      default:
        return null;
    }
  };

  const handleCancelClick = (refund: OrderRefund) => {
    setCancelTarget(refund);
    setCancelModalOpen(true);
  };

  const handleCancelConfirm = async () => {
    if (!cancelTarget) return;
    try {
      setCancelling(true);
      await cancelRefund(cancelTarget.id);
      Notifications.show({
        title: '成功',
        message: '退款申请已取消',
        color: 'green',
        position: 'top-center',
      });
      setCancelModalOpen(false);
      fetchRefunds();
    } catch (error: any) {
      Notifications.show({
        title: '操作失败',
        message: error?.response?.data?.message || error?.message || '取消失败',
        color: 'red',
        position: 'top-center',
      });
    } finally {
      setCancelling(false);
    }
  };

  const totalPages = Math.ceil(total / pageSize);

  if (loading) {
    return (
      <Center py="xl">
        <Loader size="md" />
      </Center>
    );
  }

  if (refunds.length === 0) {
    return (
      <Center py="xl">
        <Text c="dimmed" size="sm">暂无退款记录</Text>
      </Center>
    );
  }

  return (
    <>
      <Stack gap="sm">
        {refunds.map((refund) => (
          <div
            key={refund.id}
            className="border border-gray-200 rounded-lg p-4 hover:border-indigo-200 transition-colors"
          >
            <Group justify="space-between" align="flex-start">
              <Stack gap={4} style={{ flex: 1 }}>
                {refund.refundNo && (
                  <Group gap="xs">
                    <Text size="sm" fw={500} c="dimmed">退款单号：</Text>
                    <Text size="sm" fw={500}>{refund.refundNo}</Text>
                  </Group>
                )}
                <Group gap="xs">
                  <Text size="sm" fw={500} c="dimmed">退款金额：</Text>
                  <Text size="sm" fw={600} c="red">
                    ¥{Number(refund.refundPrice).toFixed(2)}
                  </Text>
                </Group>
                <Group gap="xs">
                  <Text size="sm" fw={500} c="dimmed">申请原因：</Text>
                  <Text size="sm" lineClamp={2}>{refund.remark || '-'}</Text>
                </Group>
                <Group gap="xs">
                  <Text size="sm" fw={500} c="dimmed">申请时间：</Text>
                  <Text size="sm">{new Date(refund.createdAt).toLocaleString('zh-CN')}</Text>
                </Group>
                {refund.reviewComments && (
                  <Group gap="xs">
                    <Text size="sm" fw={500} c="dimmed">审核意见：</Text>
                    <Text size="sm" c="orange">{refund.reviewComments}</Text>
                  </Group>
                )}
                {refund.refundTime && (
                  <Group gap="xs">
                    <Text size="sm" fw={500} c="dimmed">退款时间：</Text>
                    <Text size="sm">{new Date(refund.refundTime).toLocaleString('zh-CN')}</Text>
                  </Group>
                )}
              </Stack>

              <Stack gap={8} align="flex-end">
                <Group gap={6}>
                  {getStatusBadge(refund.status)}
                  {getRefundStatusBadge(refund.refundStatus, refund.status)}
                </Group>
                {refund.status === 1 && (
                  <Button
                    size="xs"
                    variant="light"
                    color="gray"
                    onClick={() => handleCancelClick(refund)}
                  >
                    取消申请
                  </Button>
                )}
              </Stack>
            </Group>
          </div>
        ))}

        {totalPages > 1 && (
          <Center mt="md">
            <Pagination
              total={totalPages}
              value={page}
              onChange={setPage}
              size="sm"
            />
          </Center>
        )}
      </Stack>

      {/* 取消退款确认弹窗 */}
      <Modal
        opened={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="确认取消"
        centered
        size="sm"
      >
        <Stack gap="md">
          <Text size="sm">确定要取消这笔退款申请吗？取消后可以重新申请。</Text>
          <Group justify="flex-end" gap="sm">
            <Button variant="default" onClick={() => setCancelModalOpen(false)}>
              返回
            </Button>
            <Button
              color="red"
              onClick={handleCancelConfirm}
              loading={cancelling}
            >
              确认取消
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
