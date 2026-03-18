package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.entity.CourseVideo;
import org.office.starter.entity.UserToken;
import org.office.starter.entity.VideoStatistics;
import org.office.starter.repository.TeacherInfoRepository;
import org.office.starter.service.CourseVideoService;
import org.office.starter.service.VideoStatisticsService;
import org.office.starter.util.TokenUtil;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.util.HashMap;
import java.util.Map;

/**
 * 视频统计控制器
 */
@RestController
@RequestMapping("/course-videos")
public class VideoStatisticsController {

    private final VideoStatisticsService statisticsService;
    private final TokenUtil tokenUtil;
    private final TeacherInfoRepository teacherInfoRepository;
    private final CourseVideoService courseVideoService;

    public VideoStatisticsController(VideoStatisticsService statisticsService, TokenUtil tokenUtil, TeacherInfoRepository teacherInfoRepository, CourseVideoService courseVideoService) {
        this.statisticsService = statisticsService;
        this.tokenUtil = tokenUtil;
        this.teacherInfoRepository = teacherInfoRepository;
        this.courseVideoService = courseVideoService;
    }

    /**
     * 企业登录：允许查看全部未审核
     */
    private boolean isEnterpriseLogin(HttpServletRequest request) {
        if (request == null) {
            return false;
        }

        UserToken userToken = tokenUtil.getUserToken(request);
        if (userToken == null) {
            return false;
        }

        return "enterprise".equalsIgnoreCase(userToken.getLoginType());
    }

    /**
     * 个人登录为教师时，返回教师ID（TeacherInfo.id）
     */
    private Integer getTeacherInfoIdIfTeacher(HttpServletRequest request) {
        if (request == null) {
            return null;
        }
        Long userId = tokenUtil.getUserId(request);
        if (userId == null) {
            return null;
        }
        return teacherInfoRepository.findFirstByUserIdOrderByCreatedAtDesc(String.valueOf(userId))
                .map(t -> t.getId())
                .orElse(null);
    }

    /**
     * 获取视频详细统计
     * GET /course-videos/{id}/statistics
     * 
     * Response:
     * {
     *   "code": 200,
     *   "message": "success",
     *   "data": {
     *     "playCount": 1000,
     *     "learnerCount": 500,
     *     "averageWatchDuration": "00:45:00",
     *     "completionRate": 0.75,
     *     "averageRating": 4.5,
     *     "shareCount": 100
     *   }
     * }
     */
    @GetMapping("/{id}/statistics")
    public ApiResponse<Map<String, Object>> getVideoStatistics(@PathVariable Long id, HttpServletRequest request) {
        try {
            CourseVideo video = courseVideoService.getCourseVideoById(id);
            // 用户端仅允许查看已发布视频统计；企业端/教师端允许查看未审核
            if (video != null && !"published".equalsIgnoreCase(video.getStatus())) {
                if (isEnterpriseLogin(request)) {
                    // ok
                } else {
                    Integer teacherInfoId = getTeacherInfoIdIfTeacher(request);
                    if (teacherInfoId == null || video.getTeacherId() == null || !teacherInfoId.equals(video.getTeacherId())) {
                        return ApiResponse.error(403, "视频未发布，暂无权限查看");
                    }
                }
            }

            VideoStatistics statistics = statisticsService.getVideoStatistics(id);
            
            // 计算平均观看时长（秒转格式：HH:MM:SS）
            long totalSeconds = statistics.getTotalWatchDuration();
            long hours = totalSeconds / 3600;
            long minutes = (totalSeconds % 3600) / 60;
            long seconds = totalSeconds % 60;
            String averageWatchDuration = String.format("%02d:%02d:%02d", hours, minutes, seconds);
            
            // 计算完播率
            double completionRate = 0.0;
            if (statistics.getPlayCount() > 0) {
                completionRate = (double) statistics.getCompletionCount() / statistics.getPlayCount();
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("playCount", statistics.getPlayCount());
            result.put("learnerCount", statistics.getLearnerCount());
            result.put("averageWatchDuration", averageWatchDuration);
            result.put("completionRate", completionRate);
            result.put("averageRating", statistics.getAverageRating());
            result.put("shareCount", statistics.getShareCount());
            
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "获取视频统计失败: " + e.getMessage());
        }
    }

    /**
     * 记录用户观看视频
     * POST /course-videos/{id}/watch
     * 
     * 功能：
     * - 播放次数累计（每次观看都增加）
     * - 学习人数去重（同一用户只算一次）
     * 
     * Request:
     * - 需要认证，从token中获取用户ID
     * 
     * Response:
     * {
     *   "code": 200,
     *   "message": "success",
     *   "data": {
     *     "isFirstWatch": true,  // 是否首次观看
     *     "playCount": 100,      // 当前播放次数
     *     "learnerCount": 50     // 当前学习人数
     *   }
     * }
     */
    @PostMapping("/{id}/watch")
    public ApiResponse<Map<String, Object>> recordVideoWatch(
            @PathVariable Long id,
            HttpServletRequest request) {
        try {
            CourseVideo video = courseVideoService.getCourseVideoById(id);
            // 用户端仅允许对已发布视频计入观看统计；企业端/教师端允许预览
            if (video != null && !"published".equalsIgnoreCase(video.getStatus())) {
                if (isEnterpriseLogin(request)) {
                    // ok
                } else {
                    Integer teacherInfoId = getTeacherInfoIdIfTeacher(request);
                    if (teacherInfoId == null || video.getTeacherId() == null || !teacherInfoId.equals(video.getTeacherId())) {
                        return ApiResponse.error(403, "视频未发布，暂无权限观看");
                    }
                }
            }

            // 获取当前用户ID
            Long userId = tokenUtil.getUserId(request);
            if (userId == null) {
                return ApiResponse.error(401, "未登录或token无效");
            }

            // 获取记录观看前的统计数据
            VideoStatistics statsBefore;
            try {
                statsBefore = statisticsService.getVideoStatistics(id);
            } catch (Exception e) {
                // 如果统计数据不存在，创建新的
                statsBefore = statisticsService.getOrCreateStatistics(id);
            }
            
            int learnerCountBefore = statsBefore.getLearnerCount();
            
            // 记录观看（内部会处理播放次数和学习人数的统计）
            statisticsService.recordVideoWatch(userId, id);
            
            // 重新获取统计数据
            VideoStatistics statsAfter = statisticsService.getVideoStatistics(id);
            
            // 判断是否首次观看（学习人数增加了）
            boolean isFirstWatch = statsAfter.getLearnerCount() > learnerCountBefore;
            
            Map<String, Object> result = new HashMap<>();
            result.put("isFirstWatch", isFirstWatch);
            result.put("playCount", statsAfter.getPlayCount());
            result.put("learnerCount", statsAfter.getLearnerCount());
            
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "记录观看失败: " + e.getMessage());
        }
    }
}
