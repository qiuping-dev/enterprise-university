package org.office.starter.controller.admin;

import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.entity.CourseVideo;
import org.office.starter.service.CourseVideoService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 管理员视频审核控制器
 */
@RestController
@RequestMapping("/v1/admin/videos")
public class AdminVideoController {

    private final CourseVideoService courseVideoService;

    public AdminVideoController(CourseVideoService courseVideoService) {
        this.courseVideoService = courseVideoService;
    }

    /**
     * 获取待审核视频列表（分页）
     * GET /v1/admin/videos/pending?page=1&pageSize=10&keyword=关键词
     * 
     * Query Parameters:
     * - page: 页码（默认1）
     * - pageSize: 每页数量（默认10）
     * - keyword: 搜索关键词（可选，搜索视频名称）
     * - enterpriseId: 企业ID筛选（可选）
     * - teacherId: 教师ID筛选（可选）
     * - videoCategory: 视频类型筛选（可选）：course/independent/guest_speech
     */
    @GetMapping("/pending")
    public ApiResponse<PageResponse<CourseVideo>> getPendingVideos(
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long enterpriseId,
            @RequestParam(required = false) Integer teacherId,
            @RequestParam(required = false) String videoCategory) {
        try {
            PageResponse<CourseVideo> result = courseVideoService.getPendingVideos(
                    page, pageSize, keyword, enterpriseId, teacherId, videoCategory);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "获取待审核视频列表失败: " + e.getMessage());
        }
    }

    /**
     * 获取所有视频列表（分页，支持状态筛选）
     * GET /v1/admin/videos?status=pending&page=1&pageSize=10
     * 
     * Query Parameters:
     * - status: 状态筛选（可选）：pending/published/offline
     * - page: 页码（默认1）
     * - pageSize: 每页数量（默认10）
     * - keyword: 搜索关键词（可选）
     * - enterpriseId: 企业ID筛选（可选）
     * - teacherId: 教师ID筛选（可选）
     * - videoCategory: 视频类型筛选（可选）
     */
    @GetMapping
    public ApiResponse<PageResponse<CourseVideo>> getAllVideos(
            @RequestParam(required = false) String status,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long enterpriseId,
            @RequestParam(required = false) Integer teacherId,
            @RequestParam(required = false) String videoCategory) {
        try {
            PageResponse<CourseVideo> result = courseVideoService.getAllVideos(
                    status, page, pageSize, keyword, enterpriseId, teacherId, videoCategory);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "获取视频列表失败: " + e.getMessage());
        }
    }

    /**
     * 审核视频接口
     * POST /v1/admin/videos/{id}/review
     * Content-Type: application/json
     * 
     * Request Body:
     * {
     *   "action": "approve",  // 或 "reject" 或 "offline"
     *   "reason": "审核理由（可选）"
     * }
     * 
     * action 说明：
     * - approve: 审核通过，将状态改为 published
     * - reject: 审核驳回，将状态改为 offline
     * - offline: 下架视频，将状态改为 offline
     */
    @PostMapping("/{id}/review")
    public ApiResponse<CourseVideo> reviewVideo(
            @PathVariable Long id,
            @RequestBody Map<String, Object> reviewData) {
        try {
            // 参数验证
            if (reviewData == null) {
                return ApiResponse.error(400, "请求体不能为空");
            }

            Object actionObj = reviewData.get("action");
            if (actionObj == null) {
                return ApiResponse.error(400, "action 参数不能为空");
            }

            String action = actionObj.toString().trim().toLowerCase();
            if (!action.equals("approve") && !action.equals("reject") && !action.equals("offline")) {
                return ApiResponse.error(400, "action 参数值无效，只能是 approve(通过)、reject(驳回) 或 offline(下架)");
            }

            // 获取 reason 参数（可选）
            String reason = null;
            Object reasonObj = reviewData.get("reason");
            if (reasonObj != null) {
                reason = reasonObj.toString().trim();
                if (reason.isEmpty()) {
                    reason = null;
                }
            }

            // 调用Service层方法进行审核
            CourseVideo result = courseVideoService.reviewVideo(id, action, reason);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "审核视频失败: " + e.getMessage());
        }
    }

    /**
     * 批量审核视频接口
     * POST /v1/admin/videos/batch-review
     * Content-Type: application/json
     * 
     * Request Body:
     * {
     *   "videoIds": [1, 2, 3],
     *   "action": "approve",
     *   "reason": "批量审核通过"
     * }
     */
    @PostMapping("/batch-review")
    public ApiResponse<Map<String, Object>> batchReviewVideos(
            @RequestBody Map<String, Object> batchData) {
        try {
            // 参数验证
            if (batchData == null) {
                return ApiResponse.error(400, "请求体不能为空");
            }

            @SuppressWarnings("unchecked")
            java.util.List<Long> videoIds = (java.util.List<Long>) batchData.get("videoIds");
            if (videoIds == null || videoIds.isEmpty()) {
                return ApiResponse.error(400, "videoIds 参数不能为空");
            }

            Object actionObj = batchData.get("action");
            if (actionObj == null) {
                return ApiResponse.error(400, "action 参数不能为空");
            }

            String action = actionObj.toString().trim().toLowerCase();
            if (!action.equals("approve") && !action.equals("reject") && !action.equals("offline")) {
                return ApiResponse.error(400, "action 参数值无效");
            }

            String reason = null;
            Object reasonObj = batchData.get("reason");
            if (reasonObj != null) {
                reason = reasonObj.toString().trim();
                if (reason.isEmpty()) {
                    reason = null;
                }
            }

            // 调用Service层方法进行批量审核
            Map<String, Object> result = courseVideoService.batchReviewVideos(videoIds, action, reason);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "批量审核视频失败: " + e.getMessage());
        }
    }

    /**
     * 获取视频详情（用于审核页面查看）
     * GET /v1/admin/videos/{id}
     */
    @GetMapping("/{id}")
    public ApiResponse<CourseVideo> getVideoDetail(@PathVariable Long id) {
        try {
            CourseVideo result = courseVideoService.getCourseVideoById(id);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "获取视频详情失败: " + e.getMessage());
        }
    }
}
