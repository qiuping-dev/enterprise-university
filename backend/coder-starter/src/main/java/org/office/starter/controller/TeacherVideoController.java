package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.dto.CreateVideoRequest;
import org.office.starter.dto.UpdateVideoRequest;
import org.office.starter.entity.CourseVideo;
import org.office.starter.entity.TeacherInfo;
import org.office.starter.entity.VideoStatistics;
import org.office.starter.repository.CourseVideoRepository;
import org.office.starter.repository.TeacherInfoRepository;
import org.office.starter.repository.VideoStatisticsRepository;
import org.office.starter.service.CourseVideoService;
import org.office.starter.service.TeacherEnterpriseService;
import org.office.starter.util.TokenUtil;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import jakarta.servlet.http.HttpServletRequest;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 教师视频控制器
 */
@RestController
@RequestMapping("/teacher/videos")
public class TeacherVideoController {

    private final CourseVideoService courseVideoService;
    private final TeacherEnterpriseService teacherEnterpriseService;
    private final TeacherInfoRepository teacherInfoRepository;
    private final TokenUtil tokenUtil;
    private final CourseVideoRepository courseVideoRepository;
    private final VideoStatisticsRepository videoStatisticsRepository;

    public TeacherVideoController(CourseVideoService courseVideoService,
                                  TeacherEnterpriseService teacherEnterpriseService,
                                  TeacherInfoRepository teacherInfoRepository,
                                  TokenUtil tokenUtil,
                                  CourseVideoRepository courseVideoRepository,
                                  VideoStatisticsRepository videoStatisticsRepository) {
        this.courseVideoService = courseVideoService;
        this.teacherEnterpriseService = teacherEnterpriseService;
        this.teacherInfoRepository = teacherInfoRepository;
        this.tokenUtil = tokenUtil;
        this.courseVideoRepository = courseVideoRepository;
        this.videoStatisticsRepository = videoStatisticsRepository;
    }

