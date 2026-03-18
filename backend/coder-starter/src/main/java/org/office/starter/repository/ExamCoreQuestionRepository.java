package org.office.starter.repository;

import org.office.starter.entity.ExamCoreQuestion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * 试卷核心题目标记数据访问接口
 */
public interface ExamCoreQuestionRepository extends JpaRepository<ExamCoreQuestion, Integer> {

    /**
     * 根据试卷ID查询所有核心题目
     */
    List<ExamCoreQuestion> findByExamIdAndIsCoreTrue(Integer examId);

    /**
     * 根据试卷ID查询所有题目标记
     */
    List<ExamCoreQuestion> findByExamId(Integer examId);
}

