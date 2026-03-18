package org.office.starter.repository;

import org.office.starter.entity.CourseVideo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;

/**
 * 课程视频数据访问接口
 */
public interface CourseVideoRepository extends JpaRepository<CourseVideo, Long>, JpaSpecificationExecutor<CourseVideo> {
    
    /**
     * 根据课程章节ID查询所有视频
     */
    List<CourseVideo> findByCourseChapterId(Long courseChapterId);
    
    /**
     * 根据课程章节ID和状态查询视频
     */
    List<CourseVideo> findByCourseChapterIdAndStatus(Long courseChapterId, String status);

    /**
     * 根据课程章节ID和教师ID查询视频（用于教师查看自己上传的未审核视频）
     */
    List<CourseVideo> findByCourseChapterIdAndTeacherId(Long courseChapterId, Integer teacherId);
    
    /**
     * 根据课程章节ID删除所有视频
     */
    void deleteByCourseChapterId(Long courseChapterId);
    
    /**
     * 根据教师ID查询所有视频
     */
    List<CourseVideo> findByTeacherId(Integer teacherId);
    
    /**
     * 根据企业ID列表查询视频ID列表
     * @param enterpriseIds 企业ID列表
     * @return 视频ID列表
     */
    @org.springframework.data.jpa.repository.Query("SELECT v.id FROM CourseVideo v WHERE v.enterpriseId IN :enterpriseIds")
    List<Long> findVideoIdsByEnterpriseIdIn(@org.springframework.data.repository.query.Param("enterpriseIds") List<Long> enterpriseIds);
    
    /**
     * 根据企业ID列表查询有视频的企业ID列表（去重）
     * @param enterpriseIds 企业ID列表
     * @return 企业ID列表
     */
    @org.springframework.data.jpa.repository.Query("SELECT DISTINCT v.enterpriseId FROM CourseVideo v WHERE v.enterpriseId IN :enterpriseIds")
    List<Long> findDistinctEnterpriseIdByEnterpriseIdIn(@org.springframework.data.repository.query.Param("enterpriseIds") List<Long> enterpriseIds);
}










