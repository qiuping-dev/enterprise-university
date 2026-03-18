package org.office.starter.service;

import org.office.starter.entity.ExamAttempt;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * 考试记录业务接口
 */
public interface ExamAttemptService {

    /**
     * 开始考试（准入校验通过后）
     */
    ExamAttempt startExam(Integer userId, Integer examId);

    /**
     * 恢复考试（15分钟内）
     */
    ExamAttempt resumeExam(Integer userId, Long attemptId);

    /**
     * 提交答案
     */
    void submitAnswer(Long attemptId, Map<Integer, Object> answers);

    /**
     * 交卷（自动评分）
     */
    ExamAttempt submitExam(Long attemptId);

    /**
     * 记录切屏行为
     */
    void recordScreenSwitch(Long attemptId, Integer durationSeconds);

    /**
     * 记录摄像头抓拍
     */
    void recordCameraSnapshot(Long attemptId, String imageUrl);

    /**
     * 检查作弊行为（切屏次数/时长超限）
     */
    void checkCheatingBehavior(Long attemptId);

    /**
     * 查询用户考试记录
     */
    List<ExamAttempt> getUserAttempts(Integer userId, Integer examId);

    /**
     * 查询考试记录详情
     */
    ExamAttempt getAttemptById(Long attemptId);

    /**
     * 申诉
     */
    ExamAttempt appeal(Long attemptId, String reason);

    // ========== 管理员端方法 ==========

    /**
     * 管理员查询考试记录列表（支持多条件筛选）
     */
    Page<ExamAttempt> getAdminExamAttempts(Integer examId, Integer userId, Integer status,
                                             Integer appealStatus, String startDate, String endDate,
                                             Pageable pageable, Long operatorId);

    /**
     * 管理员查看考试记录详情（不受1小时限制，包含所有信息）
     */
    ExamAttempt getAdminExamAttemptDetail(Long attemptId, Long operatorId);

    /**
     * 管理员手动调整分数
     */
    ExamAttempt adjustScore(Long attemptId, BigDecimal newScore, String reason, Long operatorId);

    /**
     * 管理员处理申诉
     */
    ExamAttempt handleAppeal(Long attemptId, String action, String comment, Long operatorId);

    /**
     * 管理员查询申诉列表
     */
    Page<ExamAttempt> getAppeals(Integer status, Pageable pageable, Long operatorId);

    /**
     * 评分统计
     */
    Map<String, Object> getExamStatistics(Integer examId, Long operatorId);
}

