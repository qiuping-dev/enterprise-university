package org.office.starter.repository;

import org.office.starter.entity.PaymentOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * 支付订单 Repository
 */
@Repository
public interface PaymentOrderRepository extends JpaRepository<PaymentOrder, Long>, JpaSpecificationExecutor<PaymentOrder> {
    
    /**
     * 根据商户订单号查询订单
     */
    Optional<PaymentOrder> findByOutTradeNo(String outTradeNo);
    
    /**
     * 根据机构ID和商户订单号查询订单
     */
    Optional<PaymentOrder> findByEnterpriseIdAndOutTradeNo(Long enterpriseId, String outTradeNo);
    
    /**
     * 根据机构ID和商户订单号和支付状态查询订单
     */
    Optional<PaymentOrder> findByEnterpriseIdAndOutTradeNoAndPayStatus(
        Long enterpriseId, String outTradeNo, Integer payStatus);
    
    /**
     * 根据用户ID查询订单列表（按创建时间倒序）
     */
    List<PaymentOrder> findByUserIdOrderByCreatedAtDesc(Long userId);

    /**
     * 根据机构ID和用户ID查询订单列表（按创建时间倒序）
     */
    List<PaymentOrder> findByEnterpriseIdAndUserIdOrderByCreatedAtDesc(Long enterpriseId, Long userId);
    
    /**
     * 根据机构ID和用户ID和支付状态查询订单列表
     */
    List<PaymentOrder> findByEnterpriseIdAndUserIdAndPayStatusOrderByCreatedAtDesc(
        Long enterpriseId, Long userId, Integer payStatus);
    
    /**
     * 根据机构ID和业务流程ID查询订单
     */
    Optional<PaymentOrder> findByEnterpriseIdAndProcessId(Long enterpriseId, Long processId);
    
    /**
     * 根据机构ID和用户ID和业务流程ID查询未支付订单
     */
    Optional<PaymentOrder> findByEnterpriseIdAndUserIdAndProcessIdAndPayStatus(
        Long enterpriseId, Long userId, Long processId, Integer payStatus);
    
    /**
     * 根据机构ID和第三方订单号查询订单
     */
    Optional<PaymentOrder> findByEnterpriseIdAndThirdPartyOrderId(Long enterpriseId, String thirdPartyOrderId);
    
    /**
     * 根据机构ID和订单类型查询订单列表
     */
    List<PaymentOrder> findByEnterpriseIdAndOrderTypeOrderByCreatedAtDesc(Long enterpriseId, Integer orderType);
    
    /**
     * 根据机构ID查询所有订单（管理后台使用）
     */
    List<PaymentOrder> findByEnterpriseIdOrderByCreatedAtDesc(Long enterpriseId);

    // ========== 统计查询方法 ==========

    /**
     * 按支付状态分组统计（订单数 + 金额）- 指定机构
     */
    @Query("SELECT o.payStatus, COUNT(o), COALESCE(SUM(o.totalAmt), 0) " +
           "FROM PaymentOrder o " +
           "WHERE o.enterpriseId = :eid " +
           "GROUP BY o.payStatus")
    List<Object[]> statsByStatus(@Param("eid") Long enterpriseId);

    /**
     * 按支付状态分组统计（订单数 + 金额）- 全部机构（总平台）
     */
    @Query("SELECT o.payStatus, COUNT(o), COALESCE(SUM(o.totalAmt), 0) " +
           "FROM PaymentOrder o " +
           "GROUP BY o.payStatus")
    List<Object[]> statsByStatusAll();

    /**
     * 按支付渠道（订单类型）分组统计 - 指定机构
     */
    @Query("SELECT o.orderType, COUNT(o), COALESCE(SUM(o.totalAmt), 0) " +
           "FROM PaymentOrder o " +
           "WHERE o.enterpriseId = :eid AND o.payStatus = 1 " +
           "GROUP BY o.orderType")
    List<Object[]> statsByChannel(@Param("eid") Long enterpriseId);

    /**
     * 按支付渠道（订单类型）分组统计 - 全部机构（总平台）
     */
    @Query("SELECT o.orderType, COUNT(o), COALESCE(SUM(o.totalAmt), 0) " +
           "FROM PaymentOrder o " +
           "WHERE o.payStatus = 1 " +
           "GROUP BY o.orderType")
    List<Object[]> statsByChannelAll();

    /**
     * 按项目分组统计（关联 ServiceFeeConfig 取 title）- 指定机构
     */
    @Query(value = "SELECT po.project_id, sfc.title, COUNT(*), SUM(po.total_amt) " +
           "FROM wcu_payment_order po " +
           "LEFT JOIN wcu_service_fee_config sfc ON po.project_id = sfc.id " +
           "WHERE po.enterprise_id = :eid AND po.pay_status = 1 " +
           "GROUP BY po.project_id, sfc.title " +
           "ORDER BY SUM(po.total_amt) DESC", nativeQuery = true)
    List<Object[]> statsByProject(@Param("eid") Long enterpriseId);

