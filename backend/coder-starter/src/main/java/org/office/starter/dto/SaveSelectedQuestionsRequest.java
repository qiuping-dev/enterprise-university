package org.office.starter.dto;

import java.util.List;
import java.util.Map;

/**
 * 保存选中题目请求DTO
 */
public class SaveSelectedQuestionsRequest {
    private List<Integer> questionIds;
    private Map<String, Integer> questionScores;

    public SaveSelectedQuestionsRequest() {
    }

    public List<Integer> getQuestionIds() {
        return questionIds;
    }

    public void setQuestionIds(List<Integer> questionIds) {
        this.questionIds = questionIds;
    }

    public Map<String, Integer> getQuestionScores() {
        return questionScores;
    }

    public void setQuestionScores(Map<String, Integer> questionScores) {
        this.questionScores = questionScores;
    }
}


