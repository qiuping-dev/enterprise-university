/**
 * 支付相关接口
 */

import request from '../services/request';
import type { ApiResponse, PageResponse } from './types/common';

/**
 * 支付流水统计信息
 */
export interface PaymentStatistics {
  total_income: number; // 总收入
  total_expense: number; // 总支出
  total_flow: number; // 总流水
  yesterday_income: number; // 昨日收入
  yesterday_expense: number; // 昨日支出
  month_start: string; // 月份开始时间
  month_end: string; // 月份结束时间
}

/**
 * 支付流水信息
 */
export interface PaymentTransaction {
  id: number;
  type: number; // 类型，1=收入（业务收入+津贴支出），2=支出（业务支出+津贴收入），3=豁免
  userId: number;
  paymentNumber: string; // 支付单号
  divideProfit?: number; // 分润金额
  putAmount?: number; // 支付金额
  fee?: number; // 手续费
  createtime: string; // 创建时间
  [key: string]: any;
}

/**
 * 获取支付流水统计
 */
export const getPaymentStatistics = (): Promise<ApiResponse<PaymentStatistics>> => {
  return request.get<PaymentStatistics>('/v1/admin/payment-transaction/statistics');
};

/**
 * 获取支付流水列表的请求参数
 */
export interface GetPaymentTransactionListParams {
  type?: number; // 类型筛选，1=收入（业务收入+津贴支出），2=支出（业务支出+津贴收入），3=豁免
  userId?: number; // 用户ID精确查询
  paymentNumber?: string; // 支付单号模糊搜索
  startTime?: string; // 开始时间，格式：YYYY-MM-DD HH:mm:ss
  endTime?: string; // 结束时间，格式：YYYY-MM-DD HH:mm:ss
  page?: number; // 页码，从1开始
  pageSize?: number; // 每页条数
  enablePagination?: boolean; // 是否启用分页，默认true
}

/**
 * 获取支付流水列表
 */
export const getPaymentTransactionList = (
  params?: GetPaymentTransactionListParams
): Promise<ApiResponse<PageResponse<PaymentTransaction> | PaymentTransaction[]>> => {
  return request.get<PageResponse<PaymentTransaction> | PaymentTransaction[]>(
    '/v1/admin/payment-transaction/list',
    params
  );
};

/**
 * 支付订单统计（基于订单表的详细统计）
 */
export interface PaymentOrderStatistics {
  overview: {
    total_income: number;
    total_orders: number;
    paid_orders: number;
    unpaid_orders: number;
    refunded_orders: number;
    paid_amount: number;
    refund_amount: number;
    pay_rate: number;
  };
  summary: {
    yesterday_income: number;
    month_income: number;
  };
  by_channel: Array<{
    channel: number;
    channel_name: string;
    count: number;
    amount: number;
  }>;
  by_project: Array<{
    project_id: number;
    project_name: string;
    count: number;
    amount: number;
  }>;
}

/**
 * 获取支付订单统计
 */
export const getPaymentOrderStatistics = (
  params?: { startTime?: string; endTime?: string }
): Promise<ApiResponse<PaymentOrderStatistics>> => {
  return request.get<PaymentOrderStatistics>('/v1/admin/payment-order/statistics', params);
};

/**
 * 收入趋势数据
 */
export interface PaymentTrendData {
  granularity: string;
  items: Array<{
    date: string;
    count: number;
    amount: number;
  }>;
  peak_date: string;
  peak_amount: number;
}

/**
 * 获取收入趋势
 */
export const getPaymentOrderTrend = (
  params?: { startTime?: string; endTime?: string; granularity?: string }
): Promise<ApiResponse<PaymentTrendData>> => {
  return request.get<PaymentTrendData>('/v1/admin/payment-order/trend', params);
};

/**
 * 支付订单信息
 */
export interface PaymentOrder {
  id: number;
  userId: number;
  orderType: number; // 1=ICBC，2=微信，3=支付宝
  merchantId?: string;
  appId?: string;
  outTradeNo: string; // 商户订单号
  thirdPartyOrderId?: string; // 第三方订单号
  totalAmt: number; // 订单金额（单位：分）
  payStatus: number; // 0=未支付，1=已支付，2=已退款
  createdAt: string; // 创建时间
  payTime?: string; // 支付时间
  [key: string]: any;
}

/**
 * 获取支付订单列表的请求参数
 */
export interface GetPaymentOrderListParams {
  orderType?: number; // 订单类型，1=ICBC，2=微信，3=支付宝
  payStatus?: number; // 支付状态，0=未支付，1=已支付，2=已退款
  userId?: number; // 用户ID精确查询
  outTradeNo?: string; // 商户订单号模糊搜索
  thirdPartyOrderId?: string; // 第三方订单号模糊搜索
  merchantId?: string; // 商户ID模糊搜索
  appId?: string; // 应用ID模糊搜索
  filterEnterpriseId?: number; // 按企业筛选（总平台管理员可用）
  page?: number; // 页码，从1开始
  pageSize?: number; // 每页条数
  enablePagination?: boolean; // 是否启用分页，默认true
}

