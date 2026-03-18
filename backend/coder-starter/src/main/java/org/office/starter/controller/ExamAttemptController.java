package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.entity.ExamAttempt;
import org.office.starter.service.ExamAttemptService;
import org.office.starter.service.ExamRegistrationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 考试记录控制器（考生端）
 */
@RestController
@RequestMapping("/exam-attempts")
public class ExamAttemptController {

    private final ExamAttemptService examAttemptService;
    private final ExamRegistrationService examRegistrationService;

    public ExamAttemptController(ExamAttemptService examAttemptService,
                                 ExamRegistrationService examRegistrationService) {
        this.examAttemptService = examAttemptService;
        this.examRegistrationService = examRegistrationService;
    }

    /**
     * 开始考试（准入校验通过后）
     * POST /exam-attempts/start
     */
    @PostMapping("/start")
    public ApiResponse<ExamAttempt> startExam(@RequestParam Integer examId,
                                               @RequestHeader(value = "X-User-Id", required = false) Integer userId) {
        try {
            if (userId == null) {
                return ApiResponse.error(400, "缺少用户ID，请提供X-User-Id请求头");
            }
            // 准入校验
            if (!examRegistrationService.canUserTakeExam(userId, examId)) {
                return ApiResponse.error(403, "您没有权限参加此考试，请先报名或付费");
            }
            
            ExamAttempt result = examAttemptService.startExam(userId, examId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "开始考试失败: " + e.getMessage());
        }
    }

    /**
     * 恢复考试（15分钟内）
     * POST /exam-attempts/{attemptId}/resume
     */
    @PostMapping("/{attemptId}/resume")
    public ApiResponse<ExamAttempt> resumeExam(@PathVariable Long attemptId,
                                                @RequestHeader(value = "X-User-Id", required = false) Integer userId) {
        try {
            if (userId == null) {
                return ApiResponse.error(400, "缺少用户ID，请提供X-User-Id请求头");
            }
            ExamAttempt result = examAttemptService.resumeExam(userId, attemptId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "恢复考试失败: " + e.getMessage());
        }
    }

    /**
     * 提交答案
     * POST /exam-attempts/{attemptId}/answers
     */
    @PostMapping("/{attemptId}/answers")
    public ApiResponse<Void> submitAnswer(@PathVariable Long attemptId,
                                          @RequestBody Map<Integer, Object> answers,
                                          @RequestHeader(value = "X-User-Id", required = false) Integer userId) {
        try {
            // 提交答案时用户ID可选，因为可以从attemptId中获取
            examAttemptService.submitAnswer(attemptId, answers);
            return ApiResponse.success();
        } catch (Exception e) {
            return ApiResponse.error(500, "提交答案失败: " + e.getMessage());
        }
    }

    /**
     * 交卷（自动评分）
     * POST /exam-attempts/{attemptId}/submit
     */
    @PostMapping("/{attemptId}/submit")
    public ApiResponse<ExamAttempt> submitExam(@PathVariable Long attemptId,
                                               @RequestHeader(value = "X-User-Id", required = false) Integer userId) {
        try {
            // 交卷时用户ID可选，因为可以从attemptId中获取
            ExamAttempt result = examAttemptService.submitExam(attemptId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "交卷失败: " + e.getMessage());
        }
    }

    /**
     * 记录切屏行为
     * POST /exam-attempts/{attemptId}/screen-switch
     */
    @PostMapping("/{attemptId}/screen-switch")
    public ApiResponse<Void> recordScreenSwitch(@PathVariable Long attemptId,
                                                @RequestParam Integer durationSeconds) {
        try {
            examAttemptService.recordScreenSwitch(attemptId, durationSeconds);
            // 检查是否作弊
            examAttemptService.checkCheatingBehavior(attemptId);
            return ApiResponse.success();
        } catch (Exception e) {
            return ApiResponse.error(500, "记录切屏失败: " + e.getMessage());
        }
    }

    /**
     * 记录摄像头抓拍
     * POST /exam-attempts/{attemptId}/camera-snapshot
     */
    @PostMapping("/{attemptId}/camera-snapshot")
    public ApiResponse<Void> recordCameraSnapshot(@PathVariable Long attemptId,
                                                   @RequestParam String imageUrl) {
        try {
            examAttemptService.recordCameraSnapshot(attemptId, imageUrl);
            return ApiResponse.success();
        } catch (Exception e) {
            return ApiResponse.error(500, "记录抓拍失败: " + e.getMessage());
        }
    }

    /**
     * 查询用户考试记录
     * GET /exam-attempts?examId=xxx
     */
    @GetMapping
    public ApiResponse<List<ExamAttempt>> getUserAttempts(@RequestParam(required = false) Integer examId,
                                                           @RequestHeader(value = "X-User-Id", required = false) Integer userId) {
        try {
            if (userId == null) {
                return ApiResponse.error(400, "缺少用户ID，请提供X-User-Id请求头");
            }
            List<ExamAttempt> result = examAttemptService.getUserAttempts(userId, examId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "查询考试记录失败: " + e.getMessage());
        }
    }

    /**
     * 查询考试记录详情（含错题解析）
     * GET /exam-attempts/{attemptId}
     */
    @GetMapping("/{attemptId}")
    public ApiResponse<ExamAttempt> getAttempt(@PathVariable Long attemptId,
                                               @RequestHeader(value = "X-User-Id", required = false) Integer userId) {
        try {
            // 查询考试记录时用户ID可选，因为可以从attemptId中获取
            ExamAttempt result = examAttemptService.getAttemptById(attemptId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "查询考试记录失败: " + e.getMessage());
        }
    }

    /**
     * 申诉
     * POST /exam-attempts/{attemptId}/appeal
     */
    @PostMapping("/{attemptId}/appeal")
    public ApiResponse<ExamAttempt> appeal(@PathVariable Long attemptId,
                                           @RequestParam String reason,
                                           @RequestHeader(value = "X-User-Id", required = false) Integer userId) {
        try {
            // 申诉时用户ID可选，因为可以从attemptId中获取
            ExamAttempt result = examAttemptService.appeal(attemptId, reason);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "申诉失败: " + e.getMessage());
        }
    }
}

