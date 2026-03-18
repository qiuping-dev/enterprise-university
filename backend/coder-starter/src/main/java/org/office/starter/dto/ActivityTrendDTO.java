package org.office.starter.dto;

/**
 * 活跃度趋势（教师数据分析 - 按日期）
 */
public class ActivityTrendDTO {
    private String date;   // 日期（yyyy-MM-dd）
    /**
     * 活跃率（0-1）
     */
    private Double rate;

    public ActivityTrendDTO() {
    }

    public ActivityTrendDTO(String date, Double rate) {
        this.date = date;
        this.rate = rate;
    }

    public String getDate() {
        return date;
    }

    public void setDate(String date) {
        this.date = date;
    }

    public Double getRate() {
        return rate;
    }

    public void setRate(Double rate) {
        this.rate = rate;
    }
}

