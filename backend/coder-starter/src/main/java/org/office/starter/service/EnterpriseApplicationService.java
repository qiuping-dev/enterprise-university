package org.office.starter.service;

import org.office.starter.common.EnterpriseApplicationPageResponse;
import org.office.starter.entity.EnterpriseApplication;

import java.util.List;
import java.util.Map;

/**
 * 企业入驻申请业务接口。
 */
public interface EnterpriseApplicationService {

    /**
     * 提交申请。
     */
    EnterpriseApplication createApplication(EnterpriseApplication application);

    /**
     * 根据ID查询申请。
     */
    EnterpriseApplication getApplicationById(Long id);

    /**
     * 查询所有申请。
     */
    List<EnterpriseApplication> getAllApplications();

    /**
     * 分页查询所有申请。
     *
     * @param page 页码，从1开始
     * @param pageSize 每页大小
     * @param status 状态筛选（可选）：0-待审核, 1-通过, 2-驳回
     * @param companyName 企业名称搜索（可选）：支持模糊匹配
     * @param enterpriseId 企业ID筛选（可选）：精确匹配
     * @param currentUserId 当前登录用户ID（可选）：用于权限过滤，如果为null则只返回不需要报名的企业
     * @param skipPermissionFilter 是否跳过权限过滤（可选，默认false）：true表示管理员查询，跳过权限过滤
     * @return 分页结果（包含统计信息）
     */
    EnterpriseApplicationPageResponse getAllApplications(Integer page, Integer pageSize, Integer status, String companyName, Long enterpriseId, Long currentUserId, Boolean skipPermissionFilter);

    /**
     * 更新申请信息。
     */
    EnterpriseApplication updateApplication(Long id, EnterpriseApplication application);

    /**
     * 删除申请。
     */
    void deleteApplication(Long id);

    /**
     * 审核申请。
     *
     * @param id 申请ID
     * @param status 状态: 1-通过, 2-驳回
     * @param reason 审核理由（可选）
     */
    EnterpriseApplication reviewApplication(Long id, Integer status, String reason);
    
    /**
     * 根据统一社会信用代码查询申请状态。
     *
     * @param registrationNumber 统一社会信用代码
     * @return 申请状态，如果不存在则返回 -1
     */
    Integer getStatusByRegistrationNumber(String registrationNumber);
    
    /**
     * 根据企业ID查询企业名称。
     *
     * @param enterpriseId 企业ID
     * @return 企业名称，如果不存在则返回 null
     */
    String getCompanyNameByEnterpriseId(Long enterpriseId);
    
    /**
     * 获取所有审核通过的企业列表（用于下拉框选择）。
     * 只返回企业ID和企业名称。
     *
     * @return 企业列表，每个元素包含 id 和 companyName
     */
    List<Map<String, Object>> getApprovedCompanies();
}

