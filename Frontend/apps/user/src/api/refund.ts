import request from '../services/request';

/** 退款订单 */
export interface OrderRefund {
  id: number;
  enterpriseId: number;
  paymentOrderId: number;
  paymentTransactionId: number;
  userId: number;
  refundPrice: number;
  refundNo: string;
  /** 申请状态：0=取消，1=申请中，2=通过，3=拒绝 */
  status: number;
  /** 退款状态：0=未退款，1=成功，2=失败 */
  refundStatus: number;
  remark: string;
  reviewComments?: string;
  reviewUserId?: number;
  reviewTime?: string;
  refundTime?: string;
  createdAt: string;
  updatedAt: string;
}

/** 退款列表分页响应 */
export interface RefundPageResponse {
  total: number;
  page: number;
  pageSize: number;
  list: OrderRefund[];
}

/**
 * 发起退款申请
 * POST /v1/registration-record/refund/apply
 */
export async function applyRefund(data: {
  paymentOrderId: number;
  remark: string;
}): Promise<string> {
  const response = await request.post<string>(
    '/v1/registration-record/refund/apply',
    data
  );
  return response.data;
}

/**
 * 我的退款列表
 * GET /v1/registration-record/refund/list
 */
export async function getMyRefundList(params: {
  page?: number;
  pageSize?: number;
}): Promise<RefundPageResponse> {
  const response = await request.get<RefundPageResponse>(
    '/v1/registration-record/refund/list',
    { params }
  );
  return response.data;
}

/**
 * 取消退款申请
 * POST /v1/registration-record/refund/cancel
 */
export async function cancelRefund(id: number): Promise<string> {
  const response = await request.post<string>(
    '/v1/registration-record/refund/cancel',
    { id }
  );
  return response.data;
}
