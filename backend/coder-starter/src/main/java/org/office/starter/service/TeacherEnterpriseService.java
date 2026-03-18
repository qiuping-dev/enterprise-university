package org.office.starter.service;

import org.office.starter.entity.TeacherEnterprise;

import java.util.List;

/**
 * 教师-企业关联业务接口
 */
public interface TeacherEnterpriseService {
    
    /**
     * 保存教师-企业关联关系（批量）
     * @param teacherInfoId 教师信息ID
     * @param enterpriseApplicationIds 企业入驻申请ID列表
     * @return 保存的关联关系列表
     */
    List<TeacherEnterprise> saveTeacherEnterprises(Integer teacherInfoId, List<Long> enterpriseApplicationIds);
    
    /**
     * 根据教师信息ID查询所有关联的企业ID列表
     * @param teacherInfoId 教师信息ID
     * @return 企业入驻申请ID列表
     */
    List<Long> getEnterpriseApplicationIdsByTeacherInfoId(Integer teacherInfoId);
    
    /**
     * 根据企业入驻申请ID查询所有关联的教师ID列表
     * @param enterpriseApplicationId 企业入驻申请ID
     * @return 教师信息ID列表
     */
    List<Integer> getTeacherInfoIdsByEnterpriseApplicationId(Long enterpriseApplicationId);
    
    /**
     * 删除教师的所有企业关联关系
     * @param teacherInfoId 教师信息ID
     */
    void deleteByTeacherInfoId(Integer teacherInfoId);
}
