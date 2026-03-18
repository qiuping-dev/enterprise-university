import request from '../services/request';

/**
 * 创建支付请求参数
 */
export interface CreatePaymentRequest {
  /** 支付金额（元），必须大于0 */
  amount: number;
  /** 订单类型：1=ICBC，2=微信，3=支付宝，默认1 */
  orderType?: number;
  /** 收款主体ID（必填） */
  paymentMainId: number;
  /** 订单备注 */
  remark?: string;
  /** 附加信息（JSON格式） */
  attach?: string;
  /** 业务流程ID（可选） */
  processId?: number;
  /** 回调通知地址（可选） */
  notifyUrl?: string;
}

/**
 * 创建支付响应
 */
export interface CreatePaymentResponse {
  /** 订单ID */
  orderId: number;
  /** 商户订单号 */
  outTradeNo: string;
  /** 支付二维码 */
  qrcode: string;
  /** 消息ID */
  msgId?: string;
}

/**
 * 支付订单信息
 */
export interface PaymentOrder {
  id: number;
  orderType: number; // 1=ICBC，2=微信，3=支付宝
  outTradeNo: string; // 商户订单号
  totalAmt: number; // 订单金额（单位：分）
  payStatus: number; // 0=未支付，1=已支付，2=已退款
  createdAt: string;
  payTime?: string;
}

/**
 * 创建支付订单
 * POST /v1/payment/create
 */
export async function createPayment(
  data: CreatePaymentRequest
): Promise<CreatePaymentResponse> {
  const response = await request.post<CreatePaymentResponse>(
    '/v1/payment/create',
    data
  );
  return response.data;
}

/**
 * 根据商户订单号查询支付订单状态
 * 注意：这个接口可能需要后端提供，目前先使用通用的查询方式
 * 如果后端没有提供，可以通过其他方式查询
 */
export async function getPaymentOrderByOutTradeNo(
  _outTradeNo: string
): Promise<PaymentOrder | null> {
  try {
    // 注意：这里假设后端有查询接口，如果没有，需要后端添加
    // 或者可以通过其他方式查询，比如通过业务流程ID
    // 暂时返回null，实际应该调用后端接口
    // TODO: 实现后端查询支付订单的接口
    return null;
  } catch (error) {
    return null;
  }
}

