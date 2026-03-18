package org.office.starter.repository;

import org.office.starter.entity.ExamTemplate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * 试卷模板数据访问接口
 */
public interface ExamTemplateRepository extends JpaRepository<ExamTemplate, Integer> {

    /**
     * 根据机构ID查询模板列表
     */
    List<ExamTemplate> findByEnterpriseId(Long enterpriseId);
}

