package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.dto.GetSelectedQuestionsResponse;
import org.office.starter.dto.SaveSelectedQuestionsRequest;
import org.office.starter.dto.SaveSelectedQuestionsResponse;
import org.office.starter.entity.Exam;
import org.office.starter.entity.ExamQuestionBank;
import org.office.starter.entity.ExamSection;
import org.office.starter.service.ExamService;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * 试卷管理控制器（管理员端）
 */
@RestController
@RequestMapping("/exams")
public class ExamController {

    private final ExamService examService;

    public ExamController(ExamService examService) {
        this.examService = examService;
    }

    /**
     * 创建或更新试卷（第一步：基础信息配置）
     * POST /exams/save
     * 带id为更新，不带id为新增
     */
    @PostMapping("/save")
    public ApiResponse<Exam> saveExam(@RequestBody Exam exam, 
                                       @RequestHeader(value = "X-Operator-Id", required = false) Long operatorId) {
        try {
            Exam result = examService.saveExam(exam, operatorId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "保存试卷失败: " + e.getMessage());
        }
    }

    /**
     * 配置试卷题库（第二步：题库选择）
     * POST /exams/{id}/question-banks
     */
    @PostMapping("/{id}/question-banks")
    public ApiResponse<Void> configureQuestionBanks(@PathVariable Integer id,
                                                     @RequestBody List<ExamQuestionBank> questionBanks,
                                                     @RequestHeader(value = "X-Operator-Id", required = false) Long operatorId) {
        try {
            examService.configureQuestionBanks(id, questionBanks, operatorId);
            return ApiResponse.success();
        } catch (Exception e) {
            return ApiResponse.error(500, "配置题库失败: " + e.getMessage());
        }
    }

    /**
     * 配置试卷模块和规则（第三步：题目与考试规则细化）
     * POST /exams/{id}/sections
     */
    @PostMapping("/{id}/sections")
    public ApiResponse<Void> configureSections(@PathVariable Integer id,
                                                @RequestBody List<ExamSection> sections,
                                                @RequestHeader(value = "X-Operator-Id", required = false) Long operatorId) {
        try {
            examService.configureSectionsAndRules(id, sections, operatorId);
            return ApiResponse.success();
        } catch (Exception e) {
            return ApiResponse.error(500, "配置模块失败: " + e.getMessage());
        }
    }

    /**
     * 发布试卷（第四步：生命周期状态管理）
     * POST /exams/{id}/publish
     */
    @PostMapping("/{id}/publish")
    public ApiResponse<Exam> publishExam(@PathVariable Integer id,
                                         @RequestParam(required = false) String reason,
                                         @RequestHeader(value = "X-Operator-Id", required = false) Long operatorId) {
        try {
            Exam result = examService.publishExam(id, operatorId, reason);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "发布试卷失败: " + e.getMessage());
        }
    }

    /**
     * 下架试卷
     * POST /exams/{id}/take-down
     */
    @PostMapping("/{id}/take-down")
    public ApiResponse<Exam> takeDownExam(@PathVariable Integer id,
                                           @RequestParam(required = false) String reason,
                                           @RequestHeader(value = "X-Operator-Id", required = false) Long operatorId) {
        try {
            Exam result = examService.takeDownExam(id, operatorId, reason);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "下架试卷失败: " + e.getMessage());
        }
    }

    /**
     * 查询试卷详情
     * GET /exams/{id}
     */
    @GetMapping("/{id}")
    public ApiResponse<Exam> getExam(@PathVariable Integer id) {
        try {
            Exam result = examService.getExamById(id);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "查询试卷失败: " + e.getMessage());
        }
    }

    /**
     * 查询试卷列表（权限过滤）
     * GET /exams?enterpriseId=xxx
     */
    @GetMapping
    public ApiResponse<List<Exam>> getExams(@RequestParam(required = false) Long enterpriseId,
                                            @RequestHeader(value = "X-Operator-Id", required = false) Long operatorId) {
        try {
            List<Exam> result = examService.getExamsByEnterpriseId(enterpriseId, operatorId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "查询试卷列表失败: " + e.getMessage());
        }
    }

    /**
     * 查询可选题库范围（根据关联形态和权限）
     * GET /exams/{id}/available-question-banks
     */
    @GetMapping("/{id}/available-question-banks")
    public ApiResponse<List<Integer>> getAvailableQuestionBanks(@PathVariable Integer id,
                                                                 @RequestHeader(value = "X-Operator-Id", required = false) Long operatorId) {
        try {
            Exam exam = examService.getExamById(id);
            List<Integer> result = examService.getAvailableQuestionBankIds(
                    exam.getCourseChapterId(), exam.getEnterpriseId(), operatorId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "查询可选题库失败: " + e.getMessage());
        }
    }

    /**
     * 使用模板创建试卷
     * POST /exams/from-template/{templateId}
     */
    @PostMapping("/from-template/{templateId}")
    public ApiResponse<Exam> createExamFromTemplate(@PathVariable Integer templateId,
                                                     @RequestHeader(value = "X-Operator-Id", required = false) Long operatorId) {
        try {
            Exam result = examService.createExamFromTemplate(templateId, operatorId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "使用模板创建试卷失败: " + e.getMessage());
        }
    }

    /**
     * 保存选中题目（固定题模式：临时保存选中的题目）
     * POST /exams/{id}/selected-questions
     */
    @PostMapping("/{id}/selected-questions")
    public ApiResponse<SaveSelectedQuestionsResponse> saveSelectedQuestions(
            @PathVariable Integer id,
            @RequestBody SaveSelectedQuestionsRequest request,
            @RequestHeader(value = "X-Operator-Id", required = false) Long operatorId) {
        try {
            examService.saveSelectedQuestions(id, request.getQuestionIds(), 
                    request.getQuestionScores(), operatorId);
            
            // 返回成功响应
            SaveSelectedQuestionsResponse response = new SaveSelectedQuestionsResponse(
                    id,
                    request.getQuestionIds() != null ? request.getQuestionIds().size() : 0,
                    LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"))
            );
            return ApiResponse.success(response);
        } catch (org.springframework.web.server.ResponseStatusException e) {
            return ApiResponse.error(e.getStatusCode().value(), e.getReason());
        } catch (Exception e) {
            return ApiResponse.error(500, "保存选中题目失败: " + e.getMessage());
        }
    }

    /**
     * 查询选中题目列表（固定题模式：获取已保存的选中题目）
     * GET /exams/{id}/selected-questions
     */
    @GetMapping("/{id}/selected-questions")
    public ApiResponse<GetSelectedQuestionsResponse> getSelectedQuestions(@PathVariable Integer id) {
        try {
            GetSelectedQuestionsResponse result = examService.getSelectedQuestions(id);
            return ApiResponse.success(result);
        } catch (org.springframework.web.server.ResponseStatusException e) {
            return ApiResponse.error(e.getStatusCode().value(), e.getReason());
        } catch (Exception e) {
            return ApiResponse.error(500, "查询选中题目失败: " + e.getMessage());
        }
    }
}

