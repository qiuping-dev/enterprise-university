package org.office.starter.dto.aiClassroom;

/**
 * 学习统计概览DTO
 */
public class DashboardStatsDTO {
    /**
     * 累计学习时长（小时）
     */
    private Double totalHours;
    
    /**
     * 已完成课程数
     */
    private Integer coursesCompleted;
    
    /**
     * 进行中课程数
     */
    private Integer coursesInProgress;
    
    /**
     * 成就徽章数（暂时返回0，后续实现）
     */
    private Integer achievements;

    public DashboardStatsDTO() {
        this.totalHours = 0.0;
        this.coursesCompleted = 0;
        this.coursesInProgress = 0;
        this.achievements = 0;
    }

    public DashboardStatsDTO(Double totalHours, Integer coursesCompleted, Integer coursesInProgress, Integer achievements) {
        this.totalHours = totalHours;
        this.coursesCompleted = coursesCompleted;
        this.coursesInProgress = coursesInProgress;
        this.achievements = achievements;
    }

    public Double getTotalHours() {
        return totalHours;
    }

    public void setTotalHours(Double totalHours) {
        this.totalHours = totalHours;
    }

    public Integer getCoursesCompleted() {
        return coursesCompleted;
    }

    public void setCoursesCompleted(Integer coursesCompleted) {
        this.coursesCompleted = coursesCompleted;
    }

    public Integer getCoursesInProgress() {
        return coursesInProgress;
    }

    public void setCoursesInProgress(Integer coursesInProgress) {
        this.coursesInProgress = coursesInProgress;
    }

    public Integer getAchievements() {
        return achievements;
    }

    public void setAchievements(Integer achievements) {
        this.achievements = achievements;
    }
}
