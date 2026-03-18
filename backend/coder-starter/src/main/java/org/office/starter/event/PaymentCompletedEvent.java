package org.office.starter.event;

import org.springframework.context.ApplicationEvent;

/**
 * 支付完成事件
 * 当支付订单状态更新为"已支付"时触发此事件
 */
public class PaymentCompletedEvent extends ApplicationEvent {
    
    private final Long orderId;
    private final Long totalAmt;
    
    /**
     * 构造函数
     * 
     * @param source 事件源（通常是发布事件的Service）
     * @param orderId 支付订单ID
     * @param totalAmt 支付金额（单位：分）
     */
    public PaymentCompletedEvent(Object source, Long orderId, Long totalAmt) {
        super(source);
        this.orderId = orderId;
        this.totalAmt = totalAmt;
    }
    
    /**
     * 获取支付订单ID
     * 
     * @return 支付订单ID
     */
    public Long getOrderId() {
        return orderId;
    }
    
    /**
     * 获取支付金额（单位：分）
     * 
     * @return 支付金额
     */
    public Long getTotalAmt() {
        return totalAmt;
    }
}

