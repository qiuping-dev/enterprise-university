package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.entity.CourseVideo;
import org.office.starter.entity.UserToken;
import org.office.starter.repository.TeacherInfoRepository;
import org.office.starter.service.CourseVideoService;
import org.office.starter.repository.CourseVideoRepository;
import org.office.starter.util.TokenUtil;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.util.ArrayList;
import java.util.List;

/**
 * 课程视频控制器
 */
@RestController
@RequestMapping("/course-videos")
public class CourseVideoController {

    private final CourseVideoService courseVideoService;
    private final TokenUtil tokenUtil;
    private final TeacherInfoRepository teacherInfoRepository;
    private final CourseVideoRepository courseVideoRepository;

    public CourseVideoController(CourseVideoService courseVideoService, TokenUtil tokenUtil, TeacherInfoRepository teacherInfoRepository, CourseVideoRepository courseVideoRepository) {
        this.courseVideoService = courseVideoService;
        this.tokenUtil = tokenUtil;
        this.teacherInfoRepository = teacherInfoRepository;
        this.courseVideoRepository = courseVideoRepository;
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
     * 创建课程视频
     * POST /api/course-videos
     * Body: {
     *   "courseChapterId": 1,
     *   "videoName": "视频名称",
     *   "videoType": "MP4",
     *   "videoUrl": "https://doc.corporate-advisory.cn/storage/video.mp4",
     *   "duration": "01:30:00",
     *   "fileSize": 1024000,
     *   "description": "描述"
     * }
     */
    @PostMapping
    public ApiResponse<CourseVideo> createCourseVideo(@RequestBody CourseVideo courseVideo) {
        try {
            CourseVideo result = courseVideoService.createCourseVideo(courseVideo);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "创建课程视频失败: " + e.getMessage());
        }
    }

    /**
     * 更新课程视频
     * PUT /api/course-videos/{id}
     * Body: {
     *   "courseChapterId": 1,
     *   "videoName": "视频名称",
     *   "videoType": "MP4",
     *   "videoUrl": "https://doc.corporate-advisory.cn/storage/video.mp4",
     *   "duration": "01:30:00",
     *   "fileSize": 1024000,
     *   "description": "描述"
     * }
     */
    @PutMapping("/{id}")
    public ApiResponse<CourseVideo> updateCourseVideo(@PathVariable Long id, @RequestBody CourseVideo courseVideo) {
        try {
            CourseVideo result = courseVideoService.updateCourseVideo(id, courseVideo);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "更新课程视频失败: " + e.getMessage());
        }
    }

    /**
     * 根据ID查询课程视频
     * GET /api/course-videos/{id}
     */
    @GetMapping("/{id}")
    public ApiResponse<CourseVideo> getCourseVideo(@PathVariable Long id, HttpServletRequest request) {
        try {
            CourseVideo result = courseVideoService.getCourseVideoById(id);
            // 用户端仅允许查看已发布视频；企业端/教师端允许查看未审核
            if (result != null && !"published".equalsIgnoreCase(result.getStatus())) {
                if (isEnterpriseLogin(request)) {
                    return ApiResponse.success(result);
                }
                Integer teacherInfoId = getTeacherInfoIdIfTeacher(request);
                if (teacherInfoId != null && result.getTeacherId() != null && teacherInfoId.equals(result.getTeacherId())) {
                    return ApiResponse.success(result);
                }
                return ApiResponse.error(403, "视频未发布，暂无权限查看");
            }
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "查询课程视频失败: " + e.getMessage());
        }
    }

    /**
     * 根据课程章节ID查询所有视频
     * GET /api/course-videos?courseChapterId=1
     */
    @GetMapping
    public ApiResponse<List<CourseVideo>> getCourseVideos(
            HttpServletRequest request,
            @RequestParam(required = false) Long courseChapterId) {
        try {
            if (courseChapterId == null) {
                return ApiResponse.error(400, "课程章节ID不能为空");
            }
            // 1) 企业端：可见 pending/offline/published
            if (isEnterpriseLogin(request)) {
                List<CourseVideo> all = courseVideoService.getCourseVideosByChapterIdIncludingUnpublished(courseChapterId);
                return ApiResponse.success(all);
            }

            // 2) 教师（个人端）：可见 published + 自己上传的未审核
            Integer teacherInfoId = getTeacherInfoIdIfTeacher(request);
            if (teacherInfoId != null) {
                List<CourseVideo> published = courseVideoService.getCourseVideosByChapterId(courseChapterId);
                List<CourseVideo> mine = courseVideoRepository.findByCourseChapterIdAndTeacherId(courseChapterId, teacherInfoId);
                // 合并并去重（按id）
                List<CourseVideo> merged = new ArrayList<>(published);
                for (CourseVideo v : mine) {
                    if (v != null && v.getId() != null) {
                        boolean exists = merged.stream().anyMatch(x -> x != null && v.getId().equals(x.getId()));
                        if (!exists) {
                            merged.add(v);
                        }
                    }
                }
                return ApiResponse.success(merged);
            }

            // 3) 普通用户：仅 published
            List<CourseVideo> result = courseVideoService.getCourseVideosByChapterId(courseChapterId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "查询课程视频失败: " + e.getMessage());
        }
    }

    /**
     * 删除课程视频
     * DELETE /api/course-videos/{id}
     */
    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteCourseVideo(@PathVariable Long id) {
        try {
            courseVideoService.deleteCourseVideo(id);
            return ApiResponse.success();
        } catch (Exception e) {
            return ApiResponse.error(500, "删除课程视频失败: " + e.getMessage());
        }
    }
}

