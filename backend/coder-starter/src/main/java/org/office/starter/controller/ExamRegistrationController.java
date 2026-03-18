package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.entity.ExamRegistration;
import org.office.starter.service.ExamRegistrationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 考试报名控制器（考生端）
 */
@RestController
@RequestMapping("/exam-registrations")
public class ExamRegistrationController {

    private final ExamRegistrationService examRegistrationService;

    public ExamRegistrationController(ExamRegistrationService examRegistrationService) {
        this.examRegistrationService = examRegistrationService;
    }

    /**
     * 报名考试（准入校验）
     * POST /exam-registrations
     */
    @PostMapping
    public ApiResponse<ExamRegistration> register(@RequestParam Integer examId,
                                                   @RequestHeader(value = "X-User-Id", required = false) Integer userId) {
        try {
            if (userId == null) {
                return ApiResponse.error(400, "缺少用户ID，请提供X-User-Id请求头");
            }
            ExamRegistration result = examRegistrationService.register(userId, examId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "报名失败: " + e.getMessage());
        }
    }

    /**
     * 付费报名
     * POST /exam-registrations/pay
     */
    @PostMapping("/pay")
    public ApiResponse<ExamRegistration> payAndRegister(@RequestParam Integer examId,
                                                         @RequestParam String paymentOrderNo,
                                                         @RequestHeader(value = "X-User-Id", required = false) Integer userId) {
        try {
            if (userId == null) {
                return ApiResponse.error(400, "缺少用户ID，请提供X-User-Id请求头");
            }
            ExamRegistration result = examRegistrationService.payAndRegister(userId, examId, paymentOrderNo);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "付费报名失败: " + e.getMessage());
        }
    }

    /**
     * 校验用户是否可以参加考试（付费/次数/有效期）
     * GET /exam-registrations/check?examId=xxx
     */
    @GetMapping("/check")
    public ApiResponse<Boolean> canTakeExam(@RequestParam Integer examId,
                                             @RequestHeader(value = "X-User-Id", required = false) Integer userId) {
        try {
            if (userId == null) {
                return ApiResponse.error(400, "缺少用户ID，请提供X-User-Id请求头");
            }
            boolean canTake = examRegistrationService.canUserTakeExam(userId, examId);
            return ApiResponse.success(canTake);
        } catch (Exception e) {
            return ApiResponse.error(500, "校验失败: " + e.getMessage());
        }
    }

    /**
     * 查询用户报名记录
     * GET /exam-registrations?examId=xxx
     */
    @GetMapping
    public ApiResponse<List<ExamRegistration>> getUserRegistrations(@RequestParam(required = false) Integer examId,
                                                                    @RequestHeader(value = "X-User-Id", required = false) Integer userId) {
        try {
            if (userId == null) {
                return ApiResponse.error(400, "缺少用户ID，请提供X-User-Id请求头");
            }
            List<ExamRegistration> result;
            if (examId != null) {
                ExamRegistration registration = examRegistrationService.getUserRegistration(userId, examId);
                result = registration != null ? List.of(registration) : List.of();
            } else {
                result = examRegistrationService.getUserRegistrations(userId);
            }
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "查询报名记录失败: " + e.getMessage());
        }
    }
}

