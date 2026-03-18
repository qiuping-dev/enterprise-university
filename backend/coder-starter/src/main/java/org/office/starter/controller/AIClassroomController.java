package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.dto.aiClassroom.AnalyticsOverviewDTO;
import org.office.starter.dto.aiClassroom.CourseProgressDTO;
import org.office.starter.dto.aiClassroom.DashboardStatsDTO;
import org.office.starter.dto.aiClassroom.GradeDTO;
import org.office.starter.dto.aiClassroom.StudyHoursDTO;
import org.office.starter.dto.aiClassroom.SuggestionDTO;
import org.office.starter.service.AIClassroomService;
import org.office.starter.util.TokenUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDate;
import java.util.List;

/**
 * AI教室控制器
 */
@RestController
@RequestMapping("/ai-classroom")
public class AIClassroomController {
    
    private static final Logger logger = LoggerFactory.getLogger(AIClassroomController.class);
    
    private final AIClassroomService aiClassroomService;
    private final TokenUtil tokenUtil;
    
    public AIClassroomController(AIClassroomService aiClassroomService, TokenUtil tokenUtil) {
        this.aiClassroomService = aiClassroomService;
        this.tokenUtil = tokenUtil;
    }
    
    /**
     * 获取学习统计概览
     * GET /api/ai-classroom/dashboard/stats
     */
    @GetMapping("/dashboard/stats")
    public ApiResponse<DashboardStatsDTO> getDashboardStats(HttpServletRequest request) {
        try {
            Long userId = tokenUtil.getUserId(request);
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            DashboardStatsDTO stats = aiClassroomService.getDashboardStats(userId);
            return ApiResponse.success(stats);
        } catch (Exception e) {
            logger.error("获取学习统计概览失败", e);
            return ApiResponse.error(500, "获取学习统计概览失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取课程进度列表
     * GET /api/ai-classroom/dashboard/courses
     */
    @GetMapping("/dashboard/courses")
    public ApiResponse<PageResponse<CourseProgressDTO>> getCourseProgressList(
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @RequestParam(required = false, defaultValue = "all") String status,
            HttpServletRequest request) {
        try {
            Long userId = tokenUtil.getUserId(request);
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            List<CourseProgressDTO> courses = aiClassroomService.getCourseProgressList(userId, page, pageSize, status);
            
            // 为了返回总数，需要查询所有符合条件的课程（不分页）
            List<CourseProgressDTO> allCourses = aiClassroomService.getCourseProgressList(userId, 1, Integer.MAX_VALUE, status);
            long total = allCourses.size();
            
            PageResponse<CourseProgressDTO> pageResponse = new PageResponse<>(
                    total,
                    page,
                    pageSize,
                    courses
            );
            
            return ApiResponse.success(pageResponse);
        } catch (Exception e) {
            logger.error("获取课程进度列表失败", e);
            return ApiResponse.error(500, "获取课程进度列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取学习时长统计
     * GET /api/ai-classroom/dashboard/study-hours
     */
    @GetMapping("/dashboard/study-hours")
    public ApiResponse<StudyHoursDTO> getStudyHours(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false, defaultValue = "week") String period,
            HttpServletRequest request) {
        try {
            Long userId = tokenUtil.getUserId(request);
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            StudyHoursDTO studyHours = aiClassroomService.getStudyHours(userId, startDate, endDate, period);
            return ApiResponse.success(studyHours);
        } catch (Exception e) {
            logger.error("获取学习时长统计失败", e);
            return ApiResponse.error(500, "获取学习时长统计失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取学习数据分析
     * GET /api/ai-classroom/analytics/overview
     */
    @GetMapping("/analytics/overview")
    public ApiResponse<AnalyticsOverviewDTO> getAnalyticsOverview(HttpServletRequest request) {
        try {
            Long userId = tokenUtil.getUserId(request);
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            AnalyticsOverviewDTO overview = aiClassroomService.getAnalyticsOverview(userId);
            return ApiResponse.success(overview);
        } catch (Exception e) {
            logger.error("获取学习数据分析失败", e);
            return ApiResponse.error(500, "获取学习数据分析失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取各科成绩
     * GET /api/ai-classroom/analytics/grades
     */
    @GetMapping("/analytics/grades")
    public ApiResponse<List<GradeDTO>> getGrades(HttpServletRequest request) {
        try {
            Long userId = tokenUtil.getUserId(request);
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            List<GradeDTO> grades = aiClassroomService.getGrades(userId);
            return ApiResponse.success(grades);
        } catch (Exception e) {
            logger.error("获取各科成绩失败", e);
            return ApiResponse.error(500, "获取各科成绩失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取学习建议
     * GET /api/ai-classroom/analytics/suggestions
     */
    @GetMapping("/analytics/suggestions")
    public ApiResponse<List<SuggestionDTO>> getSuggestions(HttpServletRequest request) {
        try {
            Long userId = tokenUtil.getUserId(request);
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            List<SuggestionDTO> suggestions = aiClassroomService.getSuggestions(userId);
            return ApiResponse.success(suggestions);
        } catch (Exception e) {
            logger.error("获取学习建议失败", e);
            return ApiResponse.error(500, "获取学习建议失败: " + e.getMessage());
        }
    }
}
