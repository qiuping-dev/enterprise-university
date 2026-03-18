package org.office.starter.repository;

import org.office.starter.entity.OrderRefundLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 退款日志 Repository
 */
@Repository
public interface OrderRefundLogRepository extends JpaRepository<OrderRefundLog, Long> {
    
    /**
     * 根据机构ID和退款订单ID查询日志列表（按创建时间倒序）
     */
    List<OrderRefundLog> findByEnterpriseIdAndOrderRefundIdOrderByCreatedAtDesc(
        Long enterpriseId, Long orderRefundId);
    
    /**
     * 根据退款订单ID查询日志列表
     */
    List<OrderRefundLog> findByOrderRefundIdOrderByCreatedAtDesc(Long orderRefundId);
}

