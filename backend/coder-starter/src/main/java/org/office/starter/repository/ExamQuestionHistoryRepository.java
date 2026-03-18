package org.office.starter.repository;

import org.office.starter.entity.ExamQuestionHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 考生历史答题记录数据访问接口
 */
public interface ExamQuestionHistoryRepository extends JpaRepository<ExamQuestionHistory, Long> {

    /**
     * 根据用户ID和试卷ID查询历史答题记录（1个月内）
     */
    @Query("SELECT e FROM ExamQuestionHistory e WHERE e.userId = :userId AND e.examId = :examId " +
           "AND e.answeredAt >= :oneMonthAgo")
    List<ExamQuestionHistory> findRecentHistoryByUserAndExam(@Param("userId") Integer userId,
                                                                @Param("examId") Integer examId,
                                                                @Param("oneMonthAgo") LocalDateTime oneMonthAgo);

    /**
     * 根据题目ID查询答题历史（用于异考生重复题率控制）
     */
    List<ExamQuestionHistory> findByQuestionId(Integer questionId);

    /**
     * 根据考试记录ID查询答题历史
     */
    List<ExamQuestionHistory> findByAttemptId(Long attemptId);
}