    /**
     * 按项目分组统计 - 全部机构（总平台）
     */
    @Query(value = "SELECT po.project_id, sfc.title, COUNT(*), SUM(po.total_amt) " +
           "FROM wcu_payment_order po " +
           "LEFT JOIN wcu_service_fee_config sfc ON po.project_id = sfc.id " +
           "WHERE po.pay_status = 1 " +
           "GROUP BY po.project_id, sfc.title " +
           "ORDER BY SUM(po.total_amt) DESC", nativeQuery = true)
    List<Object[]> statsByProjectAll();

    /**
     * 时间范围内已支付总金额 - 指定机构
     */
    @Query("SELECT COALESCE(SUM(o.totalAmt), 0) " +
           "FROM PaymentOrder o " +
           "WHERE o.enterpriseId = :eid AND o.payStatus = 1 " +
           "AND o.payTime >= :start AND o.payTime <= :end")
    Long sumPaidAmount(@Param("eid") Long enterpriseId,
                       @Param("start") LocalDateTime start,
                       @Param("end") LocalDateTime end);

    /**
     * 时间范围内已支付总金额 - 全部机构（总平台）
     */
    @Query("SELECT COALESCE(SUM(o.totalAmt), 0) " +
           "FROM PaymentOrder o " +
           "WHERE o.payStatus = 1 " +
           "AND o.payTime >= :start AND o.payTime <= :end")
    Long sumPaidAmountAll(@Param("start") LocalDateTime start,
                          @Param("end") LocalDateTime end);

    /**
     * 按日统计趋势 - 指定机构
     */
    @Query(value = "SELECT DATE(pay_time) AS d, COUNT(*) AS cnt, SUM(total_amt) AS amt " +
           "FROM wcu_payment_order " +
           "WHERE enterprise_id = :eid AND pay_status = 1 " +
           "AND pay_time >= :start AND pay_time <= :end " +
           "GROUP BY DATE(pay_time) ORDER BY d", nativeQuery = true)
    List<Object[]> trendByDay(@Param("eid") Long enterpriseId,
                              @Param("start") LocalDateTime start,
                              @Param("end") LocalDateTime end);

    /**
     * 按日统计趋势 - 全部机构（总平台）
     */
    @Query(value = "SELECT DATE(pay_time) AS d, COUNT(*) AS cnt, SUM(total_amt) AS amt " +
           "FROM wcu_payment_order " +
           "WHERE pay_status = 1 " +
           "AND pay_time >= :start AND pay_time <= :end " +
           "GROUP BY DATE(pay_time) ORDER BY d", nativeQuery = true)
    List<Object[]> trendByDayAll(@Param("start") LocalDateTime start,
                                 @Param("end") LocalDateTime end);

    /**
     * 按周统计趋势 - 指定机构
     */
    @Query(value = "SELECT YEARWEEK(pay_time, 1) AS w, MIN(DATE(pay_time)) AS week_start, " +
           "COUNT(*) AS cnt, SUM(total_amt) AS amt " +
           "FROM wcu_payment_order " +
           "WHERE enterprise_id = :eid AND pay_status = 1 " +
           "AND pay_time >= :start AND pay_time <= :end " +
           "GROUP BY YEARWEEK(pay_time, 1) ORDER BY w", nativeQuery = true)
    List<Object[]> trendByWeek(@Param("eid") Long enterpriseId,
                               @Param("start") LocalDateTime start,
                               @Param("end") LocalDateTime end);

    /**
     * 按周统计趋势 - 全部机构（总平台）
     */
    @Query(value = "SELECT YEARWEEK(pay_time, 1) AS w, MIN(DATE(pay_time)) AS week_start, " +
           "COUNT(*) AS cnt, SUM(total_amt) AS amt " +
           "FROM wcu_payment_order " +
           "WHERE pay_status = 1 " +
           "AND pay_time >= :start AND pay_time <= :end " +
           "GROUP BY YEARWEEK(pay_time, 1) ORDER BY w", nativeQuery = true)
    List<Object[]> trendByWeekAll(@Param("start") LocalDateTime start,
                                  @Param("end") LocalDateTime end);

    /**
     * 按月统计趋势 - 指定机构
     */
    @Query(value = "SELECT DATE_FORMAT(pay_time, '%Y-%m') AS m, " +
           "COUNT(*) AS cnt, SUM(total_amt) AS amt " +
           "FROM wcu_payment_order " +
           "WHERE enterprise_id = :eid AND pay_status = 1 " +
           "AND pay_time >= :start AND pay_time <= :end " +
           "GROUP BY DATE_FORMAT(pay_time, '%Y-%m') ORDER BY m", nativeQuery = true)
    List<Object[]> trendByMonth(@Param("eid") Long enterpriseId,
                                @Param("start") LocalDateTime start,
                                @Param("end") LocalDateTime end);

    /**
     * 按月统计趋势 - 全部机构（总平台）
     */
    @Query(value = "SELECT DATE_FORMAT(pay_time, '%Y-%m') AS m, " +
           "COUNT(*) AS cnt, SUM(total_amt) AS amt " +
           "FROM wcu_payment_order " +
           "WHERE pay_status = 1 " +
           "AND pay_time >= :start AND pay_time <= :end " +
           "GROUP BY DATE_FORMAT(pay_time, '%Y-%m') ORDER BY m", nativeQuery = true)
    List<Object[]> trendByMonthAll(@Param("start") LocalDateTime start,
                                   @Param("end") LocalDateTime end);
}

