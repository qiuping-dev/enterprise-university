package org.office.starter.service.payment.gateway;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * 支付网关工厂类
 * 根据支付类型获取对应的支付网关服务
 * 
 * @author system
 * @date 2025-01
 */
@Component
public class PaymentGatewayFactory {
    
    private static final Logger logger = LoggerFactory.getLogger(PaymentGatewayFactory.class);
    
    private final Map<Integer, PaymentGatewayService> paymentGatewayMap;
    
    /**
     * 构造函数，自动注入所有支付网关服务实现
     * 
     * @param paymentGatewayServices 所有支付网关服务实现列表
     */
    @Autowired
    public PaymentGatewayFactory(List<PaymentGatewayService> paymentGatewayServices) {
        // 将所有支付网关服务按支付类型注册到Map中
        this.paymentGatewayMap = paymentGatewayServices.stream()
            .collect(Collectors.toMap(
                PaymentGatewayService::getPaymentType,
                Function.identity()
            ));
        
        logger.info("支付网关工厂初始化完成，已注册支付方式: {}", paymentGatewayMap.keySet());
    }
    
    /**
     * 根据支付类型获取支付网关服务
     * 
     * @param paymentType 支付类型：1=ICBC，2=微信，3=支付宝
     * @return 支付网关服务
     * @throws IllegalArgumentException 如果支付类型不支持
     */
    public PaymentGatewayService getPaymentGateway(Integer paymentType) {
        if (paymentType == null) {
            paymentType = 1; // 默认ICBC
        }
        
        PaymentGatewayService gateway = paymentGatewayMap.get(paymentType);
        if (gateway == null) {
            throw new IllegalArgumentException("不支持的支付方式: " + paymentType + 
                "，已支持的支付方式: " + paymentGatewayMap.keySet());
        }
        
        return gateway;
    }
    
    /**
     * 检查支付类型是否支持
     * 
     * @param paymentType 支付类型
     * @return 是否支持
     */
    public boolean isSupported(Integer paymentType) {
        return paymentGatewayMap.containsKey(paymentType);
    }
    
    /**
     * 获取所有支持的支付类型
     * 
     * @return 支持的支付类型集合
     */
    public java.util.Set<Integer> getSupportedPaymentTypes() {
        return paymentGatewayMap.keySet();
    }
}

