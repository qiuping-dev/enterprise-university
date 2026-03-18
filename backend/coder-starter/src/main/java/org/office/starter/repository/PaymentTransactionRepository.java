package org.office.starter.repository;

import org.office.starter.entity.PaymentTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * 支付交易 Repository
 */
@Repository
public interface PaymentTransactionRepository extends JpaRepository<PaymentTransaction, Long>, JpaSpecificationExecutor<PaymentTransaction> {
    
    /**
     * 根据支付单号查询交易
     */
    Optional<PaymentTransaction> findByPaymentNumber(String paymentNumber);
    
    /**
     * 根据机构ID和用户ID查询交易列表（按创建时间倒序）
     */
    List<PaymentTransaction> findByEnterpriseIdAndUserIdOrderByCreatetimeDesc(Long enterpriseId, Long userId);
    
    /**
     * 根据机构ID和用户ID和是否显示查询交易列表
     */
    List<PaymentTransaction> findByEnterpriseIdAndUserIdAndIsShowOrderByCreatetimeDesc(
        Long enterpriseId, Long userId, Integer isShow);
    
    /**
     * 根据机构ID和用户ID和类型查询交易列表
     */
    List<PaymentTransaction> findByEnterpriseIdAndUserIdAndTypeOrderByCreatetimeDesc(
        Long enterpriseId, Long userId, Integer type);
    
    /**
     * 根据机构ID和用户ID和类型和是否显示查询交易列表
     */
    List<PaymentTransaction> findByEnterpriseIdAndUserIdAndTypeAndIsShowOrderByCreatetimeDesc(
        Long enterpriseId, Long userId, Integer type, Integer isShow);
    
    /**
     * 根据机构ID和用户ID和时间范围查询交易列表
     */
    @Query("SELECT pt FROM PaymentTransaction pt WHERE pt.enterpriseId = :enterpriseId " +
           "AND pt.userId = :userId AND pt.isShow = 1 " +
           "AND pt.createtime >= :startTime AND pt.createtime <= :endTime " +
           "ORDER BY pt.createtime DESC")
    List<PaymentTransaction> findByEnterpriseIdAndUserIdAndTimeRange(
        @Param("enterpriseId") Long enterpriseId,
        @Param("userId") Long userId,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime);
    
    /**
     * 根据机构ID和订单ID查询交易列表
     */
    List<PaymentTransaction> findByEnterpriseIdAndOrderId(Long enterpriseId, Long orderId);
    
    /**
     * 根据机构ID和业务流程ID查询交易列表
     */
    List<PaymentTransaction> findByEnterpriseIdAndProcessId(Long enterpriseId, Long processId);
    
    /**
     * 根据机构ID和父业务流程ID查询交易列表（捆绑业务）
     */
    List<PaymentTransaction> findByEnterpriseIdAndProcessPid(Long enterpriseId, Long processPid);
    
    /**
     * 根据机构ID和是否显示查询交易列表（管理后台使用）
     */
    List<PaymentTransaction> findByEnterpriseIdAndIsShowOrderByCreatetimeDesc(Long enterpriseId, Integer isShow);
    
    /**
     * 根据机构ID和类型和是否显示查询交易列表（管理后台使用）
     */
    @Query("SELECT pt FROM PaymentTransaction pt WHERE pt.enterpriseId = :enterpriseId " +
           "AND pt.type = :type AND pt.isShow = 1 " +
           "ORDER BY pt.createtime DESC")
    List<PaymentTransaction> findByEnterpriseIdAndTypeAndIsShowOrderByCreatetimeDesc(
        @Param("enterpriseId") Long enterpriseId,
        @Param("type") Integer type);
}

