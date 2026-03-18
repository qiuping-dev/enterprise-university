package org.office.starter.repository;

import org.office.starter.entity.UserBusinessProcess;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 业务流程 Repository
 */
@Repository
public interface UserBusinessProcessRepository extends JpaRepository<UserBusinessProcess, Long> {
    
    /**
     * 根据流程单号查询业务流程
     */
    Optional<UserBusinessProcess> findByProcessOrderNo(String processOrderNo);
    
    /**
     * 根据机构ID和用户ID查询业务流程列表
     */
    List<UserBusinessProcess> findByEnterpriseIdAndUserIdOrderByCreatedAtDesc(Long enterpriseId, Long userId);
    
    /**
     * 根据机构ID、用户ID和项目代码查询业务流程列表
     */
    List<UserBusinessProcess> findByEnterpriseIdAndUserIdAndServiceCodeOrderByCreatedAtDesc(
        Long enterpriseId, Long userId, String serviceCode);
    
    /**
     * 根据机构ID、用户ID和项目代码和状态查询业务流程
     */
    Optional<UserBusinessProcess> findByEnterpriseIdAndUserIdAndServiceCodeAndStatus(
        Long enterpriseId, Long userId, String serviceCode, Integer status);
    
    /**
     * 根据机构ID和支付订单ID查询业务流程
     */
    Optional<UserBusinessProcess> findByEnterpriseIdAndPayId(Long enterpriseId, Long payId);
    
    /**
     * 根据机构ID和用户ID查询业务流程列表（按创建时间倒序）
     */
    List<UserBusinessProcess> findByEnterpriseIdAndUserId(Long enterpriseId, Long userId);

    /**
     * 根据机构ID、用户ID和项目代码查询已完成的业务流程列表（状态为1，按创建时间倒序）
     */
    List<UserBusinessProcess> findByEnterpriseIdAndUserIdAndServiceCodeAndStatusOrderByCreatedAtDesc(
        Long enterpriseId, Long userId, String serviceCode, Integer status);
}

