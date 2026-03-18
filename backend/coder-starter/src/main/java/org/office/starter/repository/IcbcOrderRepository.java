package org.office.starter.repository;

import org.office.starter.entity.IcbcOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * ICBC 订单 Repository
 * 
 * @author system
 * @date 2025-01
 */
@Repository
public interface IcbcOrderRepository extends JpaRepository<IcbcOrder, Long> {
    
    /**
     * 根据商户订单号查询订单
     * 
     * @param outTradeNo 商户订单号
     * @return 订单Optional
     */
    Optional<IcbcOrder> findByOutTradeNo(String outTradeNo);
}

