package org.office.starter.service;

import org.office.starter.common.PageResponse;
import org.office.starter.dto.*;

/**
 * 教师AI教室服务接口
 */
public interface TeacherAIClassroomService {

    /**
     * 获取学生列表
     * @param userId 教师用户ID
     * @param page 页码
     * @param pageSize 每页数量
     * @param enterpriseId 企业ID（可选）
     * @param keyword 搜索关键词（可选）
     * @param status 学习状态（可选）
     * @return 分页学生列表
     */
    PageResponse<StudentDTO> getStudents(Long userId, Integer page, Integer pageSize, 
                                        Long enterpriseId, String keyword, String status);

    /**
     * 获取学生详情
     * @param userId 教师用户ID
     * @param studentId 学生ID
     * @return 学生详情
     */
    StudentDetailDTO getStudentDetail(Long userId, Long studentId);

    /**
     * 获取仪表盘统计数据
     * @param userId 教师用户ID
     * @param enterpriseId 企业ID（可选）
     * @param timePeriod 时间段（week/month/year）
     * @return 统计数据
     */
    TeacherDashboardStatsDTO getDashboardStats(Long userId, Long enterpriseId, String timePeriod);

    /**
     * 获取学习分析数据
     * @param userId 教师用户ID
     * @param enterpriseId 企业ID（可选）
     * @param timePeriod 时间段
     * @return 分析数据
     */
    TeacherAnalyticsDTO getAnalytics(Long userId, Long enterpriseId, String timePeriod);

    /**
     * 获取学生考试情况
     * @param userId 教师用户ID
     * @param enterpriseId 企业ID（可选）
     * @param page 页码
     * @param pageSize 每页数量
     * @return 分页学生考试情况
     */
    PageResponse<StudentAssessmentDTO> getStudentAssessments(Long userId, Long enterpriseId, 
                                                             Integer page, Integer pageSize);

    /**
     * 历史完成状态回填：将已学完（章节/整体进度达标）的课程同步到wcu_user_course.status=2
     * 仅在教师授权的企业范围内执行。
     *
     * @param userId 教师用户ID
     * @param enterpriseId 企业ID（可选，为null表示全部授权企业）
     * @param threshold 完成阈值（默认95，表示进度>=95%视为完成）
     * @param dryRun 是否仅预估（true不写库，只返回预计数量）
     * @return 回填更新条数（dryRun时为预计条数）
     */
    int backfillCompletedUserCourses(Long userId, Long enterpriseId, Double threshold, Boolean dryRun);
}
