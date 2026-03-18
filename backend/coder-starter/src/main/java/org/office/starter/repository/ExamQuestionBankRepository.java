package org.office.starter.repository;

import org.office.starter.entity.ExamQuestionBank;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * 试卷与题库关联数据访问接口
 */
public interface ExamQuestionBankRepository extends JpaRepository<ExamQuestionBank, Integer> {

    /**
     * 根据试卷ID查询所有关联的题库
     */
    List<ExamQuestionBank> findByExamIdOrderBySortOrder(Integer examId);

    /**
     * 根据题库ID查询所有关联的试卷
     */
    List<ExamQuestionBank> findByQuestionBankId(Integer questionBankId);

    /**
     * 删除试卷的所有题库关联
     */
    void deleteByExamId(Integer examId);
}

