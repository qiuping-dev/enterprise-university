package org.office.starter.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 退款日志实体类
 * 对应表：wcu_order_refund_log
 */
@Entity
@Table(name = "wcu_order_refund_log")
public class OrderRefundLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 机构ID：0=总平台，>0=机构
     */
    @Column(name = "enterprise_id", nullable = false)
    private Long enterpriseId = 0L;

    /**
     * 退款订单ID
     */
    @Column(name = "order_refund_id", nullable = false)
    private Long orderRefundId = 0L;

    /**
     * 日志内容
     */
    @Column(name = "content", length = 500)
    private String content;

    /**
     * 操作人ID
     */
    @Column(name = "operator_id")
    private Long operatorId;

    /**
     * 创建时间
     */
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getEnterpriseId() {
        return enterpriseId;
    }

    public void setEnterpriseId(Long enterpriseId) {
        this.enterpriseId = enterpriseId;
    }

    public Long getOrderRefundId() {
        return orderRefundId;
    }

    public void setOrderRefundId(Long orderRefundId) {
        this.orderRefundId = orderRefundId;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public Long getOperatorId() {
        return operatorId;
    }

    public void setOperatorId(Long operatorId) {
        this.operatorId = operatorId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}

