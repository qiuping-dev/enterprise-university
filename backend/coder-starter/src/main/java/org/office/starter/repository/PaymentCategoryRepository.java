package org.office.starter.repository;

import org.office.starter.entity.PaymentCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 支付分类 Repository
 */
@Repository
public interface PaymentCategoryRepository extends JpaRepository<PaymentCategory, Long> {
    
    /**
     * 根据机构ID和状态查询分类列表（按排序字段排序）
     */
    List<PaymentCategory> findByEnterpriseIdAndStatusOrderBySortAsc(Long enterpriseId, Integer status);
    
    /**
     * 根据机构ID和代码查询分类
     */
    Optional<PaymentCategory> findByEnterpriseIdAndCode(Long enterpriseId, String code);
    
    /**
     * 根据机构ID查询所有分类（按排序字段排序）
     */
    List<PaymentCategory> findByEnterpriseIdOrderBySortAsc(Long enterpriseId);
    
    /**
     * 根据ID和机构ID查询分类
     */
    Optional<PaymentCategory> findByIdAndEnterpriseId(Long id, Long enterpriseId);
}

