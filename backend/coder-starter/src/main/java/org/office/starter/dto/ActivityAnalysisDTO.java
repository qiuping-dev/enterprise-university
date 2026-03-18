package org.office.starter.dto;

import java.util.List;

/**
 * 活跃度分析DTO
 */
public class ActivityAnalysisDTO {
    private Double activityRate;       // 活跃率
    private Long activeStudents;      // 活跃学生数
    private Long totalStudents;        // 总学生数
    private List<ActivityTrendDTO> trend; // 活跃度趋势

    // Getters and Setters
    public Double getActivityRate() {
        return activityRate;
    }

    public void setActivityRate(Double activityRate) {
        this.activityRate = activityRate;
    }

    public Long getActiveStudents() {
        return activeStudents;
    }

    public void setActiveStudents(Long activeStudents) {
        this.activeStudents = activeStudents;
    }

    public Long getTotalStudents() {
        return totalStudents;
    }

    public void setTotalStudents(Long totalStudents) {
        this.totalStudents = totalStudents;
    }

    public List<ActivityTrendDTO> getTrend() {
        return trend;
    }

    public void setTrend(List<ActivityTrendDTO> trend) {
        this.trend = trend;
    }
}
