package org.office.starter.repository;

import org.office.starter.entity.ExamAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * 考试记录数据访问接口
 */
public interface ExamAttemptRepository extends JpaRepository<ExamAttempt, Long> {

    /**
     * 根据用户ID和试卷ID查询考试记录列表
     */
    List<ExamAttempt> findByUserIdAndExamId(Integer userId, Integer examId);

    /**
     * 根据用户ID查询所有考试记录
     */
    List<ExamAttempt> findByUserId(Integer userId);

    /**
     * 根据试卷ID查询所有考试记录
     */
    List<ExamAttempt> findByExamId(Integer examId);

    /**
     * 根据用户ID和试卷ID查询最新的考试记录
     */
    Optional<ExamAttempt> findFirstByUserIdAndExamIdOrderByCreatedAtDesc(Integer userId, Integer examId);

    /**
     * 查询用户在同一试卷的考试次数
     */
    @Query("SELECT COUNT(e) FROM ExamAttempt e WHERE e.userId = :userId AND e.examId = :examId")
    Long countByUserIdAndExamId(@Param("userId") Integer userId, @Param("examId") Integer examId);

    /**
     * 查询进行中的考试记录（15分钟内可恢复）
     * 【修改说明】只查询进行中状态（status=0）的正式记录
     * 临时记录不保存在数据库，由内存缓存管理
     */
    @Query("SELECT e FROM ExamAttempt e WHERE e.userId = :userId AND e.status = 0 " +
           "AND e.lastActiveAt > :timeLimit")
    List<ExamAttempt> findResumableAttempts(@Param("userId") Integer userId, 
                                             @Param("timeLimit") LocalDateTime timeLimit);

    /**
     * 查询进行中的考试记录（用于检查超时）
     * 注意：超时判断需要在Service层通过examId查询Exam的durationMinutes来判断
     * 【修改说明】只查询进行中状态（status=0）的正式记录
     * 临时记录不保存在数据库，由内存缓存管理
     */
    @Query("SELECT e FROM ExamAttempt e WHERE e.status = 0 AND e.startedAt IS NOT NULL")
    List<ExamAttempt> findInProgressAttempts();

    /**
     * 根据试卷ID和机构ID查询考试记录（用于权限过滤）
     */
    @Query("SELECT e FROM ExamAttempt e JOIN Exam ex ON e.examId = ex.id " +
           "WHERE (:examId IS NULL OR e.examId = :examId) " +
           "AND (:enterpriseId IS NULL OR ex.enterpriseId = :enterpriseId)")
    List<ExamAttempt> findByExamIdAndEnterpriseId(@Param("examId") Integer examId, 
                                                   @Param("enterpriseId") Long enterpriseId);

    /**
     * 根据用户ID和状态查询考试记录
     */
    @Query("SELECT e FROM ExamAttempt e WHERE e.userId = :userId AND e.status = :status")
    List<ExamAttempt> findByUserIdAndStatus(@Param("userId") Integer userId, @Param("status") Integer status);

    /**
     * 根据用户ID列表查询考试记录（按完成时间倒序）
     */
    @Query("SELECT e FROM ExamAttempt e WHERE e.userId IN :userIds ORDER BY e.finishedAt DESC")
    List<ExamAttempt> findByUserIdInOrderByFinishedAtDesc(@Param("userIds") List<Integer> userIds);

    /**
     * 根据用户ID列表和时间范围查询考试记录（按完成时间倒序）
     */
    @Query("SELECT e FROM ExamAttempt e WHERE e.userId IN :userIds " +
           "AND e.finishedAt >= :startDate AND e.finishedAt <= :endDate " +
           "ORDER BY e.finishedAt DESC")
    List<ExamAttempt> findByUserIdInAndFinishedAtBetweenOrderByFinishedAtDesc(
            @Param("userIds") List<Integer> userIds,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate);

    /**
     * 根据用户ID查询考试记录（按完成时间倒序）
     */
    @Query("SELECT e FROM ExamAttempt e WHERE e.userId = :userId ORDER BY e.finishedAt DESC")
    List<ExamAttempt> findByUserIdOrderByFinishedAtDesc(@Param("userId") Integer userId);

    /**
     * 根据用户ID列表统计成绩分布
     */
    @Query("SELECT e.userId, " +
           "COUNT(e) as totalExams, " +
           "COUNT(CASE WHEN e.isPassed = true THEN 1 END) as passedExams, " +
           "AVG(e.totalScore) as averageScore, " +
           "MAX(e.totalScore) as highestScore, " +
           "MIN(e.totalScore) as lowestScore " +
           "FROM ExamAttempt e " +
           "WHERE e.userId IN :userIds AND e.status = 1 " +
           "GROUP BY e.userId")
    List<Object[]> calculateGradeStatisticsByUserIds(@Param("userIds") List<Integer> userIds);
}

