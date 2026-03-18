package org.office.starter.dto;

import java.math.BigDecimal;

/**
 * 成绩统计DTO
 */
public class GradeStatisticsDTO {
    private Integer totalExams;        // 总考试次数
    private Integer passedExams;       // 通过次数
    private BigDecimal averageScore;   // 平均分
    private BigDecimal highestScore;  // 最高分
    private BigDecimal lowestScore;   // 最低分
    private Double passRate;          // 通过率

    // Getters and Setters
    public Integer getTotalExams() {
        return totalExams;
    }

    public void setTotalExams(Integer totalExams) {
        this.totalExams = totalExams;
    }

    public Integer getPassedExams() {
        return passedExams;
    }

    public void setPassedExams(Integer passedExams) {
        this.passedExams = passedExams;
    }

    public BigDecimal getAverageScore() {
        return averageScore;
    }

    public void setAverageScore(BigDecimal averageScore) {
        this.averageScore = averageScore;
    }

    public BigDecimal getHighestScore() {
        return highestScore;
    }

    public void setHighestScore(BigDecimal highestScore) {
        this.highestScore = highestScore;
    }

    public BigDecimal getLowestScore() {
        return lowestScore;
    }

    public void setLowestScore(BigDecimal lowestScore) {
        this.lowestScore = lowestScore;
    }

    public Double getPassRate() {
        return passRate;
    }

    public void setPassRate(Double passRate) {
        this.passRate = passRate;
    }
}
