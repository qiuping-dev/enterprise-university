package org.office.starter.service;

import org.office.starter.entity.Exam;
import org.office.starter.entity.ExamQuestionBank;
import org.office.starter.entity.ExamSection;
import org.office.starter.entity.ExamSectionRule;

import java.util.List;

/**
 * 试卷业务接口
 */
public interface ExamService {

    /**
     * 创建或更新试卷（基础信息配置）
     * 带id为更新，不带id为新增
     */
    Exam saveExam(Exam exam, Long operatorId);

    /**
     * 配置试卷题库（第二步：题库选择）
     */
    void configureQuestionBanks(Integer examId, List<ExamQuestionBank> questionBanks, Long operatorId);

    /**
     * 配置试卷模块和规则（第三步：题目与考试规则细化）
     */
    void configureSectionsAndRules(Integer examId, List<ExamSection> sections, Long operatorId);

    /**
     * 发布试卷（第四步：生命周期状态管理）
     */
    Exam publishExam(Integer examId, Long operatorId, String reason);

    /**
     * 下架试卷
     */
    Exam takeDownExam(Integer examId, Long operatorId, String reason);

    /**
     * 设置试卷过期
     */
    Exam expireExam(Integer examId, Long operatorId, String reason);

    /**
     * 根据ID查询试卷
     */
    Exam getExamById(Integer examId);

    /**
     * 根据机构ID查询试卷列表（权限过滤）
     */
    List<Exam> getExamsByEnterpriseId(Long enterpriseId, Long operatorId);

    /**
     * 根据课程章节ID查询可选题库范围
     */
    List<Integer> getAvailableQuestionBankIds(Integer courseChapterId, Long enterpriseId, Long operatorId);

    /**
     * 校验试卷配置完整性（用于发布前校验）
     */
    boolean validateExamConfiguration(Integer examId);

    /**
     * 使用模板创建试卷
     */
    Exam createExamFromTemplate(Integer templateId, Long operatorId);

    /**
     * 保存选中题目（固定题模式：临时保存选中的题目）
     */
    void saveSelectedQuestions(Integer examId, java.util.List<Integer> questionIds, 
                               java.util.Map<String, Integer> questionScores, Long operatorId);

    /**
     * 查询选中题目列表（固定题模式：获取已保存的选中题目）
     */
    org.office.starter.dto.GetSelectedQuestionsResponse getSelectedQuestions(Integer examId);
}

