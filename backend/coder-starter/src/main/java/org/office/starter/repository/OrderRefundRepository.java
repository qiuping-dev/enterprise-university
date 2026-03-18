package org.office.starter.repository;

import org.office.starter.entity.OrderRefund;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 退款订单 Repository
 */
@Repository
public interface OrderRefundRepository extends JpaRepository<OrderRefund, Long>, JpaSpecificationExecutor<OrderRefund> {
    
    /**
     * 根据退款单号查询退款订单
     */
    Optional<OrderRefund> findByRefundNo(String refundNo);
    
    /**
     * 根据机构ID和退款单号查询退款订单
     */
    Optional<OrderRefund> findByEnterpriseIdAndRefundNo(Long enterpriseId, String refundNo);
    
    /**
     * 根据机构ID和用户ID查询退款订单列表（按创建时间倒序）
     */
    List<OrderRefund> findByEnterpriseIdAndUserIdOrderByCreatedAtDesc(Long enterpriseId, Long userId);
    
    /**
     * 根据机构ID和申请状态查询退款订单列表
     */
    List<OrderRefund> findByEnterpriseIdAndStatusOrderByCreatedAtDesc(Long enterpriseId, Integer status);
    
    /**
     * 根据机构ID和退款状态查询退款订单列表
     */
    List<OrderRefund> findByEnterpriseIdAndRefundStatusOrderByCreatedAtDesc(Long enterpriseId, Integer refundStatus);
    
    /**
     * 根据机构ID和支付订单ID查询退款订单
     */
    Optional<OrderRefund> findByEnterpriseIdAndPaymentOrderId(Long enterpriseId, Long paymentOrderId);

    /**
     * 根据机构ID、支付订单ID和申请状态列表查询退款订单（用于防重复申请检查）
     */
    List<OrderRefund> findByEnterpriseIdAndPaymentOrderIdAndStatusIn(Long enterpriseId, Long paymentOrderId, List<Integer> statuses);
}

