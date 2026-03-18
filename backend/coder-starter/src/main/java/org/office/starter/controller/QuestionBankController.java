package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.entity.QuestionBank;
import org.office.starter.service.QuestionBankService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 题库控制器
 */
@RestController
@RequestMapping("/question-banks")
public class QuestionBankController {

    private final QuestionBankService questionBankService;

    public QuestionBankController(QuestionBankService questionBankService) {
        this.questionBankService = questionBankService;
    }

    /**
     * 创建或更新题库（带id为更新，不带id为新增）
     * POST /api/question-banks/save
     * Body: {
     *   "id": 1,                    // 可选：题库ID（更新时必填）
     *   "courseChapterId": 1,       // 必填：课程章节ID
     *   "name": "题库名称",          // 必填：题库名称
     *   "description": "题库描述"    // 可选：题库描述
     * }
     */
    @PostMapping("/save")
    public ApiResponse<QuestionBank> saveQuestionBank(@RequestBody QuestionBank questionBank) {
        try {
            QuestionBank result = questionBankService.saveQuestionBank(questionBank);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "保存题库失败: " + e.getMessage());
        }
    }

    /**
     * 根据ID查询题库
     * GET /api/question-banks/{id}
     */
    @GetMapping("/{id}")
    public ApiResponse<QuestionBank> getQuestionBank(@PathVariable Long id) {
        try {
            QuestionBank result = questionBankService.getQuestionBankById(id);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "查询题库失败: " + e.getMessage());
        }
    }

    /**
     * 根据课程章节ID查询所有题库
     * GET /api/question-banks?courseChapterId=1&keyword=关键词
     * 参数说明：
     *   courseChapterId: 课程章节ID（必填）
     *   keyword: 搜索关键词（可选），支持题库名称的模糊搜索
     */
    @GetMapping
    public ApiResponse<List<QuestionBank>> getQuestionBanks(@RequestParam(required = false) Long courseChapterId,
                                                             @RequestParam(required = false) String keyword) {
        try {
            // 验证必填参数
            if (courseChapterId == null) {
                return ApiResponse.error(400, "courseChapterId参数不能为空");
            }
            
            List<QuestionBank> result;
            if (keyword != null && !keyword.trim().isEmpty()) {
                result = questionBankService.searchQuestionBanksByChapterId(courseChapterId, keyword);
            } else {
                result = questionBankService.getQuestionBanksByChapterId(courseChapterId);
            }
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "查询题库失败: " + e.getMessage());
        }
    }

    /**
     * 删除题库（级联删除所有题目）
     * DELETE /api/question-banks/{id}
     */
    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteQuestionBank(@PathVariable Long id) {
        try {
            questionBankService.deleteQuestionBank(id);
            return ApiResponse.success();
        } catch (Exception e) {
            return ApiResponse.error(500, "删除题库失败: " + e.getMessage());
        }
    }
}

