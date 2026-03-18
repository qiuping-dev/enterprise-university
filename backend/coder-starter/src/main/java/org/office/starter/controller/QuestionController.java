package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.dto.QuestionResponse;
import org.office.starter.entity.Question;
import org.office.starter.service.QuestionService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

/**
 * 题目控制器
 */
@RestController
@RequestMapping("/questions")
public class QuestionController {

    private final QuestionService questionService;

    public QuestionController(QuestionService questionService) {
        this.questionService = questionService;
    }

    /**
     * 创建或更新题目（带id为更新，不带id为新增）
     * POST /api/questions/save
     * Body: {
     *   "id": 1,                    // 可选：题目ID（更新时必填）
     *   "bankId": 1,                // 必填：所属题库ID
     *   "type": 0,                  // 必填：题型（0=单选, 1=多选, 2=判断, 3=填空, 4=简答题）
     *   "stem": "题干内容",          // 必填：题干
     *   "options": "[{...}]",       // 可选：选项（JSON格式字符串）
     *   "answerExplanation": "答案解析",  // 可选：答案解析
     *   "difficulty": 1,            // 可选：难度（0=简单, 1=中等, 2=困难），默认1
     *   "scoreDefault": 1,          // 可选：默认分值，默认1
     *   "tags": "[\"标签1\", \"标签2\"]"  // 可选：标签列表（JSON格式字符串）
     * }
     * 题型说明：0=单选, 1=多选, 2=判断, 3=填空, 4=简答题
     * 难度说明：0=简单, 1=中等, 2=困难
     */
    @PostMapping("/save")
    public ApiResponse<QuestionResponse> saveQuestion(@RequestBody Question question) {
        try {
            Question result = questionService.saveQuestion(question);
            return ApiResponse.success(new QuestionResponse(result));
        } catch (Exception e) {
            return ApiResponse.error(500, "保存题目失败: " + e.getMessage());
        }
    }

    /**
     * 根据ID查询题目
     * GET /api/questions/{id}
     */
    @GetMapping("/{id}")
    public ApiResponse<QuestionResponse> getQuestion(@PathVariable Long id) {
        try {
            Question result = questionService.getQuestionById(id);
            return ApiResponse.success(new QuestionResponse(result));
        } catch (Exception e) {
            return ApiResponse.error(500, "查询题目失败: " + e.getMessage());
        }
    }

    /**
     * 查询题目列表（多条件）
     * GET /api/questions?bankId=1&type=0&difficulty=1&keyword=关键词
     * 参数说明：
     *   bankId: 题库ID（必填）
     *   type: 题型（可选）：0=单选, 1=多选, 2=判断, 3=填空, 4=简答题
     *   difficulty: 难度（可选）：0=简单, 1=中等, 2=困难
     *   keyword: 搜索关键词（可选），支持题干的模糊搜索
     */
    @GetMapping
    public ApiResponse<List<QuestionResponse>> getQuestions(@RequestParam Long bankId,
                                                             @RequestParam(required = false) Integer type,
                                                             @RequestParam(required = false) Integer difficulty,
                                                             @RequestParam(required = false) String keyword) {
        try {
            List<Question> result;
            if (keyword != null && !keyword.trim().isEmpty()) {
                // 关键词搜索
                result = questionService.searchQuestionsByBankId(bankId, keyword);
            } else if (type != null && difficulty != null) {
                // 根据题型和难度查询
                result = questionService.getQuestionsByBankIdAndTypeAndDifficulty(bankId, type, difficulty);
            } else if (type != null) {
                // 根据题型查询
                result = questionService.getQuestionsByBankIdAndType(bankId, type);
            } else if (difficulty != null) {
                // 根据难度查询
                result = questionService.getQuestionsByBankIdAndDifficulty(bankId, difficulty);
            } else {
                // 查询所有题目
                result = questionService.getQuestionsByBankId(bankId);
            }
            // 转换为Response DTO
            List<QuestionResponse> responseList = result.stream()
                    .map(QuestionResponse::new)
                    .collect(Collectors.toList());
            return ApiResponse.success(responseList);
        } catch (Exception e) {
            return ApiResponse.error(500, "查询题目失败: " + e.getMessage());
        }
    }

    /**
     * 删除题目
     * DELETE /api/questions/{id}
     */
    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteQuestion(@PathVariable Long id) {
        try {
            questionService.deleteQuestion(id);
            return ApiResponse.success();
        } catch (Exception e) {
            return ApiResponse.error(500, "删除题目失败: " + e.getMessage());
        }
    }
}

