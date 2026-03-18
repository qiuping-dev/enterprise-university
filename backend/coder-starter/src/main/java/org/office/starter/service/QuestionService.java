package org.office.starter.service;

import org.office.starter.entity.Question;

import java.util.List;

/**
 * 题目业务接口
 */
public interface QuestionService {

    /**
     * 创建题目
     * @param question 题目对象
     * @return 创建的题目
     */
    Question createQuestion(Question question);

    /**
     * 更新题目
     * @param id 题目ID
     * @param question 题目对象
     * @return 更新后的题目
     */
    Question updateQuestion(Long id, Question question);

    /**
     * 根据ID查询题目
     */
    Question getQuestionById(Long id);

    /**
     * 根据题库ID查询所有题目
     */
    List<Question> getQuestionsByBankId(Long bankId);

    /**
     * 根据题库ID和题型查询题目
     * @param bankId 题库ID
     * @param type 题型：0=单选, 1=多选, 2=判断, 3=填空, 4=简答题
     * @return 题目列表
     */
    List<Question> getQuestionsByBankIdAndType(Long bankId, Integer type);

    /**
     * 根据题库ID和难度查询题目
     * @param bankId 题库ID
     * @param difficulty 难度：0=简单, 1=中等, 2=困难
     * @return 题目列表
     */
    List<Question> getQuestionsByBankIdAndDifficulty(Long bankId, Integer difficulty);

    /**
     * 根据题库ID、题型和难度查询题目
     * @param bankId 题库ID
     * @param type 题型
     * @param difficulty 难度
     * @return 题目列表
     */
    List<Question> getQuestionsByBankIdAndTypeAndDifficulty(Long bankId, Integer type, Integer difficulty);

    /**
     * 根据题库ID和关键词搜索题目（题干模糊匹配）
     * @param bankId 题库ID
     * @param keyword 搜索关键词
     * @return 匹配的题目列表
     */
    List<Question> searchQuestionsByBankId(Long bankId, String keyword);

    /**
     * 创建或更新题目（带id为更新，不带id为新增）
     * @param question 题目对象
     * @return 保存后的题目
     */
    Question saveQuestion(Question question);

    /**
     * 删除题目
     * @param id 题目ID
     */
    void deleteQuestion(Long id);
}

