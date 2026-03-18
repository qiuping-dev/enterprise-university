package org.office.starter.dto;

/**
 * 趋势数据DTO
 */
public class TrendDataDTO {
    private String date;   // 日期
    private Double hours;  // 该日期的总学时

    public TrendDataDTO() {
    }

    public TrendDataDTO(String date, Double hours) {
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
