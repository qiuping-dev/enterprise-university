package org.office.starter.service;

import org.office.starter.entity.UserBusinessProcess;
import org.office.starter.entity.ServiceFeeConfig;

import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * 业务流程管理服务接口
 */
public interface BusinessProcessService {
    
    /**
     * 创建业务流程
     * 
     * @param enterpriseId 机构ID
     * @param userId 用户ID
     * @param projectCode 项目代码
     * @param attach 附加信息（JSON格式）
     * @return 创建的业务流程
     */
    UserBusinessProcess createBusinessProcess(Long enterpriseId, Long userId, String projectCode, String attach);
    
    /**
     * 查询用户的业务流程列表
     * 
     * @param enterpriseId 机构ID
     * @param userId 用户ID
     * @param projectCode 项目代码（可选）
     * @return 业务流程列表
     */
    List<UserBusinessProcess> getBusinessProcessList(Long enterpriseId, Long userId, String projectCode);
    
    /**
     * 根据流程单号查询业务流程
     * 
     * @param enterpriseId 机构ID
     * @param processOrderNo 流程单号
     * @return 业务流程
     */
    Optional<UserBusinessProcess> getBusinessProcessByOrderNo(Long enterpriseId, String processOrderNo);
    
    /**
     * 检查业务流程状态
     * 
     * @param enterpriseId 机构ID
     * @param userId 用户ID
     * @param processOrderNo 流程单号
     * @return 检查结果Map，包含is_finished等字段
     */
    Map<String, Object> checkBusinessProcessStatus(Long enterpriseId, Long userId, String processOrderNo);
    
    /**
     * 完成业务流程
     * 
     * @param businessProcess 业务流程
     * @return 是否成功
     */
    boolean finishBusinessProcess(UserBusinessProcess businessProcess);
    
    /**
     * 生成流程单号
     * 格式：日期（YYYYMMDD）+ 序号（6位数字）
     * 
     * @return 流程单号
     */
    String generateProcessOrderNo();
}

