package org.office.starter.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.office.starter.common.ApiResponse;
import org.office.starter.entity.CourseChapter;
import org.office.starter.entity.RegistrationConfig;
import org.office.starter.entity.UserCourse;
import org.office.starter.entity.UserCourseChapterProgress;
import org.office.starter.entity.UserCourseVideoProgress;
import org.office.starter.repository.CourseChapterRepository;
import org.office.starter.repository.RegistrationConfigRepository;
import org.office.starter.repository.UserCourseRepository;
import org.office.starter.service.UserCourseProgressService;
import org.office.starter.util.TokenUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

/**
 * 用户课程进度控制器
 */
@RestController
@RequestMapping("/user-course-progress")
public class UserCourseProgressController {
    
    private static final Logger logger = LoggerFactory.getLogger(UserCourseProgressController.class);
    
    private final UserCourseProgressService progressService;
    private final UserCourseRepository userCourseRepository;
    private final CourseChapterRepository courseChapterRepository;
    private final RegistrationConfigRepository registrationConfigRepository;
    private final TokenUtil tokenUtil;
    
    public UserCourseProgressController(
            UserCourseProgressService progressService,
            UserCourseRepository userCourseRepository,
            CourseChapterRepository courseChapterRepository,
            RegistrationConfigRepository registrationConfigRepository,
            TokenUtil tokenUtil) {
        this.progressService = progressService;
        this.userCourseRepository = userCourseRepository;
        this.courseChapterRepository = courseChapterRepository;
        this.registrationConfigRepository = registrationConfigRepository;
        this.tokenUtil = tokenUtil;
    }
    
