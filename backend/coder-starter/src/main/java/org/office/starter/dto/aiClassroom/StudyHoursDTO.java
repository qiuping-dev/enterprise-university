package org.office.starter.dto.aiClassroom;

import java.util.List;

/**
 * 学习时长统计DTO
 */
public class StudyHoursDTO {
    /**
     * 总学习时长（小时）
     */
    private Double totalHours;
    
    /**
     * 每日/每周/每月数据
     */
    private List<DailyStudyData> dailyData;

    public StudyHoursDTO() {
    }

    public StudyHoursDTO(Double totalHours, List<DailyStudyData> dailyData) {
        this.totalHours = totalHours;
        this.dailyData = dailyData;
    }

    public Double getTotalHours() {
        return totalHours;
    }

    public void setTotalHours(Double totalHours) {
        this.totalHours = totalHours;
    }

    public List<DailyStudyData> getDailyData() {
        return dailyData;
    }

    public void setDailyData(List<DailyStudyData> dailyData) {
        this.dailyData = dailyData;
    }

    /**
     * 每日学习数据
     */
    public static class DailyStudyData {
        /**
         * 日期（格式：YYYY-MM-DD 或 YYYY-MM 或 第X周）
         */
        private String date;
        
        /**
         * 日期显示名称（如：周一、第1周、1月）
         */
        private String day;
        
        /**
         * 学习时长（小时）
         */
        private Double hours;

        public DailyStudyData() {
        }

        public DailyStudyData(String date, String day, Double hours) {
            this.date = date;
            this.day = day;
            this.hours = hours;
        }

        public String getDate() {
            return date;
        }

        public void setDate(String date) {
            this.date = date;
        }

        public String getDay() {
            return day;
        }

        public void setDay(String day) {
            this.day = day;
        }

        public Double getHours() {
            return hours;
        }

        public void setHours(Double hours) {
            this.hours = hours;
        }
    }
}
