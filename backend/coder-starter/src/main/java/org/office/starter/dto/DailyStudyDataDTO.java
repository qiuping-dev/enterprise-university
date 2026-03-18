package org.office.starter.dto;

/**
 * 每日学习数据DTO
 */
public class DailyStudyDataDTO {
    private String date;   // 日期
    private Double hours;  // 该日期的学习时长（小时）

    public DailyStudyDataDTO() {
    }

    public DailyStudyDataDTO(String date, Double hours) {
        this.date = date;
        this.hours = hours;
    }

    public String getDate() {
        return date;
    }

    public void setDate(String date) {
        this.date = date;
    }

    public Double getHours() {
        return hours;
    }

    public void setHours(Double hours) {
        this.hours = hours;
    }
}
