package org.office.starter.repository;

import org.office.starter.entity.CurrencyRates;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 币种汇率 Repository
 */
@Repository
public interface CurrencyRatesRepository extends JpaRepository<CurrencyRates, Long>, JpaSpecificationExecutor<CurrencyRates> {
    
    /**
     * 根据币种代码查询汇率
     */
    Optional<CurrencyRates> findByCurrencyCode(String currencyCode);
    
    /**
     * 根据币种代码和状态查询汇率
     */
    Optional<CurrencyRates> findByCurrencyCodeAndStatus(String currencyCode, Integer status);
    
    /**
     * 根据状态查询所有汇率列表
     */
    List<CurrencyRates> findByStatusOrderByIdAsc(Integer status);
    
    /**
     * 根据ID查询汇率
     */
    Optional<CurrencyRates> findById(Long id);
}

