package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.entity.CourseVideo;
import org.office.starter.repository.CourseVideoRepository;
import org.office.starter.repository.VideoStatisticsRepository;
import org.office.starter.service.TeacherEnterpriseService;
import org.office.starter.service.VideoStatisticsService;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 教师统计数据控制器
 */
@RestController
@RequestMapping("/teacher/statistics")
public class TeacherStatisticsController {

    private final CourseVideoRepository courseVideoRepository;
    private final VideoStatisticsRepository videoStatisticsRepository;
    private final TeacherEnterpriseService teacherEnterpriseService;

    public TeacherStatisticsController(CourseVideoRepository courseVideoRepository,
                                      VideoStatisticsRepository videoStatisticsRepository,
                                      TeacherEnterpriseService teacherEnterpriseService) {
        this.courseVideoRepository = courseVideoRepository;
        this.videoStatisticsRepository = videoStatisticsRepository;
        this.teacherEnterpriseService = teacherEnterpriseService;
    }

    /**
     * 获取教师统计数据
     * GET /api/teacher/statistics/{teacherId}/statistics
     * 
     * Response:
     * {
     *   "code": 200,
     *   "message": "success",
     *   "data": {
     *     "totalVideos": 50,
     *     "courseVideos": 30,
     *     "independentVideos": 15,
     *     "guestSpeechVideos": 5,
     *     "totalPlayCount": 100000,
     *     "totalLearners": 5000,
     *     "averageRating": 4.5,
     *     "associatedEnterprises": 5
     *   }
     * }
     */
    @GetMapping("/{teacherId}/statistics")
    public ApiResponse<Map<String, Object>> getTeacherStatistics(@PathVariable Integer teacherId) {
        try {
            // 获取教师的所有视频
            List<CourseVideo> videos = courseVideoRepository.findByTeacherId(teacherId);
            
            // 统计各类型视频数量
            long totalVideos = videos.size();
            long courseVideos = videos.stream()
                    .filter(v -> "course".equals(v.getVideoCategory()))
                    .count();
            long independentVideos = videos.stream()
                    .filter(v -> "independent".equals(v.getVideoCategory()))
                    .count();
            long guestSpeechVideos = videos.stream()
                    .filter(v -> "guest_speech".equals(v.getVideoCategory()))
                    .count();
            
            // 统计播放数据
            final long[] totalPlayCount = {0};
            final long[] totalLearners = {0};
            final BigDecimal[] totalRating = {BigDecimal.ZERO};
            final int[] ratedVideoCount = {0};
            
            // 使用循环统计
            for (CourseVideo video : videos) {
                videoStatisticsRepository.findByVideoId(video.getId()).ifPresent(statistics -> {
                    totalPlayCount[0] += statistics.getPlayCount();
                    totalLearners[0] += statistics.getLearnerCount();
                    if (statistics.getAverageRating() != null && 
                        statistics.getAverageRating().compareTo(BigDecimal.ZERO) > 0) {
                        totalRating[0] = totalRating[0].add(statistics.getAverageRating());
                        ratedVideoCount[0]++;
                    }
                });
            }
            
            // 计算平均评分
            BigDecimal averageRating = BigDecimal.ZERO;
            if (ratedVideoCount[0] > 0) {
                averageRating = totalRating[0].divide(new BigDecimal(ratedVideoCount[0]), 2, java.math.RoundingMode.HALF_UP);
            }
            
            // 统计关联企业数量
            List<Long> enterpriseIds = teacherEnterpriseService.getEnterpriseApplicationIdsByTeacherInfoId(teacherId);
            int associatedEnterprises = enterpriseIds.size();
            
            Map<String, Object> result = new HashMap<>();
            result.put("totalVideos", totalVideos);
            result.put("courseVideos", courseVideos);
            result.put("independentVideos", independentVideos);
            result.put("guestSpeechVideos", guestSpeechVideos);
            result.put("totalPlayCount", totalPlayCount[0]);
            result.put("totalLearners", totalLearners[0]);
            result.put("averageRating", averageRating);
            result.put("associatedEnterprises", associatedEnterprises);
            
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "获取教师统计失败: " + e.getMessage());
        }
    }
}
