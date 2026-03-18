package org.office.starter.repository;

import org.office.starter.entity.TeacherEnterprise;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 教师-企业关联数据访问接口
 */
@Repository
public interface TeacherEnterpriseRepository extends JpaRepository<TeacherEnterprise, Long> {
    
    /**
     * 根据教师信息ID查询所有关联的企业
     * @param teacherInfoId 教师信息ID
     * @return 关联关系列表
     */
    List<TeacherEnterprise> findByTeacherInfoId(Integer teacherInfoId);
    
    /**
     * 根据企业入驻申请ID查询所有关联的教师
     * @param enterpriseApplicationId 企业入驻申请ID
     * @return 关联关系列表
     */
    List<TeacherEnterprise> findByEnterpriseApplicationId(Long enterpriseApplicationId);
    
    /**
     * 根据教师信息ID删除所有关联关系
     * @param teacherInfoId 教师信息ID
     */
    void deleteByTeacherInfoId(Integer teacherInfoId);
    
    /**
     * 检查是否存在指定的关联关系
     * @param teacherInfoId 教师信息ID
     * @param enterpriseApplicationId 企业入驻申请ID
     * @return 是否存在
     */
    boolean existsByTeacherInfoIdAndEnterpriseApplicationId(Integer teacherInfoId, Long enterpriseApplicationId);
    
    /**
     * 根据教师信息ID和企业申请ID查询匹配记录
     * @param teacherInfoId 教师信息ID
     * @param enterpriseApplicationId 企业申请ID
     * @return 匹配记录
     */
    Optional<TeacherEnterprise> findByTeacherInfoIdAndEnterpriseApplicationId(
            Integer teacherInfoId, Long enterpriseApplicationId);
    
    /**
     * 根据匹配状态查询（分页）
     * @param matchStatus 匹配状态
     * @param pageable 分页参数
     * @return 匹配记录分页
     */
    Page<TeacherEnterprise> findByMatchStatus(Integer matchStatus, Pageable pageable);
    
    /**
     * 根据教师信息ID和匹配状态查询
     * @param teacherInfoId 教师信息ID
     * @param matchStatus 匹配状态
     * @return 匹配记录列表
     */
    List<TeacherEnterprise> findByTeacherInfoIdAndMatchStatus(Integer teacherInfoId, Integer matchStatus);
    
    /**
     * 根据企业申请ID和匹配状态查询
     * @param enterpriseApplicationId 企业申请ID
     * @param matchStatus 匹配状态
     * @return 匹配记录列表
     */
    List<TeacherEnterprise> findByEnterpriseApplicationIdAndMatchStatus(
            Long enterpriseApplicationId, Integer matchStatus);
    
    /**
     * 检查是否存在待确认的匹配（同一讲师和企业只能有一个待确认的匹配）
     * @param teacherInfoId 教师信息ID
     * @param enterpriseApplicationId 企业申请ID
     * @param matchStatus 匹配状态（0-待确认）
     * @return 是否存在
     */
    boolean existsByTeacherInfoIdAndEnterpriseApplicationIdAndMatchStatus(
            Integer teacherInfoId, Long enterpriseApplicationId, Integer matchStatus);
}
