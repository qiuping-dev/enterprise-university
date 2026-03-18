package org.office.starter.dto;

import java.util.List;

/**
 * 教师仪表盘统计数据DTO
 */
public class TeacherDashboardStatsDTO {
    private Long totalStudents;      // 总学生数
    private Double totalHours;        // 总学时
    private Double averageHours;      // 平均学时
    private Long activeStudents;      // 活跃学生数
    private Double activityRate;      // 活跃率
    private List<HourDistributionDTO> hourDistribution; // 学时分布
    private List<TrendDataDTO> trendData; // 趋势数据

    // Getters and Setters
    public Long getTotalStudents() {
        return totalStudents;
    }

    public void setTotalStudents(Long totalStudents) {
        this.totalStudents = totalStudents;
    }

    public Double getTotalHours() {
        return totalHours;
    }

    public void setTotalHours(Double totalHours) {
        this.totalHours = totalHours;
    }

    public Double getAverageHours() {
        return averageHours;
    }

    public void setAverageHours(Double averageHours) {
        this.averageHours = averageHours;
    }

    public Long getActiveStudents() {
        return activeStudents;
    }

    public void setActiveStudents(Long activeStudents) {
        this.activeStudents = activeStudents;
    }

    public Double getActivityRate() {
        return activityRate;
    }

    public void setActivityRate(Double activityRate) {
        this.activityRate = activityRate;
    }

    public List<HourDistributionDTO> getHourDistribution() {
        return hourDistribution;
    }

    public void setHourDistribution(List<HourDistributionDTO> hourDistribution) {
        this.hourDistribution = hourDistribution;
    }

    public List<TrendDataDTO> getTrendData() {
        return trendData;
    }

    public void setTrendData(List<TrendDataDTO> trendData) {
        this.trendData = trendData;
    }
}
