package org.office.starter.repository;

import org.office.starter.entity.CoursewareFile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;

/**
 * 课件文件数据访问接口
 */
public interface CoursewareFileRepository extends JpaRepository<CoursewareFile, Long>, JpaSpecificationExecutor<CoursewareFile> {
    
    /**
     * 根据课程章节ID查询所有课件文件
     */
    List<CoursewareFile> findByCourseChapterId(Long courseChapterId);
    
    /**
     * 根据课程章节ID删除所有课件文件
     */
    void deleteByCourseChapterId(Long courseChapterId);
}










