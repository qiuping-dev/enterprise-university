package org.office.starter.service;

import org.office.starter.entity.PaymentOrder;
import org.office.starter.entity.UserBusinessProcess;
import org.office.starter.entity.ServiceFeeConfig;

import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import java.util.Optional;

/**
 * 支付订单服务接口
 */
public interface PaymentOrderService {
    
    /**
     * 生成支付二维码
     * 
     * @param enterpriseId 机构ID
     * @param userId 用户ID
     * @param projectCode 项目代码
     * @param orderType 订单类型，1=ICBC工行，2=微信，3=支付宝，默认1
     * @param request HTTP请求对象
     * @return 支付二维码信息Map，包含qrcode、out_trade_no等
     */
    Map<String, Object> generatePayQRCode(Long enterpriseId, Long userId, String projectCode, 
                                          Integer orderType, HttpServletRequest request);
    
    /**
     * 处理支付回调
     * 
     * @param enterpriseId 机构ID
     * @param callbackData 回调数据（已解析的Map）
     * @return 是否处理成功
     */
    boolean handlePaymentCallback(Long enterpriseId, Map<String, Object> callbackData);
    
    /**
     * 根据商户订单号查询订单
     * 
     * @param enterpriseId 机构ID
     * @param outTradeNo 商户订单号
     * @return 支付订单
     */
    Optional<PaymentOrder> getPaymentOrderByOutTradeNo(Long enterpriseId, String outTradeNo);
    
    /**
     * 根据商户订单号查询订单（商户订单号全局唯一）
     * 
     * @param outTradeNo 商户订单号
     * @return 支付订单
     */
    Optional<PaymentOrder> getPaymentOrderByOutTradeNo(String outTradeNo);
    
    /**
     * 根据业务流程ID查询订单
     * 
     * @param enterpriseId 机构ID
     * @param processId 业务流程ID
     * @return 支付订单
     */
    Optional<PaymentOrder> getPaymentOrderByProcessId(Long enterpriseId, Long processId);
}

