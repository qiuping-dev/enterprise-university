package org.office.starter.repository;

import org.office.starter.entity.ExamStatusLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * 试卷状态日志数据访问接口
 */
public interface ExamStatusLogRepository extends JpaRepository<ExamStatusLog, Long> {

    /**
     * 根据试卷ID查询所有状态日志（按时间倒序）
     */
    List<ExamStatusLog> findByExamIdOrderByCreatedAtDesc(Integer examId);
}