    /**
     * 获取当前登录教师的视频列表
     * GET /teacher/videos?enterpriseId=5&videoType=COURSE&status=PUBLISHED&page=1&pageSize=10&keyword=关键词
     * 
     * Query Parameters:
     * - enterpriseId: 企业ID（可选）
     * - videoType: 视频类型（可选）：COURSE/STANDALONE/GUEST_SPEECH
     * - status: 状态（可选）：PENDING/PUBLISHED/TAKEN_DOWN
     * - page: 页码
     * - pageSize: 每页数量
     * - keyword: 搜索关键词（可选）
     */
    @GetMapping
    public ApiResponse<PageResponse<CourseVideo>> getMyVideos(
            HttpServletRequest request,
            @RequestParam(required = false) Long enterpriseId,
            @RequestParam(required = false) String videoType,
            @RequestParam(required = false) String status,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) String keyword) {
        try {
            // 获取当前登录用户ID
            Long userId = tokenUtil.getUserId(request);
            if (userId == null) {
                return ApiResponse.error(401, "未登录");
            }

            // 根据用户ID查找教师信息
            TeacherInfo teacherInfo = teacherInfoRepository.findFirstByUserIdOrderByCreatedAtDesc(
                    String.valueOf(userId))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, 
                            "未找到教师信息，请先申请成为教师"));

            // 转换前端视频类型到后端格式
            String videoCategory = null;
            if (videoType != null) {
                switch (videoType) {
                    case "COURSE":
                        videoCategory = "course";
                        break;
                    case "STANDALONE":
                        videoCategory = "independent";
                        break;
                    case "GUEST_SPEECH":
                        videoCategory = "guest_speech";
                        break;
                }
            }

            // 转换前端状态到后端格式
            String backendStatus = null;
            if (status != null) {
                switch (status) {
                    case "PENDING":
                        backendStatus = "pending";
                        break;
                    case "PUBLISHED":
                        backendStatus = "published";
                        break;
                    case "TAKEN_DOWN":
                        backendStatus = "offline";
                        break;
                }
            }

            PageResponse<CourseVideo> result = courseVideoService.getTeacherVideos(
                    teacherInfo.getId(), enterpriseId, videoCategory, backendStatus, page, pageSize);
            
            // TODO: 如果有关键词搜索，需要在Service层添加搜索逻辑
            // 目前先返回分页结果
            
            return ApiResponse.success(result);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            return ApiResponse.error(500, "获取视频列表失败: " + e.getMessage());
        }
    }

    /**
     * 创建视频
     * POST /teacher/videos
     * Content-Type: application/json
     * 
     * Request Body:
     * {
     *   "enterpriseIds": [1, 2],
     *   "videoType": "STANDALONE",
     *   "videoName": "Python高级特性",
     *   "videoUrl": "https://storage.example.com/videos/video.mp4",
     *   "coverUrl": "https://storage.example.com/covers/cover.jpg",
     *   "duration": "01:30:00",
     *   "fileSize": 1024000000,
     *   "description": "视频描述",
     *   "category": "技术培训",
     *   "tags": "Python,高级特性",
     *   "courseId": 10,  // 课程视频需要
     *   "courseChapterId": 20,  // 课程视频需要
     *   "eventName": "2024年企业年会",  // 嘉宾讲话需要
     *   "eventTheme": "技术趋势",  // 嘉宾讲话需要
     *   "eventDate": "2024-01-15",  // 嘉宾讲话需要
     *   "eventLocation": "北京"  // 嘉宾讲话需要
     * }
     */
    @PostMapping
    public ApiResponse<CourseVideo> createVideo(
            @RequestBody CreateVideoRequest request,
            HttpServletRequest httpRequest) {
        try {
            // 获取当前登录用户ID
            Long userId = tokenUtil.getUserId(httpRequest);
            if (userId == null) {
                return ApiResponse.error(401, "未登录");
            }

            // 根据用户ID查找教师信息
            TeacherInfo teacherInfo = teacherInfoRepository.findFirstByUserIdOrderByCreatedAtDesc(
                    String.valueOf(userId))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, 
                            "未找到教师信息，请先申请成为教师"));

            // 验证企业关联
            if (request.getEnterpriseIds() == null || request.getEnterpriseIds().isEmpty()) {
                return ApiResponse.error(400, "至少需要关联一个企业");
            }

            List<Long> enterpriseIds = teacherEnterpriseService
                    .getEnterpriseApplicationIdsByTeacherInfoId(teacherInfo.getId());
            
            for (Long enterpriseId : request.getEnterpriseIds()) {
                if (!enterpriseIds.contains(enterpriseId)) {
                    return ApiResponse.error(403, 
                            "教师未关联企业ID: " + enterpriseId + "，无法为该企业上传视频");
                }
            }

            // 为每个企业创建视频
            CourseVideo result = null;
            for (Long enterpriseId : request.getEnterpriseIds()) {
                CourseVideo video = new CourseVideo();
                video.setVideoName(request.getVideoName());
                video.setVideoType("MP4"); // 默认MP4，实际应该从文件解析
                video.setVideoUrl(request.getVideoUrl());
                video.setDuration(request.getDuration());
                video.setFileSize(request.getFileSize());
                video.setDescription(request.getDescription());
                video.setEnterpriseId(enterpriseId);
                video.setTeacherId(teacherInfo.getId());
                video.setStatus("pending"); // 默认待审核

                // 根据视频类型设置
                if ("COURSE".equals(request.getVideoType())) {
                    video.setVideoCategory("course");
                    video.setIsIndependent(false);
                    video.setCourseChapterId(request.getCourseChapterId());
                } else if ("STANDALONE".equals(request.getVideoType())) {
                    video.setVideoCategory("independent");
                    video.setIsIndependent(true);
                    video.setTags(request.getTags());
                } else if ("GUEST_SPEECH".equals(request.getVideoType())) {
                    video.setVideoCategory("guest_speech");
                    video.setIsIndependent(false);
                    video.setEventName(request.getEventName());
                    video.setEventTheme(request.getEventTheme());
                    if (request.getEventDate() != null) {
                        video.setEventDate(java.time.LocalDate.parse(request.getEventDate()));
                    }
                    video.setEventLocation(request.getEventLocation());
                }

                result = courseVideoService.createCourseVideo(video);
            }

            return ApiResponse.success(result);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            return ApiResponse.error(500, "创建视频失败: " + e.getMessage());
        }
    }

    /**
     * 更新视频
     * PUT /teacher/videos/{id}
     * Content-Type: application/json
     */
    @PutMapping("/{id}")
    public ApiResponse<CourseVideo> updateVideo(
            @PathVariable Long id,
            @RequestBody UpdateVideoRequest request,
            HttpServletRequest httpRequest) {
        try {
            // 获取当前登录用户ID
            Long userId = tokenUtil.getUserId(httpRequest);
            if (userId == null) {
                return ApiResponse.error(401, "未登录");
            }

            // 根据用户ID查找教师信息
            TeacherInfo teacherInfo = teacherInfoRepository.findFirstByUserIdOrderByCreatedAtDesc(
                    String.valueOf(userId))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, 
                            "未找到教师信息，请先申请成为教师"));

            // 验证视频是否属于当前教师
            CourseVideo existing = courseVideoService.getCourseVideoById(id);
            if (!existing.getTeacherId().equals(teacherInfo.getId())) {
                return ApiResponse.error(403, "无权修改此视频");
            }

            // 更新视频信息
            CourseVideo updateData = new CourseVideo();
            if (request.getVideoName() != null) {
                updateData.setVideoName(request.getVideoName());
            }
            if (request.getVideoUrl() != null) {
                updateData.setVideoUrl(request.getVideoUrl());
            }
            if (request.getDuration() != null) {
                updateData.setDuration(request.getDuration());
            }
            if (request.getFileSize() != null) {
                updateData.setFileSize(request.getFileSize());
            }
            if (request.getDescription() != null) {
                updateData.setDescription(request.getDescription());
            }
            if (request.getStatus() != null) {
                // 转换前端状态到后端格式
                String backendStatus = null;
                switch (request.getStatus()) {
                    case "PENDING":
                        backendStatus = "pending";
                        break;
                    case "PUBLISHED":
                        backendStatus = "published";
                        break;
                    case "TAKEN_DOWN":
                        backendStatus = "offline";
                        break;
                }
                updateData.setStatus(backendStatus);
            }

            CourseVideo result = courseVideoService.updateCourseVideo(id, updateData);
            return ApiResponse.success(result);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            return ApiResponse.error(500, "更新视频失败: " + e.getMessage());
        }
    }

    /**
     * 删除视频
     * DELETE /teacher/videos/{id}
     */
    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteVideo(
            @PathVariable Long id,
            HttpServletRequest httpRequest) {
        try {
            // 获取当前登录用户ID
            Long userId = tokenUtil.getUserId(httpRequest);
            if (userId == null) {
                return ApiResponse.error(401, "未登录");
            }

            // 根据用户ID查找教师信息
            TeacherInfo teacherInfo = teacherInfoRepository.findFirstByUserIdOrderByCreatedAtDesc(
                    String.valueOf(userId))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, 
                            "未找到教师信息，请先申请成为教师"));

            // 验证视频是否属于当前教师
            CourseVideo existing = courseVideoService.getCourseVideoById(id);
            if (!existing.getTeacherId().equals(teacherInfo.getId())) {
                return ApiResponse.error(403, "无权删除此视频");
            }

            courseVideoService.deleteCourseVideo(id);
            return ApiResponse.success();
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            return ApiResponse.error(500, "删除视频失败: " + e.getMessage());
        }
    }

    /**
     * 获取当前登录教师的视频统计汇总
     * GET /teacher/videos/statistics
     * 
     * Response:
     * {
     *   "code": 200,
     *   "message": "success",
     *   "data": {
     *     "totalVideos": 50,
     *     "totalPlayCount": 100000,
     *     "totalLearnerCount": 5000,
     *     "averageRating": 4.5
     *   }
     * }
     */
    @GetMapping("/statistics")
    public ApiResponse<Map<String, Object>> getVideoStatistics(HttpServletRequest request) {
        try {
            // 获取当前登录用户ID
            Long userId = tokenUtil.getUserId(request);
            if (userId == null) {
                return ApiResponse.error(401, "未登录");
            }

            // 根据用户ID查找教师信息
            TeacherInfo teacherInfo = teacherInfoRepository.findFirstByUserIdOrderByCreatedAtDesc(
                    String.valueOf(userId))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, 
                            "未找到教师信息，请先申请成为教师"));

            // 获取教师的所有视频
            List<CourseVideo> videos = courseVideoRepository.findByTeacherId(teacherInfo.getId());

            // 计算统计数据
            int totalVideos = videos.size();
            long totalPlayCount = 0;
            long totalLearnerCount = 0;
            BigDecimal totalRating = BigDecimal.ZERO;
            int ratedVideoCount = 0;

            for (CourseVideo video : videos) {
                VideoStatistics stats = 
                        videoStatisticsRepository.findByVideoId(video.getId()).orElse(null);
                if (stats != null) {
                    totalPlayCount += stats.getPlayCount();
                    totalLearnerCount += stats.getLearnerCount();
                    if (stats.getAverageRating() != null && 
                        stats.getAverageRating().compareTo(BigDecimal.ZERO) > 0) {
                        totalRating = totalRating.add(stats.getAverageRating());
                        ratedVideoCount++;
                    }
                }
            }

            // 计算平均评分
            BigDecimal averageRating = BigDecimal.ZERO;
            if (ratedVideoCount > 0) {
                averageRating = totalRating.divide(new BigDecimal(ratedVideoCount), 2, 
                        java.math.RoundingMode.HALF_UP);
            }

            Map<String, Object> result = new HashMap<>();
            result.put("totalVideos", totalVideos);
            result.put("totalPlayCount", totalPlayCount);
            result.put("totalLearnerCount", totalLearnerCount);
            result.put("averageRating", averageRating.doubleValue());

            return ApiResponse.success(result);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            return ApiResponse.error(500, "获取视频统计失败: " + e.getMessage());
        }
    }
}
