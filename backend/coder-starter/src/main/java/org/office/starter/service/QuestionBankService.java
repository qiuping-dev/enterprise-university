package org.office.starter.service;

import org.office.starter.entity.QuestionBank;

import java.util.List;

/**
 * 题库业务接口
 */
public interface QuestionBankService {

    /**
     * 创建题库
     * @param questionBank 题库对象
     * @return 创建的题库
     */
    QuestionBank createQuestionBank(QuestionBank questionBank);

    /**
     * 更新题库
     * @param id 题库ID
     * @param questionBank 题库对象
     * @return 更新后的题库
     */
    QuestionBank updateQuestionBank(Long id, QuestionBank questionBank);

    /**
     * 创建或更新题库（带id为更新，不带id为新增）
     * @param questionBank 题库对象
     * @return 保存后的题库
     */
    QuestionBank saveQuestionBank(QuestionBank questionBank);

    /**
     * 根据ID查询题库
     */
    QuestionBank getQuestionBankById(Long id);

    /**
     * 根据课程章节ID查询所有题库
     */
    List<QuestionBank> getQuestionBanksByChapterId(Long courseChapterId);

    /**
     * 根据课程章节ID和关键词搜索题库
     * @param courseChapterId 课程章节ID
     * @param keyword 搜索关键词（题库名称）
     * @return 匹配的题库列表
     */
    List<QuestionBank> searchQuestionBanksByChapterId(Long courseChapterId, String keyword);

    /**
     * 删除题库（级联删除所有题目）
     * @param id 题库ID
     */
    void deleteQuestionBank(Long id);
}

