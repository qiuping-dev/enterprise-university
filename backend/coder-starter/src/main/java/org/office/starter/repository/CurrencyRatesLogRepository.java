package org.office.starter.repository;

import org.office.starter.entity.CurrencyRatesLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 货币汇率变更日志 Repository
 */
@Repository
public interface CurrencyRatesLogRepository extends JpaRepository<CurrencyRatesLog, Long> {
    
    /**
     * 根据货币汇率ID查询日志列表（按创建时间倒序）
     */
    List<CurrencyRatesLog> findByCurrencyRateIdOrderByCreatedAtDesc(Long currencyRateId);
    
    /**
     * 根据操作类型查询日志列表（按创建时间倒序）
     */
    List<CurrencyRatesLog> findByOperationTypeOrderByCreatedAtDesc(String operationType);
    
    /**
     * 根据操作人ID查询日志列表（按创建时间倒序）
     */
    List<CurrencyRatesLog> findByOperatorIdOrderByCreatedAtDesc(Long operatorId);
}

