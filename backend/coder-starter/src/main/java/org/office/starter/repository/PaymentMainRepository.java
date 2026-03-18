package org.office.starter.repository;

import org.office.starter.entity.PaymentMain;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 收款主体 Repository
 */
@Repository
public interface PaymentMainRepository extends JpaRepository<PaymentMain, Long>, JpaSpecificationExecutor<PaymentMain> {
    
    /**
     * 根据机构ID和状态查询收款主体列表
     */
    List<PaymentMain> findByEnterpriseIdAndStatus(Long enterpriseId, Integer status);
    
    /**
     * 根据机构ID和状态查询收款主体列表（过滤软删除）
     */
    @Query("SELECT p FROM PaymentMain p WHERE p.enterpriseId = :enterpriseId AND p.status = :status AND p.deletedAt IS NULL")
    List<PaymentMain> findByEnterpriseIdAndStatusAndDeletedAtIsNull(@Param("enterpriseId") Long enterpriseId, @Param("status") Integer status);
    
    /**
     * 根据机构ID和代码查询收款主体
     */
    Optional<PaymentMain> findByEnterpriseIdAndCode(Long enterpriseId, String code);
    
    /**
     * 根据机构ID和ICBC应用ID查询收款主体
     */
    Optional<PaymentMain> findByEnterpriseIdAndIcbcAppId(Long enterpriseId, String icbcAppId);
    
    /**
     * 根据机构ID查询所有收款主体
     */
    List<PaymentMain> findByEnterpriseId(Long enterpriseId);
    
    /**
     * 根据ID查询收款主体（过滤软删除）
     */
    @Query("SELECT p FROM PaymentMain p WHERE p.id = :id AND p.deletedAt IS NULL")
    Optional<PaymentMain> findByIdAndDeletedAtIsNull(@Param("id") Long id);
}

