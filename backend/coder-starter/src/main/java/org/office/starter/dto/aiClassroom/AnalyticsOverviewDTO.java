package org.office.starter.dto.aiClassroom;

/**
 * 学习数据分析概览DTO
 */
public class AnalyticsOverviewDTO {
    /**
     * 活跃率（百分比）
     */
    private Double activityRate;
    
    /**
     * 平均成绩
     */
    private Double avgScore;
    
    /**
     * 目标完成率（百分比）
     */
    private Double targetCompletionRate;
    
    /**
     * 知识掌握度（百分比）
     */
    private Double knowledgeMastery;

    public AnalyticsOverviewDTO() {
    }

    public AnalyticsOverviewDTO(Double activityRate, Double avgScore, Double targetCompletionRate, Double knowledgeMastery) {
        this.activityRate = activityRate;
        this.avgScore = avgScore;
        this.targetCompletionRate = targetCompletionRate;
        this.knowledgeMastery = knowledgeMastery;
    }

    public Double getActivityRate() {
        return activityRate;
    }

    public void setActivityRate(Double activityRate) {
        this.activityRate = activityRate;
    }

    public Double getAvgScore() {
        return avgScore;
    }

    public void setAvgScore(Double avgScore) {
        this.avgScore = avgScore;
    }

    public Double getTargetCompletionRate() {
        return targetCompletionRate;
    }

    public void setTargetCompletionRate(Double targetCompletionRate) {
        this.targetCompletionRate = targetCompletionRate;
    }

    public Double getKnowledgeMastery() {
        return knowledgeMastery;
    }

    public void setKnowledgeMastery(Double knowledgeMastery) {
        this.knowledgeMastery = knowledgeMastery;
    }
}
