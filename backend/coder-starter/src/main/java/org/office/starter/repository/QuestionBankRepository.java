package org.office.starter.repository;

import org.office.starter.entity.QuestionBank;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 题库数据访问接口
 */
public interface QuestionBankRepository extends JpaRepository<QuestionBank, Long>, JpaSpecificationExecutor<QuestionBank> {
    
    /**
     * 根据课程章节ID查询所有题库（未删除）
     */
    @Query("SELECT qb FROM QuestionBank qb WHERE qb.courseChapterId = :courseChapterId AND qb.deletedAt IS NULL")
    List<QuestionBank> findByCourseChapterId(@Param("courseChapterId") Long courseChapterId);
    
    /**
     * 根据课程章节ID和名称查询题库（未删除）
     */
    @Query("SELECT qb FROM QuestionBank qb WHERE qb.courseChapterId = :courseChapterId AND qb.name LIKE %:name% AND qb.deletedAt IS NULL")
    List<QuestionBank> findByCourseChapterIdAndNameContaining(@Param("courseChapterId") Long courseChapterId, @Param("name") String name);
    
    /**
     * 根据课程章节ID软删除所有题库
     */
    @Modifying
    @Query("UPDATE QuestionBank qb SET qb.deletedAt = :deletedAt WHERE qb.courseChapterId = :courseChapterId AND qb.deletedAt IS NULL")
    void softDeleteByCourseChapterId(@Param("courseChapterId") Long courseChapterId, @Param("deletedAt") LocalDateTime deletedAt);
    
    /**
     * 根据课程章节ID查询所有题库（包括已删除）
     */
    @Query("SELECT qb FROM QuestionBank qb WHERE qb.courseChapterId = :courseChapterId")
    List<QuestionBank> findAllByCourseChapterId(@Param("courseChapterId") Long courseChapterId);
    
    /**
     * 根据课程章节ID和名称查询题库（未删除，用于校验重名）
     * @param courseChapterId 课程章节ID
     * @param name 题库名称（精确匹配）
     * @return 匹配的题库列表
     */
    @Query("SELECT qb FROM QuestionBank qb WHERE qb.courseChapterId = :courseChapterId AND qb.name = :name AND qb.deletedAt IS NULL")
    List<QuestionBank> findByCourseChapterIdAndName(@Param("courseChapterId") Long courseChapterId, @Param("name") String name);
    
    /**
     * 根据课程章节ID、名称和排除的ID查询题库（未删除，用于更新时校验重名）
     * @param courseChapterId 课程章节ID
     * @param name 题库名称（精确匹配）
     * @param excludeId 排除的题库ID（用于更新时排除当前记录）
     * @return 匹配的题库列表
     */
    @Query("SELECT qb FROM QuestionBank qb WHERE qb.courseChapterId = :courseChapterId AND qb.name = :name AND qb.id != :excludeId AND qb.deletedAt IS NULL")
    List<QuestionBank> findByCourseChapterIdAndNameExcludingId(@Param("courseChapterId") Long courseChapterId, @Param("name") String name, @Param("excludeId") Long excludeId);
}

