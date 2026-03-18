package org.office.starter.dto;

import java.math.BigDecimal;
import java.util.List;

/**
 * 成绩分析DTO
 */
public class GradeAnalysisDTO {
    private BigDecimal averageScore;   // 平均分
    private List<GradeDistributionDTO> distribution; // 成绩分布

    // Getters and Setters
    public BigDecimal getAverageScore() {
        return averageScore;
    }

    public void setAverageScore(BigDecimal averageScore) {
        this.averageScore = averageScore;
    }

    public List<GradeDistributionDTO> getDistribution() {
        return distribution;
    }

    public void setDistribution(List<GradeDistributionDTO> distribution) {
        this.distribution = distribution;
    }
}
