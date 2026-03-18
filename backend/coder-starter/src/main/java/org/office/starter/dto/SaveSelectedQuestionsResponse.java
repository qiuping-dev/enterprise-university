package org.office.starter.dto;

/**
 * 保存选中题目响应DTO
 */
public class SaveSelectedQuestionsResponse {
    private Integer examId;
    private Integer savedCount;
    private String savedAt;

    public SaveSelectedQuestionsResponse() {
    }

    public SaveSelectedQuestionsResponse(Integer examId, Integer savedCount, String savedAt) {
        this.examId = examId;
        this.savedCount = savedCount;
        this.savedAt = savedAt;
    }

    public Integer getExamId() {
        return examId;
    }

    public void setExamId(Integer examId) {
        this.examId = examId;
    }

    public Integer getSavedCount() {
        return savedCount;
    }

    public void setSavedCount(Integer savedCount) {
        this.savedCount = savedCount;
    }

    public String getSavedAt() {
        return savedAt;
    }

    public void setSavedAt(String savedAt) {
        this.savedAt = savedAt;
    }
}

