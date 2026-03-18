package org.office.starter.service;

import org.office.starter.dto.aiClassroom.AnalyticsOverviewDTO;
import org.office.starter.dto.aiClassroom.CourseProgressDTO;
import org.office.starter.dto.aiClassroom.DashboardStatsDTO;
import org.office.starter.dto.aiClassroom.GradeDTO;
import org.office.starter.dto.aiClassroom.StudyHoursDTO;
import org.office.starter.dto.aiClassroom.SuggestionDTO;

import java.time.LocalDate;
import java.util.List;

/**
 * AI教室服务接口
 */
public interface AIClassroomService {
    
    /**
     * 获取学习统计概览
     * 
     * @param userId 用户ID
     * @return 学习统计概览
     */
    DashboardStatsDTO getDashboardStats(Long userId);
    
    /**
     * 获取课程进度列表
     * 
     * @param userId 用户ID
     * @param page 页码（从1开始）
     * @param pageSize 每页大小
     * @param status 筛选状态：all=全部，in-progress=进行中，completed=已完成
     * @return 课程进度列表
     */
    List<CourseProgressDTO> getCourseProgressList(Long userId, Integer page, Integer pageSize, String status);
    
    /**
     * 获取学习时长统计
     * 
     * @param userId 用户ID
     * @param startDate 开始日期（可选）
     * @param endDate 结束日期（可选）
     * @param period 预设时间段：week=本周，month=本月，year=本年，custom=自定义
     * @return 学习时长统计
     */
    StudyHoursDTO getStudyHours(Long userId, LocalDate startDate, LocalDate endDate, String period);
    
    /**
     * 获取学习数据分析
     * 
     * @param userId 用户ID
     * @return 学习数据分析概览
     */
    AnalyticsOverviewDTO getAnalyticsOverview(Long userId);
    
    /**
     * 获取各科成绩
     * 
     * @param userId 用户ID
     * @return 各科成绩列表
     */
    List<GradeDTO> getGrades(Long userId);
    
    /**
     * 获取学习建议
     * 
     * @param userId 用户ID
     * @return 学习建议列表
     */
    List<SuggestionDTO> getSuggestions(Long userId);
}
