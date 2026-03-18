import { useState, useEffect, useMemo, useCallback } from 'react';
import { TrendUp, TrendDown, CurrencyDollar, CalendarBlank } from '@phosphor-icons/react';
import ReactECharts from 'echarts-for-react';
import { ScrollArea, Box } from '@mantine/core';
import {
  getPaymentOrderStatistics,
  getPaymentOrderTrend,
  type PaymentOrderStatistics,
  type PaymentTrendData,
} from '../../api/payment';

export function PaymentStatistics() {
  const [dateRange, setDateRange] = useState(() => {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    return {
      start: firstDay.toISOString().split('T')[0],
      end: lastDay.toISOString().split('T')[0],
    };
  });

  const [loading, setLoading] = useState(true);
  const [orderStats, setOrderStats] = useState<PaymentOrderStatistics | null>(null);
  const [trendData, setTrendData] = useState<PaymentTrendData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 获取统计数据
  const fetchStatistics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const startTime = `${dateRange.start} 00:00:00`;
      const endTime = `${dateRange.end} 23:59:59`;

      const [statsRes, trendRes] = await Promise.all([
        getPaymentOrderStatistics({ startTime, endTime }),
        getPaymentOrderTrend({ startTime, endTime, granularity: 'day' }),
      ]);

      if (statsRes.code === 200 && statsRes.data) {
        setOrderStats(statsRes.data);
      }
      if (trendRes.code === 200 && trendRes.data) {
        setTrendData(trendRes.data);
      }
    } catch (err: any) {
      setError(err.message || '获取统计数据失败');
      console.error('获取统计数据失败:', err);
    } finally {
      setLoading(false);
    }
  }, [dateRange.start, dateRange.end]);

  // 日期范围变化时重新获取数据
  useEffect(() => {
    if (dateRange.start && dateRange.end) {
      fetchStatistics();
    }
  }, [fetchStatistics]);

  // 从后端统计数据中提取展示值
  const stats = useMemo(() => {
    const overview = orderStats?.overview;
    const summary = orderStats?.summary;

    const totalIncome = Number(overview?.paid_amount ?? 0);
    const totalExpense = Number(overview?.refund_amount ?? 0);
    const totalFlow = totalIncome + totalExpense;
    const totalOrders = Number(overview?.total_orders ?? 0);
    const paidOrders = Number(overview?.paid_orders ?? 0);
    const successRate = Number(overview?.pay_rate ?? 0);
    const avgAmount = paidOrders > 0 ? Math.round(totalIncome / paidOrders) : 0;

    return {
      totalIncome,
      totalExpense,
      totalFlow,
      yesterdayIncome: Number(summary?.yesterday_income ?? 0),
      monthIncome: Number(summary?.month_income ?? 0),
      totalOrders,
      paidOrders,
      unpaidOrders: Number(overview?.unpaid_orders ?? 0),
      refundedOrders: Number(overview?.refunded_orders ?? 0),
      successRate,
      avgAmount,
    };
  }, [orderStats]);

  // 收入趋势图表数据（来自后端 trend API）
  const dailyIncomeData = useMemo(() => {
    if (!trendData?.items || trendData.items.length === 0) {
      // 无数据时，仍然生成日期轴
      const start = new Date(dateRange.start);
      const end = new Date(dateRange.end);
      const dates: string[] = [];
      const values: number[] = [];
      const current = new Date(start);
      while (current <= end) {
        dates.push(`${current.getDate()}日`);
        values.push(0);
        current.setDate(current.getDate() + 1);
      }
      return { dates, values };
    }

    // 用 trend API 返回的数据，补全日期范围内的空缺日期
    const itemMap = new Map<string, number>();
    trendData.items.forEach((item) => {
      itemMap.set(item.date, Number(item.amount));
    });

    const start = new Date(dateRange.start);
    const end = new Date(dateRange.end);
    const dates: string[] = [];
    const values: number[] = [];
    const current = new Date(start);
    while (current <= end) {
      const dateStr = current.toISOString().split('T')[0];
      dates.push(`${current.getDate()}日`);
      values.push(itemMap.get(dateStr) || 0);
      current.setDate(current.getDate() + 1);
    }

    return { dates, values };
  }, [trendData, dateRange]);

  // 支出分析（基于后端统计）
  const expenseAnalysis = useMemo(() => {
    if (stats.totalExpense === 0) {
      return { refundPercent: 0, feePercent: 0 };
    }
    // 目前所有支出均为退款
    return { refundPercent: 100, feePercent: 0 };
  }, [stats.totalExpense]);

  const cards = [
    {
      title: '总收入',
      value: stats.totalIncome,
      icon: TrendUp,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50/50',
      borderColor: 'border-emerald-100',
    },
    {
      title: '总支出',
      value: stats.totalExpense,
      icon: TrendDown,
      color: 'text-rose-600',
      bgColor: 'bg-rose-50/50',
      borderColor: 'border-rose-100',
    },
    {
      title: '总流水',
      value: stats.totalFlow,
      icon: CurrencyDollar,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50/50',
      borderColor: 'border-blue-100',
    },
    {
      title: '昨日收入',
      value: stats.yesterdayIncome,
      icon: TrendUp,
      color: 'text-violet-600',
      bgColor: 'bg-violet-50/50',
      borderColor: 'border-violet-100',
    },
    {
      title: '本月收入',
      value: stats.monthIncome,
      icon: TrendUp,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50/50',
      borderColor: 'border-amber-100',
    },
  ];

  // ECharts配置 - 收入趋势
  const incomeChartOption = useMemo(() => ({
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params: any) => {
        const param = params[0];
        return `${param.name}<br/>${param.seriesName}: ¥${param.value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: dailyIncomeData.dates,
      axisLine: { lineStyle: { color: '#E5E7EB' } },
      axisLabel: { color: '#9CA3AF', fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#F3F4F6' } },
      axisLabel: {
        color: '#9CA3AF',
        fontSize: 11,
        formatter: (value: number) => {
          if (value >= 10000) return `${(value / 10000).toFixed(1)}万`;
          return value.toString();
        },
      },
    },
    series: [
      {
        name: '收入',
        type: 'bar',
        data: dailyIncomeData.values,
        itemStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: '#10B981' },
              { offset: 1, color: '#059669' },
            ],
          },
          borderRadius: [6, 6, 0, 0],
        },
        barMaxWidth: 24,
      },
    ],
  }), [dailyIncomeData]);

  return (
    <Box style={{ height: 'calc(100vh - 60px)', display: 'flex', flexDirection: 'column' }}>
      <ScrollArea style={{ flex: 1 }} type="auto">
        <Box p="md" mb={30}>
          <div className="space-y-6">
            {/* 标题 */}
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">支付统计</h2>
              <p className="text-sm text-gray-500 mt-1">实时数据概览</p>
            </div>

            {/* 错误提示 */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {/* 加载状态 */}
            {loading && (
              <div className="text-center py-8 text-gray-500">加载中...</div>
            )}

      {/* 快速数据 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white/80 backdrop-blur rounded-xl p-4 border border-gray-100/50 text-center">
          <p className="text-xs text-gray-500">总订单数</p>
          <p className="text-xl font-semibold text-gray-900 mt-1">{stats.totalOrders}</p>
        </div>
        <div className="bg-white/80 backdrop-blur rounded-xl p-4 border border-gray-100/50 text-center">
          <p className="text-xs text-gray-500">支付成功率</p>
          <p className="text-xl font-semibold text-emerald-600 mt-1">{stats.successRate}%</p>
        </div>
        <div className="bg-white/80 backdrop-blur rounded-xl p-4 border border-gray-100/50 text-center">
          <p className="text-xs text-gray-500">笔均金额</p>
          <p className="text-xl font-semibold text-gray-900 mt-1">¥{stats.avgAmount.toLocaleString('zh-CN')}</p>
        </div>
        <div className="bg-white/80 backdrop-blur rounded-xl p-4 border border-gray-100/50 text-center">
          <p className="text-xs text-gray-500">已支付订单</p>
          <p className="text-xl font-semibold text-blue-600 mt-1">{stats.paidOrders}</p>
        </div>
      </div>

      {/* 统计周期选择 */}
      <div className="bg-white/80 backdrop-blur rounded-2xl p-5 border border-gray-100/50">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center border border-slate-200/50">
              <CalendarBlank className="w-5 h-5 text-slate-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">统计周期</p>
              <p className="text-base font-medium text-gray-900 mt-0.5">
                {dateRange.start} ~ {dateRange.end}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-500">开始日期</label>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-500">结束日期</label>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={loading}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 统计卡片 */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((card, index) => {
            const Icon = card.icon;
            return (
              <div
                key={index}
                className={`bg-white/80 backdrop-blur rounded-2xl p-5 border ${card.borderColor} hover:shadow-sm transition-all`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl ${card.bgColor} flex items-center justify-center border ${card.borderColor}`}>
                    <Icon size={20} className={card.color} />
                  </div>
                </div>

                <div>
                  <p className="text-xs text-gray-500">{card.title}</p>
                  <p className="text-2xl font-semibold text-gray-900 mt-1">
                    ¥{card.value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 数据图表 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 收入趋势图 */}
        <div className="bg-white/80 backdrop-blur rounded-2xl p-5 border border-gray-100/50">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-medium text-gray-900">收入趋势</h3>
              <p className="text-xs text-gray-500 mt-0.5">日期范围内每日收入变化</p>
            </div>
            {trendData?.peak_date && Number(trendData.peak_amount) > 0 && (
              <div className="px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-100">
                <span className="text-xs font-medium text-emerald-600">
                  峰值 ¥{Number(trendData.peak_amount).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            )}
          </div>
          <ReactECharts
            option={incomeChartOption}
            style={{ height: '240px' }}
            opts={{ renderer: 'svg' }}
          />
        </div>

        {/* 支出分析 */}
        <div className="bg-white/80 backdrop-blur rounded-2xl p-5 border border-gray-100/50">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-medium text-gray-900">支出分析</h3>
              <p className="text-xs text-gray-500 mt-0.5">主要支出分类占比</p>
            </div>
            <div className="px-2 py-1 rounded-lg bg-blue-50 border border-blue-100">
              <span className="text-xs font-medium text-blue-600">
                {stats.refundedOrders} 笔退款
              </span>
            </div>
          </div>
          <div className="space-y-3 mt-8">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-gray-600">退款支出</span>
                <span className="font-medium text-gray-900">{expenseAnalysis.refundPercent}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-400 to-blue-500 rounded-full" style={{ width: `${expenseAnalysis.refundPercent}%` }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-gray-600">手续费</span>
                <span className="font-medium text-gray-900">{expenseAnalysis.feePercent}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-violet-400 to-violet-500 rounded-full" style={{ width: `${expenseAnalysis.feePercent}%` }} />
              </div>
            </div>
            <div className="pt-4 mt-4 border-t border-gray-100">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">总支出</p>
                  <p className="text-lg font-semibold text-gray-900 mt-1">
                    ¥{stats.totalExpense.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">日期范围</p>
                  <p className="text-lg font-semibold text-gray-900 mt-1">
                    {dateRange.start} ~ {dateRange.end}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
          </div>
        </Box>
      </ScrollArea>
    </Box>
  );
}
