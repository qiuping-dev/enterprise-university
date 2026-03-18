package org.office.starter.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.dto.*;
import org.office.starter.service.TeacherAIClassroomService;
import org.office.starter.util.TokenUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.*;

/**
 * 教师AI教室控制器
 */
@RestController
@RequestMapping("/ai-classroom")
public class TeacherAIClassroomController {

    private static final Logger logger = LoggerFactory.getLogger(TeacherAIClassroomController.class);

    private final TeacherAIClassroomService teacherAIClassroomService;
    private final TokenUtil tokenUtil;

    public TeacherAIClassroomController(
            TeacherAIClassroomService teacherAIClassroomService,
            TokenUtil tokenUtil) {
        this.teacherAIClassroomService = teacherAIClassroomService;
        this.tokenUtil = tokenUtil;
    }

    /**
     * 获取学生列表
     * GET /api/ai-classroom/teacher/students
     */
    @GetMapping("/teacher/students")
    public ApiResponse<PageResponse<StudentDTO>> getStudents(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) Long enterpriseId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String status,
            HttpServletRequest request) {

        try {
            Long userId = tokenUtil.getUserId(request);
            if (userId == null) {
                logger.warn("未登录用户尝试访问学生列表");
                return ApiResponse.error(401, "未登录");
            }

            PageResponse<StudentDTO> result = teacherAIClassroomService
                    .getStudents(userId, page, pageSize, enterpriseId, keyword, status);

            return ApiResponse.success(result);
        } catch (Exception e) {
            logger.error("获取学生列表失败", e);
            return ApiResponse.error(500, "获取学生列表失败: " + e.getMessage());
        }
    }

    /**
     * 获取学生详情
     * GET /api/ai-classroom/teacher/students/{studentId}
     */
    @GetMapping("/teacher/students/{studentId}")
    public ApiResponse<StudentDetailDTO> getStudentDetail(
            @PathVariable Long studentId,
            HttpServletRequest request) {

        try {
            Long userId = tokenUtil.getUserId(request);
            if (userId == null) {
                return ApiResponse.error(401, "未登录");
            }

            StudentDetailDTO detail = teacherAIClassroomService
                    .getStudentDetail(userId, studentId);

            return ApiResponse.success(detail);
        } catch (Exception e) {
            logger.error("获取学生详情失败 - studentId: {}", studentId, e);
            return ApiResponse.error(500, "获取学生详情失败: " + e.getMessage());
        }
    }

    /**
     * 获取仪表盘统计数据
     * GET /api/ai-classroom/teacher/dashboard/stats
     */
    @GetMapping("/teacher/dashboard/stats")
    public ApiResponse<TeacherDashboardStatsDTO> getDashboardStats(
            @RequestParam(required = false) Long enterpriseId,
            @RequestParam(defaultValue = "week") String timePeriod,
            HttpServletRequest request) {

        try {
            Long userId = tokenUtil.getUserId(request);
            if (userId == null) {
                return ApiResponse.error(401, "未登录");
            }

            TeacherDashboardStatsDTO stats = teacherAIClassroomService
                    .getDashboardStats(userId, enterpriseId, timePeriod);

            return ApiResponse.success(stats);
        } catch (Exception e) {
            logger.error("获取仪表盘统计数据失败", e);
            return ApiResponse.error(500, "获取统计数据失败: " + e.getMessage());
        }
    }

    /**
     * 获取学习分析数据
     * GET /api/ai-classroom/teacher/analytics/overview
     */
    @GetMapping("/teacher/analytics/overview")
    public ApiResponse<TeacherAnalyticsDTO> getAnalytics(
            @RequestParam(required = false) Long enterpriseId,
            @RequestParam(defaultValue = "week") String timePeriod,
            HttpServletRequest request) {

        try {
            Long userId = tokenUtil.getUserId(request);
            if (userId == null) {
                return ApiResponse.error(401, "未登录");
            }

            TeacherAnalyticsDTO analytics = teacherAIClassroomService
                    .getAnalytics(userId, enterpriseId, timePeriod);

            return ApiResponse.success(analytics);
        } catch (Exception e) {
            logger.error("获取学习分析数据失败", e);
            return ApiResponse.error(500, "获取分析数据失败: " + e.getMessage());
        }
    }

    /**
     * 获取学生考试情况
     * GET /api/ai-classroom/teacher/assessment/students
     */
    @GetMapping("/teacher/assessment/students")
    public ApiResponse<PageResponse<StudentAssessmentDTO>> getStudentAssessments(
            @RequestParam(required = false) Long enterpriseId,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer pageSize,
            HttpServletRequest request) {

        try {
            Long userId = tokenUtil.getUserId(request);
            if (userId == null) {
                return ApiResponse.error(401, "未登录");
            }

            PageResponse<StudentAssessmentDTO> result = teacherAIClassroomService
                    .getStudentAssessments(userId, enterpriseId, page, pageSize);

            return ApiResponse.success(result);
        } catch (Exception e) {
            logger.error("获取学生考试情况失败", e);
            return ApiResponse.error(500, "获取考试情况失败: " + e.getMessage());
        }
    }

    /**
     * 历史完成状态回填（教师授权企业范围内）
     * POST /api/ai-classroom/teacher/analytics/backfill-completion
     */
    @PostMapping("/teacher/analytics/backfill-completion")
    public ApiResponse<Integer> backfillCompletion(
            @RequestParam(required = false) Long enterpriseId,
            @RequestParam(required = false) Double threshold,
            @RequestParam(required = false, defaultValue = "false") Boolean dryRun,
            HttpServletRequest request) {
        try {
            Long userId = tokenUtil.getUserId(request);
            if (userId == null) {
                return ApiResponse.error(401, "未登录");
            }
            int updated = teacherAIClassroomService.backfillCompletedUserCourses(userId, enterpriseId, threshold, dryRun);
            return ApiResponse.success(updated);
        } catch (Exception e) {
            logger.error("历史完成状态回填失败", e);
            return ApiResponse.error(500, "回填失败: " + e.getMessage());
        }
    }
}
