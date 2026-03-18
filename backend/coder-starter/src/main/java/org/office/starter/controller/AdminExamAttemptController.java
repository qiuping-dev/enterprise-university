package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.entity.ExamAttempt;
import org.office.starter.service.ExamAttemptService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

/**
 * 管理员端考试记录控制器
 */
@RestController
@RequestMapping("/admin/exam-attempts")
public class AdminExamAttemptController {

    private final ExamAttemptService examAttemptService;

    public AdminExamAttemptController(ExamAttemptService examAttemptService) {
        this.examAttemptService = examAttemptService;
    }

    /**
     * 管理员查询考试记录列表
     * GET /admin/exam-attempts
     */
    @GetMapping
    public ApiResponse<Page<ExamAttempt>> getExamAttempts(
            @RequestParam(required = false) Integer examId,
            @RequestParam(required = false) Integer userId,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) Integer appealStatus,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestHeader(value = "X-Operator-Id", required = false) Long operatorId) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<ExamAttempt> result = examAttemptService.getAdminExamAttempts(
                    examId, userId, status, appealStatus, startDate, endDate, pageable, operatorId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "查询考试记录失败: " + e.getMessage());
        }
    }

    /**
     * 管理员查看考试记录详情
     * GET /admin/exam-attempts/{attemptId}
     */
    @GetMapping("/{attemptId}")
    public ApiResponse<ExamAttempt> getExamAttemptDetail(
            @PathVariable Long attemptId,
            @RequestHeader(value = "X-Operator-Id", required = false) Long operatorId) {
        try {
            ExamAttempt result = examAttemptService.getAdminExamAttemptDetail(attemptId, operatorId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "查询考试记录详情失败: " + e.getMessage());
        }
    }

    /**
     * 管理员手动调整分数
     * POST /admin/exam-attempts/{attemptId}/adjust-score
     */
    @PostMapping("/{attemptId}/adjust-score")
    public ApiResponse<ExamAttempt> adjustScore(
            @PathVariable Long attemptId,
            @RequestBody Map<String, Object> request,
            @RequestHeader(value = "X-Operator-Id", required = false) Long operatorId) {
        try {
            BigDecimal newScore = new BigDecimal(request.get("newScore").toString());
            String reason = request.getOrDefault("reason", "").toString();
            ExamAttempt result = examAttemptService.adjustScore(attemptId, newScore, reason, operatorId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "调整分数失败: " + e.getMessage());
        }
    }

    /**
     * 管理员处理申诉
     * POST /admin/exam-attempts/{attemptId}/handle-appeal
     */
    @PostMapping("/{attemptId}/handle-appeal")
    public ApiResponse<ExamAttempt> handleAppeal(
            @PathVariable Long attemptId,
            @RequestBody Map<String, Object> request,
            @RequestHeader(value = "X-Operator-Id", required = false) Long operatorId) {
        try {
            String action = request.get("action").toString(); // "approve" or "reject"
            String comment = request.getOrDefault("comment", "").toString();
            ExamAttempt result = examAttemptService.handleAppeal(attemptId, action, comment, operatorId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "处理申诉失败: " + e.getMessage());
        }
    }

    /**
     * 管理员查询申诉列表
     * GET /admin/exam-attempts/appeals
     */
    @GetMapping("/appeals")
    public ApiResponse<Page<ExamAttempt>> getAppeals(
            @RequestParam(required = false) Integer status, // 1=申诉中, 2=申诉通过, 3=申诉驳回
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestHeader(value = "X-Operator-Id", required = false) Long operatorId) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<ExamAttempt> result = examAttemptService.getAppeals(status, pageable, operatorId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "查询申诉列表失败: " + e.getMessage());
        }
    }

    /**
     * 评分统计
     * GET /admin/exams/{examId}/statistics
     */
    @GetMapping("/statistics/{examId}")
    public ApiResponse<Map<String, Object>> getStatistics(
            @PathVariable Integer examId,
            @RequestHeader(value = "X-Operator-Id", required = false) Long operatorId) {
        try {
            Map<String, Object> result = examAttemptService.getExamStatistics(examId, operatorId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "查询统计信息失败: " + e.getMessage());
        }
    }
}

