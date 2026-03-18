package org.office.starter.service.payment.gateway;

import jakarta.servlet.http.HttpServletRequest;
import org.office.starter.entity.PaymentMain;
import java.util.Map;

/**
 * 支付网关服务接口
 * 统一第三方支付接口，实现不同支付方式的解耦
 * 
 * @author system
 * @date 2025-01
 */
public interface PaymentGatewayService {
    
    /**
     * 获取支付方式类型
     * 1=ICBC工行，2=微信，3=支付宝
     * 
     * @return 支付方式类型
     */
    Integer getPaymentType();
    
    /**
     * 生成支付二维码（使用默认配置）
     * 
     * @param outTradeNo 商户订单号
     * @param totalAmt 订单金额（分）
     * @param notifyUrl 回调通知地址
     * @param request HTTP请求对象
     * @return 响应结果Map，包含qrcode、msg_id等字段
     */
    default Map<String, Object> generatePayQRcode(String outTradeNo, Long totalAmt, 
                                          String notifyUrl, HttpServletRequest request) {
        return generatePayQRcode(null, outTradeNo, totalAmt, notifyUrl, request);
    }
    
    /**
     * 生成支付二维码（支持动态配置）
     * 
     * @param paymentMain 收款主体信息（可选，如果为null则使用默认配置）
     * @param outTradeNo 商户订单号
     * @param totalAmt 订单金额（分）
     * @param notifyUrl 回调通知地址
     * @param request HTTP请求对象
     * @return 响应结果Map，包含qrcode、msg_id等字段
     */
    Map<String, Object> generatePayQRcode(PaymentMain paymentMain, String outTradeNo, Long totalAmt, 
                                          String notifyUrl, HttpServletRequest request);
    
    /**
     * 生成商户订单号
     * 
     * @param userId 用户ID
     * @param prefix 订单号前缀（可选）
     * @return 商户订单号
     */
    String generateOutTradeNo(Long userId, String prefix);
    
    /**
     * 验证支付回调签名
     * 
     * @param callbackData 回调数据
     * @return 验证是否通过
     */
    boolean verifyCallbackSignature(Map<String, Object> callbackData);
    
    /**
     * 解析支付回调数据
     * 
     * @param callbackData 原始回调数据
     * @return 解析后的回调数据Map
     */
    Map<String, Object> parseCallbackData(Map<String, Object> callbackData);
}

