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
  Textarea,
} from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { applyRefund, getMyRefundList } from '../../api/refund';
import type { OrderRefund } from '../../api/refund';
import { useAuth } from '../../auth/AuthContext';
import request from '../../services/request';

/** 支付订单（来自 wcu_payment_order 表） */
interface PaymentOrderVO {
  id: number;
  enterpriseId: number;
  userId: number;
  outTradeNo: string;
  totalAmt: number; // 单位：分
  payStatus: number; // 0=未支付，1=已支付，2=已退款
  orderType: number;
  remark?: string;
  createdAt: string;
  payTime?: string;
}

export default function MyOrders() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<PaymentOrderVO[]>([]);
  // paymentOrderId -> 退款申请状态（0=取消, 1=申请中, 2=通过, 3=拒绝）
  const [refundMap, setRefundMap] = useState<Map<number, OrderRefund>>(new Map());
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // 退款弹窗
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [refundRemark, setRefundRemark] = useState('');
  const [refundTarget, setRefundTarget] = useState<PaymentOrderVO | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchOrders = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      // 同时获取支付订单和退款记录
      const [ordersRes, refundsRes] = await Promise.all([
        request.get<PaymentOrderVO[]>('/v1/registration-record/refund/my-orders'),
        getMyRefundList({ page: 1, pageSize: 999 }),
      ]);

      setOrders(ordersRes.data || []);

      // 建立 paymentOrderId -> 退款记录 的映射（取最新的活跃记录）
      const map = new Map<number, OrderRefund>();
      const refundList = refundsRes.list || [];
      for (const r of refundList) {
        // 只记录活跃状态（申请中=1 或 通过=2）的退款
        if (r.status === 1 || r.status === 2) {
          const existing = map.get(r.paymentOrderId);
          if (!existing || new Date(r.createdAt) > new Date(existing.createdAt)) {
            map.set(r.paymentOrderId, r);
          }
        }
      }
      setRefundMap(map);
    } catch (error) {
      console.error('获取订单列表失败', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const getPayStatusBadge = (status: number) => {
    switch (status) {
      case 0:
        return <Badge color="orange" variant="light">未支付</Badge>;
      case 1:
        return <Badge color="green" variant="light">已支付</Badge>;
      case 2:
        return <Badge color="gray" variant="light">已退款</Badge>;
      default:
        return <Badge color="gray" variant="light">未知</Badge>;
    }
  };

  /** 根据订单的退款状态渲染按钮 */
  const renderRefundButton = (order: PaymentOrderVO) => {
    // 非已支付状态不显示
    if (order.payStatus !== 1) return null;

    const activeRefund = refundMap.get(order.id);
    if (activeRefund) {
      if (activeRefund.status === 1) {
        // 申请中 - 不可点击
        return (
          <Badge color="blue" variant="light" size="lg">
            申请中
          </Badge>
        );
      }
      if (activeRefund.status === 2) {
        // 审核通过，退款处理中
        if (activeRefund.refundStatus === 1) {
          return (
            <Badge color="green" variant="light" size="lg">
              退款成功
            </Badge>
          );
        }
        if (activeRefund.refundStatus === 2) {
          // 退款失败，可重新申请
          return (
            <Button
              size="xs"
              variant="light"
              color="red"
              onClick={() => handleRefundClick(order)}
            >
              重新申请
            </Button>
          );
        }
        return (
          <Badge color="teal" variant="light" size="lg">
            退款处理中
          </Badge>
        );
      }
    }

    // 无退款记录或已取消/已拒绝，可以申请
    return (
      <Button
        size="xs"
        variant="light"
        color="red"
        onClick={() => handleRefundClick(order)}
      >
        申请退款
      </Button>
    );
  };

  const handleRefundClick = (order: PaymentOrderVO) => {
    setRefundTarget(order);
    setRefundRemark('');
    setRefundModalOpen(true);
  };

  const handleRefundSubmit = async () => {
    if (!refundTarget || !refundRemark.trim()) {
      Notifications.show({
        title: '提示',
        message: '请填写退款原因',
        color: 'orange',
        position: 'top-center',
      });
      return;
    }

    try {
      setSubmitting(true);
      await applyRefund({
        paymentOrderId: refundTarget.id,
        remark: refundRemark.trim(),
      });
      Notifications.show({
        title: '成功',
        message: '退款申请已提交，请等待审核',
        color: 'green',
        position: 'top-center',
      });
      setRefundModalOpen(false);
      fetchOrders();
    } catch (error: any) {
      Notifications.show({
        title: '申请失败',
        message: error?.response?.data?.message || error?.message || '退款申请失败',
        color: 'red',
        position: 'top-center',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // 分页
  const totalPages = Math.ceil(orders.length / pageSize);
  const pagedOrders = orders.slice((page - 1) * pageSize, page * pageSize);

  if (loading) {
    return (
      <Center py="xl">
        <Loader size="md" />
      </Center>
    );
  }

  if (orders.length === 0) {
    return (
      <Center py="xl">
        <Text c="dimmed" size="sm">暂无订单记录</Text>
      </Center>
    );
  }

  return (
    <>
      <Stack gap="sm">
        {pagedOrders.map((order) => (
          <div
            key={order.id}
            className="border border-gray-200 rounded-lg p-4 hover:border-indigo-200 transition-colors"
          >
            <Group justify="space-between" align="flex-start">
              <Stack gap={4} style={{ flex: 1 }}>
                <Group gap="xs">
                  <Text size="sm" fw={500} c="dimmed">订单号：</Text>
                  <Text size="sm" fw={500}>{order.outTradeNo || '-'}</Text>
                </Group>
                <Group gap="xs">
                  <Text size="sm" fw={500} c="dimmed">金额：</Text>
                  <Text size="sm" fw={600} c="indigo">
                    ¥{(order.totalAmt / 100).toFixed(2)}
                  </Text>
                </Group>
                <Group gap="xs">
                  <Text size="sm" fw={500} c="dimmed">下单时间：</Text>
                  <Text size="sm">{new Date(order.createdAt).toLocaleString('zh-CN')}</Text>
                </Group>
                {order.payTime && (
                  <Group gap="xs">
                    <Text size="sm" fw={500} c="dimmed">支付时间：</Text>
                    <Text size="sm">{new Date(order.payTime).toLocaleString('zh-CN')}</Text>
                  </Group>
                )}
              </Stack>

              <Stack gap={8} align="flex-end">
                {getPayStatusBadge(order.payStatus)}
                {renderRefundButton(order)}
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

      {/* 退款申请弹窗 */}
      <Modal
        opened={refundModalOpen}
        onClose={() => setRefundModalOpen(false)}
        title="申请退款"
        centered
      >
        <Stack gap="md">
          <div>
            <Text size="sm" c="dimmed">订单号</Text>
            <Text size="sm" fw={500}>{refundTarget?.outTradeNo}</Text>
          </div>
          <div>
            <Text size="sm" c="dimmed">退款金额</Text>
            <Text size="sm" fw={600} c="red">
              ¥{refundTarget ? (refundTarget.totalAmt / 100).toFixed(2) : '0.00'}
            </Text>
          </div>
          <Textarea
            label="退款原因"
            placeholder="请输入退款原因（必填）"
            value={refundRemark}
            onChange={(e) => setRefundRemark(e.currentTarget.value)}
            minRows={3}
            required
          />
          <Group justify="flex-end" gap="sm">
            <Button variant="default" onClick={() => setRefundModalOpen(false)}>
              取消
            </Button>
            <Button
              color="red"
              onClick={handleRefundSubmit}
              loading={submitting}
            >
              确认申请退款
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
