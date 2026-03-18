package org.office.starter.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * 教师数据分析DTO
 */
public class TeacherAnalyticsDTO {
    private Double activityRate;                    // 活跃率
    private Double averageCompletionRate;          // 平均完成率
    private BigDecimal averageScore;                // 平均分
    private Map<String, Double> knowledgeMastery;   // 知识点掌握度
    private List<ActivityTrendDTO> activityTrend;       // 活跃度趋势
    private CompletionAnalysisDTO completionAnalysis; // 完成情况分析
    private List<GradeDistributionDTO> gradeDistribution; // 成绩分布
    private List<SuggestionDTO> suggestions;       // 学习建议

    // Getters and Setters
    public Double getActivityRate() {
        return activityRate;
    }

    public void setActivityRate(Double activityRate) {
        this.activityRate = activityRate;
    }

    public Double getAverageCompletionRate() {
        return averageCompletionRate;
    }

    public void setAverageCompletionRate(Double averageCompletionRate) {
        this.averageCompletionRate = averageCompletionRate;
    }

    public BigDecimal getAverageScore() {
        return averageScore;
    }

    public void setAverageScore(BigDecimal averageScore) {
        this.averageScore = averageScore;
    }

    public Map<String, Double> getKnowledgeMastery() {
        return knowledgeMastery;
    }

    public void setKnowledgeMastery(Map<String, Double> knowledgeMastery) {
        this.knowledgeMastery = knowledgeMastery;
    }

    public List<ActivityTrendDTO> getActivityTrend() {
        return activityTrend;
    }

    public void setActivityTrend(List<ActivityTrendDTO> activityTrend) {
        this.activityTrend = activityTrend;
    }

    public CompletionAnalysisDTO getCompletionAnalysis() {
        return completionAnalysis;
    }

    public void setCompletionAnalysis(CompletionAnalysisDTO completionAnalysis) {
        this.completionAnalysis = completionAnalysis;
    }

    public List<GradeDistributionDTO> getGradeDistribution() {
        return gradeDistribution;
    }

    public void setGradeDistribution(List<GradeDistributionDTO> gradeDistribution) {
        this.gradeDistribution = gradeDistribution;
    }

    public List<SuggestionDTO> getSuggestions() {
        return suggestions;
    }

    public void setSuggestions(List<SuggestionDTO> suggestions) {
        this.suggestions = suggestions;
    }
}
