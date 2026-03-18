package org.office.starter.dto;

import java.util.List;
import java.util.Map;

/**
 * 查询选中题目响应DTO
 */
public class GetSelectedQuestionsResponse {
    private Integer examId;
    private List<Integer> questionIds;
    private Map<String, Integer> questionScores;
    private String savedAt;

    public GetSelectedQuestionsResponse() {
    }

    public GetSelectedQuestionsResponse(Integer examId, List<Integer> questionIds, 
                                        Map<String, Integer> questionScores, String savedAt) {
        this.examId = examId;
        this.questionIds = questionIds;
        this.questionScores = questionScores;
        this.savedAt = savedAt;
    }

    public Integer getExamId() {
        return examId;
    }

    public void setExamId(Integer examId) {
        this.examId = examId;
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

    public String getSavedAt() {
        return savedAt;
    }

    public void setSavedAt(String savedAt) {
        this.savedAt = savedAt;
    }
}


