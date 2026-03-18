package org.office.starter.service;

import org.office.starter.dto.TeacherEnterpriseDTO;
import org.office.starter.entity.EnterpriseApplication;

import java.util.List;

/**
 * 教师企业关联详情业务接口
 * 提供包含企业详细信息的关联查询功能
 */
public interface TeacherEnterpriseDetailService {
    
    /**
     * 根据教师信息ID获取关联的企业列表（包含详细信息）
     * @param teacherInfoId 教师信息ID
     * @return 教师关联企业列表
     */
    List<TeacherEnterpriseDTO> getTeacherEnterprisesWithDetails(Integer teacherInfoId);
    
    /**
     * 根据企业入驻申请ID获取企业详情
     * @param enterpriseApplicationId 企业入驻申请ID
     * @return 企业详情
     */
    EnterpriseApplication getEnterpriseDetail(Long enterpriseApplicationId);
    
    /**
     * 获取可关联的企业列表（已通过审核的企业）
     * @param keyword 搜索关键词（可选，用于搜索企业名称）
     * @return 可关联的企业列表
     */
    List<EnterpriseApplication> getAvailableEnterprises(String keyword);
}