/**
 * 企业选项（用于下拉筛选）
 */
export interface EnterpriseOption {
  id: number;
  name: string;
}

/**
 * 获取企业选项列表
 */
export const getEnterpriseOptions = (): Promise<ApiResponse<EnterpriseOption[]>> => {
  return request.get<EnterpriseOption[]>('/v1/admin/payment-order/enterprise-options');
};

/**
 * 获取支付订单列表
 */
export const getPaymentOrderList = (
  params?: GetPaymentOrderListParams
): Promise<ApiResponse<PageResponse<PaymentOrder> | PaymentOrder[]>> => {
  return request.get<PageResponse<PaymentOrder> | PaymentOrder[]>(
    '/v1/admin/payment-order/list',
    params
  );
};

/**
 * 导出支付订单Excel
 * 使用fetch+blob方式下载，自动携带token
 */
export const exportPaymentOrders = async (params?: {
  orderType?: number;
  payStatus?: number;
  userId?: number;
  outTradeNo?: string;
  filterEnterpriseId?: number;
}): Promise<void> => {
  const query = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        query.append(key, String(value));
      }
    });
  }

  const baseURL = import.meta.env.VITE_API_BASE_URL ||
    (import.meta.env.DEV ? '/api' : 'https://api.wcu.corporate-advisory.cn/api');
  const url = `${baseURL}/v1/admin/payment-order/export${query.toString() ? '?' + query.toString() : ''}`;

  const token = localStorage.getItem('admin_token');
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
  }

  const res = await fetch(url, { headers, credentials: 'include' });
  if (!res.ok) throw new Error('导出失败');

  const blob = await res.blob();
  const disposition = res.headers.get('Content-Disposition') || '';
  const filenameMatch = disposition.match(/filename\*?=(?:UTF-8'')?(.+)/i);
  const filename = filenameMatch ? decodeURIComponent(filenameMatch[1]) : '支付订单.xlsx';

  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(a.href);
};

/**
 * 退款订单信息
 */
export interface OrderRefund {
  id: number;
  enterpriseId: number;
  paymentOrderId: number;
  paymentTransactionId: number;
  userId: number;
  refundPrice: number; // 退款金额（单位：元）
  refundNo: string; // 退款单号
  status: number; // 申请状态：0=取消，1=申请中，2=通过，3=拒绝
  refundStatus: number; // 退款状态：0=未退款，1=成功，2=失败
  remark?: string; // 申请备注
  reviewComments?: string; // 审核意见
  reviewUserId?: number; // 审核人ID
  reviewTime?: string; // 审核时间
  refundTime?: string; // 退款时间
  createdAt: string; // 创建时间
  updatedAt?: string; // 更新时间
  [key: string]: any;
}

/**
 * 获取退款申请列表的请求参数
 */
export interface GetOrderRefundListParams {
  status?: number; // 申请状态，0=取消，1=申请中，2=通过，3=拒绝
  refundStatus?: number; // 退款状态，0=未退款，1=成功，2=失败
  userId?: number; // 用户ID精确查询
  refundNo?: string; // 退款单号模糊搜索
  remark?: string; // 申请备注模糊搜索
  enterpriseId?: number; // 企业ID筛选（总平台可用）
  page?: number; // 页码，从1开始
  pageSize?: number; // 每页条数
  enablePagination?: boolean; // 是否启用分页，默认true
}

/**
 * 获取退款申请列表
 */
export const getOrderRefundList = (
  params?: GetOrderRefundListParams
): Promise<ApiResponse<PageResponse<OrderRefund> | OrderRefund[]>> => {
  return request.get<PageResponse<OrderRefund> | OrderRefund[]>(
    '/v1/admin/order-refund/list',
    params
  );
};

/**
 * 退款审核请求参数
 */
export interface ReviewOrderRefundParams {
  id: number; // 退款订单ID
  status: number; // 审核状态，2=通过，3=拒绝
  reviewComments: string; // 审核意见
}

/**
 * 退款审核
 */
export const reviewOrderRefund = (
  params: ReviewOrderRefundParams,
  adminUserId: number
): Promise<ApiResponse<string>> => {
  return request.post<string>(
    '/v1/admin/order-refund/review',
    params,
    {
      headers: {
        'X-Admin-User-Id': String(adminUserId),
      },
    }
  );
};

/**
 * 收款主体信息
 */
export interface PaymentMain {
  id?: number;
  code: string; // 主体代码
  name: string; // 主体名称
  enterpriseId: number; // 机构ID
  enterpriseName?: string; // 机构名称
  icbcAppId: string; // ICBC应用ID
  icbcMerId: string; // ICBC商户ID
  status: number; // 状态，0=禁用，1=启用
  remark?: string; // 备注
  createdAt?: string; // 创建时间
  updatedAt?: string; // 更新时间
}

/**
 * 获取收款主体列表的请求参数
 */
