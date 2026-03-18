package org.office.starter.repository;

import org.office.starter.entity.EnterpriseApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;

/**
 * EnterpriseApplication 数据访问接口。
 */
public interface EnterpriseApplicationRepository extends JpaRepository<EnterpriseApplication, Long>, JpaSpecificationExecutor<EnterpriseApplication> {
    
    /**
     * 根据联系电话查找企业申请
     * @param contactPhone 联系电话
     * @return 企业申请信息
     */
    Optional<EnterpriseApplication> findByContactPhone(String contactPhone);
    
    /**
     * 根据统一社会信用代码查找企业申请
     * @param registrationNumber 统一社会信用代码
     * @return 企业申请信息
     */
    Optional<EnterpriseApplication> findByRegistrationNumber(String registrationNumber);
    
    /**
     * 根据企业ID查找企业申请（优先返回已审核通过的）
     * @param enterpriseId 企业ID
     * @return 企业申请信息
     */
    Optional<EnterpriseApplication> findFirstByEnterpriseIdOrderByStatusDescCreatedAtDesc(Long enterpriseId);

    /**
     * 根据企业ID列表批量查询企业申请（enterprise_id 来自 AiPlus 系统）
     * @param enterpriseIds 企业ID列表
     * @return 企业申请信息列表
     */
    List<EnterpriseApplication> findByEnterpriseIdIn(List<Long> enterpriseIds);
    
    /**
     * 根据userId查找企业申请
     * @param userId 用户ID（AiPlus UUID）
     * @return 企业申请信息列表
     */
    List<EnterpriseApplication> findByUserId(String userId);
    
    /**
     * 根据userId和状态查找企业申请
     * @param userId 用户ID（AiPlus UUID）
     * @param statuses 状态列表
     * @return 企业申请信息列表
     */
    List<EnterpriseApplication> findByUserIdAndStatusIn(String userId, List<Integer> statuses);
}

