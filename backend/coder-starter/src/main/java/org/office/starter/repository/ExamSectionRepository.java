package org.office.starter.repository;

import org.office.starter.entity.ExamSection;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * 试卷模块数据访问接口
 */
public interface ExamSectionRepository extends JpaRepository<ExamSection, Integer> {

    /**
     * 根据试卷ID查询所有模块（按排序）
     */
    List<ExamSection> findByExamIdOrderBySortOrder(Integer examId);

    /**
     * 删除试卷的所有模块
     */
    void deleteByExamId(Integer examId);
}