export interface GetPaymentMainListParams {
  enterpriseId?: number; // 机构ID搜索（总平台可传，普通机构无效）
  code?: string; // 代码模糊搜索
  name?: string; // 名称关键词模糊搜索
  icbcAppId?: string; // ICBC应用ID模糊搜索
  icbcMerId?: string; // ICBC商户ID模糊搜索
  status?: number; // 状态搜索，0=禁用，1=启用
  remark?: string; // 备注模糊搜索
  page?: number; // 页码，从1开始
  pageSize?: number; // 每页数量
  enablePagination?: boolean; // 是否启用分页，默认true
}

/**
 * 获取收款主体列表
 */
export const getPaymentMainList = (
  params?: GetPaymentMainListParams
): Promise<ApiResponse<PageResponse<PaymentMain> | PaymentMain[]>> => {
  return request.get<PageResponse<PaymentMain> | PaymentMain[]>(
    '/v1/admin/payment-main/list',
    params
  );
};

/**
 * 获取收款主体详情
 */
export const getPaymentMain = (id: number): Promise<ApiResponse<PaymentMain>> => {
  return request.get<PaymentMain>(`/v1/admin/payment-main/${id}`);
};

/**
 * 保存收款主体（创建或更新）
 */
export interface SavePaymentMainParams {
  id?: number; // 可选：收款主体ID（更新时必填）
  code: string; // 必填：主体代码
  name: string; // 必填：主体名称
  icbcAppId: string; // 必填：ICBC应用ID
  icbcMerId: string; // 必填：ICBC商户ID
  status?: number; // 可选：状态（1=启用，0=禁用），默认1
  remark?: string; // 可选：备注说明
}

/**
 * 保存收款主体
 */
export const savePaymentMain = (
  params: SavePaymentMainParams
): Promise<ApiResponse<PaymentMain>> => {
  return request.post<PaymentMain>('/v1/admin/payment-main/save', params);
};

/**
 * 服务业务收费配置信息
 */
export interface ServiceFeeConfig {
  id?: number;
  code: string; // 项目代码
  title: string; // 标题
  price: number; // 价格（单位：元）
  currencyId?: number; // 币种ID
  currency?: string; // 币种代码（可能从关联查询返回）
  paymentMainId?: number; // 收款主体ID
  status: number; // 状态，0=关闭，1=开放
  remark?: string; // 备注说明
  createdAt?: string; // 创建时间
  updatedAt?: string; // 更新时间
  [key: string]: any;
}

/**
 * 获取服务业务收费配置列表的请求参数
 */
export interface GetServiceFeeConfigListParams {
  projectCode?: string; // 项目代码模糊搜索
  title?: string; // 标题模糊搜索
  status?: number; // 状态，0=关闭，1=开放
  page?: number; // 页码，从1开始
  pageSize?: number; // 每页数量
  enablePagination?: boolean; // 是否启用分页，默认true
}

/**
 * 获取服务业务收费配置列表
 */
export const getServiceFeeConfigList = (
  params?: GetServiceFeeConfigListParams
): Promise<ApiResponse<PageResponse<ServiceFeeConfig> | ServiceFeeConfig[]>> => {
  return request.get<PageResponse<ServiceFeeConfig> | ServiceFeeConfig[]>(
    '/v1/admin/service-fee-config/list',
    params
  );
};

/**
 * 获取服务业务收费配置详情
 */
export const getServiceFeeConfig = (id: number): Promise<ApiResponse<ServiceFeeConfig>> => {
  return request.get<ServiceFeeConfig>(`/v1/admin/service-fee-config/${id}`);
};

/**
 * 保存服务业务收费配置（创建或更新）的请求参数
 */
export interface SaveServiceFeeConfigParams {
  id?: number; // 可选：配置ID（更新时必填）
  code?: string; // 可选：项目代码（新增时不传则自动生成）
  title?: string; // 必填：标题
  price: number; // 必填：价格（单位：元）
  currencyId?: number; // 可选：币种ID，默认0
  setCurrencyId?: number; // 可选：设置币种ID（支付币种），默认0
  paymentMainId: number; // 必填：收款主体ID
  mergeProjectId?: string; // 可选：捆绑项目ID（多个用逗号分隔）
  status?: number; // 可选：状态（0=关闭，1=开放），默认1
  isExempt?: number; // 可选：是否豁免（1=豁免，2=不豁免），默认2
  isShow?: number; // 可选：是否显示（1=显示，2=不显示），默认1
  sort?: number; // 可选：排序，默认0
  remark?: string; // 可选：备注说明
}

/**
 * 保存服务业务收费配置
 */
export const saveServiceFeeConfig = (
  params: SaveServiceFeeConfigParams
): Promise<ApiResponse<ServiceFeeConfig>> => {
  return request.post<ServiceFeeConfig>('/v1/admin/service-fee-config/save', params);
};

/**
 * 删除服务业务收费配置
 */
export const deleteServiceFeeConfig = (id: number): Promise<ApiResponse<string>> => {
  return request.delete<string>(`/v1/admin/service-fee-config/${id}`);
};

