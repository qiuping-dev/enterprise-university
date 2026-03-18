package org.office.starter.repository;

import org.office.starter.entity.Exam;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

/**
 * 试卷数据访问接口
 */
public interface ExamRepository extends JpaRepository<Exam, Integer>, JpaSpecificationExecutor<Exam> {

    /**
     * 根据机构ID查询试卷列表
     */
    List<Exam> findByEnterpriseId(Long enterpriseId);

    /**
     * 根据课程章节ID查询试卷列表
     */
    List<Exam> findByCourseChapterId(Integer courseChapterId);

    /**
     * 根据状态查询试卷列表
     */
    List<Exam> findByStatus(Integer status);

    /**
     * 根据机构ID和状态查询试卷列表
     */
    List<Exam> findByEnterpriseIdAndStatus(Long enterpriseId, Integer status);

    /**
     * 根据课程章节ID和状态查询试卷列表
     */
    List<Exam> findByCourseChapterIdAndStatus(Integer courseChapterId, Integer status);

    /**
     * 查询已发布的试卷（状态=1）
     */
    @Query("SELECT e FROM Exam e WHERE e.status = 1 AND (e.expiresAt IS NULL OR e.expiresAt > CURRENT_TIMESTAMP)")
    List<Exam> findPublishedExams();

    /**
     * 根据用户ID查询可访问的试卷（挂靠课程的试卷需要用户有权限）
     */
    @Query("SELECT e FROM Exam e WHERE e.status = 1 " +
           "AND (e.courseChapterId = 0 OR e.courseChapterId IN " +
           "(SELECT cc.id FROM CourseChapter cc WHERE cc.id = e.courseChapterId))")
    List<Exam> findAccessibleExamsForUser(@Param("userId") Integer userId);
}