    /**
     * 更新视频播放进度
     * POST /user-course-progress/video
     * Body: {
     *   "userCourseId": 1,
     *   "courseId": 1,
     *   "videoId": 1,
     *   "currentPosition": 120,
     *   "totalDuration": 600
     * }
     */
    @PostMapping("/video")
    public ApiResponse<UserCourseVideoProgress> updateVideoProgress(
            @RequestBody VideoProgressUpdateRequest request,
            HttpServletRequest httpRequest) {
        try {
            Long userId = tokenUtil.getUserId(httpRequest);
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            if (request.getVideoId() == null || request.getCourseId() == null) {
                return ApiResponse.error(400, "视频ID和课程ID不能为空");
            }
            
            // 如果没有提供userCourseId，尝试查找
            Long userCourseId = request.getUserCourseId();
            if (userCourseId == null) {
                Optional<UserCourse> userCourseOpt = 
                    userCourseRepository.findByUserIdAndCourseIdAndDeletedAtIsNull(userId, request.getCourseId());
                if (userCourseOpt.isPresent()) {
                    userCourseId = userCourseOpt.get().getId();
                }
            }
            
            // 如果仍然找不到 userCourseId，检查课程是否需要报名/支付/考试
            // 如果都不需要，自动创建 UserCourse 记录
            if (userCourseId == null) {
                userCourseId = tryAutoJoinCourse(userId, request.getCourseId());
            }
            
            if (userCourseId == null) {
                return ApiResponse.error(400, "用户课程关联不存在，请先加入课程");
            }
            
            UserCourseVideoProgress progress = progressService.updateVideoProgress(
                userId,
                userCourseId,
                request.getCourseId(),
                request.getVideoId(),
                request.getCurrentPosition(),
                request.getTotalDuration()
            );
            
            return ApiResponse.success(progress);
        } catch (IllegalArgumentException e) {
            logger.error("更新视频进度参数错误", e);
            return ApiResponse.error(400, e.getMessage());
        } catch (Exception e) {
            logger.error("更新视频进度失败", e);
            return ApiResponse.error(500, "更新视频进度失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取视频播放进度
     * GET /user-course-progress/video?videoId=1
     */
    @GetMapping("/video")
    public ApiResponse<UserCourseVideoProgress> getVideoProgress(
            @RequestParam Long videoId,
            HttpServletRequest httpRequest) {
        try {
            Long userId = tokenUtil.getUserId(httpRequest);
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            UserCourseVideoProgress progress = progressService.getVideoProgress(userId, videoId);
            if (progress == null) {
                return ApiResponse.success(null);
            }
            
            return ApiResponse.success(progress);
        } catch (Exception e) {
            logger.error("获取视频进度失败", e);
            return ApiResponse.error(500, "获取视频进度失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取课程整体进度
     * GET /user-course-progress/course?courseId=1
     */
    @GetMapping("/course")
    public ApiResponse<UserCourseProgressService.CourseProgressInfo> getCourseProgress(
            @RequestParam Long courseId,
            HttpServletRequest httpRequest) {
        try {
            Long userId = tokenUtil.getUserId(httpRequest);
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            UserCourseProgressService.CourseProgressInfo progressInfo = 
                progressService.getCourseProgressInfo(userId, courseId);
            
            return ApiResponse.success(progressInfo);
        } catch (Exception e) {
            logger.error("获取课程进度失败", e);
            return ApiResponse.error(500, "获取课程进度失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取章节进度
     * GET /user-course-progress/chapter?courseId=1
     */
    @GetMapping("/chapter")
    public ApiResponse<UserCourseChapterProgress> getChapterProgress(
            @RequestParam Long courseId,
            HttpServletRequest httpRequest) {
        try {
            Long userId = tokenUtil.getUserId(httpRequest);
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            UserCourseChapterProgress progress = progressService.getChapterProgress(userId, courseId);
            if (progress == null) {
                return ApiResponse.success(null);
            }
            
            return ApiResponse.success(progress);
        } catch (Exception e) {
            logger.error("获取章节进度失败", e);
            return ApiResponse.error(500, "获取章节进度失败: " + e.getMessage());
        }
    }
    
    /**
     * 根据课程ID获取用户课程关联
     * GET /user-course-progress/user-course?courseId=1
     */
    @GetMapping("/user-course")
    public ApiResponse<UserCourse> getUserCourseByCourseId(
            @RequestParam Long courseId,
            HttpServletRequest httpRequest) {
        try {
            Long userId = tokenUtil.getUserId(httpRequest);
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            return userCourseRepository.findByUserIdAndCourseIdAndDeletedAtIsNull(userId, courseId)
                .map(ApiResponse::success)
                .orElse(ApiResponse.success(null));
        } catch (Exception e) {
            logger.error("获取用户课程关联失败", e);
            return ApiResponse.error(500, "获取用户课程关联失败: " + e.getMessage());
        }
    }
    
    /**
     * 视频进度更新请求
     */
    public static class VideoProgressUpdateRequest {
        private Long userCourseId;
        private Long courseId;
        private Long videoId;
        private Integer currentPosition;
        private Integer totalDuration;
        
        public Long getUserCourseId() {
            return userCourseId;
        }
        
        public void setUserCourseId(Long userCourseId) {
            this.userCourseId = userCourseId;
        }
        
        public Long getCourseId() {
            return courseId;
        }
        
        public void setCourseId(Long courseId) {
            this.courseId = courseId;
        }
        
        public Long getVideoId() {
            return videoId;
        }
        
        public void setVideoId(Long videoId) {
            this.videoId = videoId;
        }
        
        public Integer getCurrentPosition() {
            return currentPosition;
        }
        
        public void setCurrentPosition(Integer currentPosition) {
            this.currentPosition = currentPosition;
        }
        
        public Integer getTotalDuration() {
            return totalDuration;
        }
        
        public void setTotalDuration(Integer totalDuration) {
            this.totalDuration = totalDuration;
        }
    }
    
    /**
     * 尝试自动加入课程（如果课程不需要报名/支付/考试）
     * @param userId 用户ID
     * @param courseId 课程ID
     * @return 创建的 UserCourse ID，如果无法自动加入则返回 null
     */
    @Transactional
    private Long tryAutoJoinCourse(Long userId, Long courseId) {
        try {
            // 1. 获取课程信息
            Optional<CourseChapter> courseOpt = courseChapterRepository.findById(courseId);
            if (courseOpt.isEmpty()) {
                logger.warn("课程不存在，无法自动加入: courseId={}", courseId);
                return null;
            }
            
            CourseChapter course = courseOpt.get();
            
            // 2. 检查是否需要报名
            Integer requireRegistration = course.getRequireRegistration();
            if (requireRegistration != null && requireRegistration == 1) {
                // 需要报名，检查报名配置是否需要付费
                Long registrationConfigId = course.getRegistrationConfigId();
                if (registrationConfigId != null && registrationConfigId > 0) {
                    Optional<RegistrationConfig> configOpt = registrationConfigRepository.findById(registrationConfigId);
                    if (configOpt.isPresent()) {
                        RegistrationConfig config = configOpt.get();
                        // 如果需要付费，不能自动加入
                        if (config.getIsPaid() != null && config.getIsPaid() == 1) {
                            logger.info("课程需要付费报名，无法自动加入: courseId={}, configId={}", courseId, registrationConfigId);
                            return null;
                        }
                    }
                }
                // 需要报名但不需要付费，可以自动加入
                logger.info("课程需要报名但不需要付费，自动创建用户课程关联: courseId={}, userId={}", courseId, userId);
            } else {
                // 不需要报名，可以自动加入
                logger.info("课程不需要报名，自动创建用户课程关联: courseId={}, userId={}", courseId, userId);
            }
            
            // 3. 检查是否需要考试（考试不影响自动加入，只是标记）
            // requireExam 字段不影响自动加入，因为考试可以在学习过程中进行
            
            // 4. 创建 UserCourse 记录
            UserCourse userCourse = new UserCourse();
            userCourse.setUserId(userId);
            Long enterpriseId = course.getEnterpriseId();
            userCourse.setEnterpriseId(enterpriseId != null ? enterpriseId : 0L);
            userCourse.setCourseId(courseId);
            userCourse.setJoinType(0); // 0=普通加入（自动加入）
            userCourse.setStatus(1); // 1=进行中
            
            UserCourse savedUserCourse = userCourseRepository.save(userCourse);
            logger.info("自动创建用户课程关联成功: userId={}, courseId={}, userCourseId={}", 
                userId, courseId, savedUserCourse.getId());
            
            return savedUserCourse.getId();
        } catch (Exception e) {
            logger.error("自动加入课程失败: userId={}, courseId={}", userId, courseId, e);
            return null;
        }
    }
}
