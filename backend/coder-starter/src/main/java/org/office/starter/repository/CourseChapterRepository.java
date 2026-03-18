package org.office.starter.repository;

import org.office.starter.entity.CourseChapter;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;

/**
 * 课程章节数据访问接口
 */
public interface CourseChapterRepository extends JpaRepository<CourseChapter, Long>, JpaSpecificationExecutor<CourseChapter> {
    
    /**
     * 根据企业ID查询所有课程章节
     */
    List<CourseChapter> findByEnterpriseId(Long enterpriseId);
    
    /**
     * 根据企业ID和类型查询课程章节
     */
    List<CourseChapter> findByEnterpriseIdAndType(Long enterpriseId, Integer type);
    
    /**
     * 根据父级ID查询子章节
     */
    List<CourseChapter> findByPid(Long pid);
    
    /**
     * 根据父级ID和类型查询子章节
     */
    List<CourseChapter> findByPidAndType(Long pid, Integer type);
    
    /**
     * 根据企业ID和名称模糊查询课程章节
     */
    List<CourseChapter> findByEnterpriseIdAndNameContaining(Long enterpriseId, String name);
    
    /**
     * 根据企业ID、类型和名称模糊查询课程章节
     */
    List<CourseChapter> findByEnterpriseIdAndTypeAndNameContaining(Long enterpriseId, Integer type, String name);
    
    /**
     * 根据父级ID和名称模糊查询子章节
     */
    List<CourseChapter> findByPidAndNameContaining(Long pid, String name);
    
    /**
     * 根据企业ID和是否需要报名查询课程章节
     */
    List<CourseChapter> findByEnterpriseIdAndRequireRegistration(Long enterpriseId, Integer requireRegistration);
    
    /**
     * 根据报名配置ID查询课程章节
     */
    List<CourseChapter> findByRegistrationConfigId(Long registrationConfigId);
    
    /**
     * 根据课程章节ID查询所有课件文件
     */
    // 这个方法在CoursewareFileRepository中实现
}



