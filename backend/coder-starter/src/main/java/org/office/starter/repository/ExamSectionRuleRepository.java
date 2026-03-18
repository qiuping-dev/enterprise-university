package org.office.starter.repository;

import org.office.starter.entity.ExamSectionRule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * 模块选题规则数据访问接口
 */
public interface ExamSectionRuleRepository extends JpaRepository<ExamSectionRule, Integer> {

    /**
     * 根据模块ID查询所有规则（按排序）
     */
    List<ExamSectionRule> findBySectionIdOrderBySortOrder(Integer sectionId);

    /**
     * 根据题库ID查询所有规则
     */
    List<ExamSectionRule> findByQuestionBankId(Integer questionBankId);

    /**
     * 删除模块的所有规则
     */
    void deleteBySectionId(Integer sectionId);
}

