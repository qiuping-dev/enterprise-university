package org.office.starter.dto;

import java.util.List;

/**
 * 学时统计DTO
 */
public class StudyHoursDTO {
    private Double totalHours;       // 总学时
    private Double thisWeekHours;     // 本周学时
    private Double thisMonthHours;    // 本月学时
    private List<DailyStudyDataDTO> dailyData; // 每日学习数据

    // Getters and Setters
    public Double getTotalHours() {
        return totalHours;
    }

    public void setTotalHours(Double totalHours) {
        this.totalHours = totalHours;
    }

    public Double getThisWeekHours() {
        return thisWeekHours;
    }

    public void setThisWeekHours(Double thisWeekHours) {
        this.thisWeekHours = thisWeekHours;
    }

    public Double getThisMonthHours() {
        return thisMonthHours;
    }

    public void setThisMonthHours(Double thisMonthHours) {
        this.thisMonthHours = thisMonthHours;
    }

    public List<DailyStudyDataDTO> getDailyData() {
        return dailyData;
    }

    public void setDailyData(List<DailyStudyDataDTO> dailyData) {
        this.dailyData = dailyData;
    }
}
