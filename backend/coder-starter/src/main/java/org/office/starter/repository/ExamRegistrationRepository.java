package org.office.starter.repository;

import org.office.starter.entity.ExamRegistration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * 考试报名记录数据访问接口
 */
public interface ExamRegistrationRepository extends JpaRepository<ExamRegistration, Long> {

    /**
     * 根据用户ID和试卷ID查询报名记录
     */
    Optional<ExamRegistration> findByUserIdAndExamId(Integer userId, Integer examId);

    /**
     * 根据用户ID查询所有报名记录
     */
    List<ExamRegistration> findByUserId(Integer userId);

    /**
     * 根据试卷ID查询所有报名记录
     */
    List<ExamRegistration> findByExamId(Integer examId);

    /**
     * 根据状态查询报名记录
     */
    List<ExamRegistration> findByStatus(Integer status);

    /**
     * 查询已过期的报名记录
     */
    @Query("SELECT e FROM ExamRegistration e WHERE e.status = 0 AND e.expiresAt IS NOT NULL " +
           "AND e.expiresAt < CURRENT_TIMESTAMP")
    List<ExamRegistration> findExpiredRegistrations();

    /**
     * 查询用户有效的报名记录（已报名且未过期）
     */
    @Query("SELECT e FROM ExamRegistration e WHERE e.userId = :userId AND e.status = 0 " +
           "AND (e.expiresAt IS NULL OR e.expiresAt > CURRENT_TIMESTAMP)")
    List<ExamRegistration> findValidRegistrationsByUserId(@Param("userId") Integer userId);
}

