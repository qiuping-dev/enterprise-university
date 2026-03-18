package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.dto.ResourceVideoDTO;
import org.office.starter.service.CourseVideoService;
import org.springframework.web.bind.annotation.*;

/**
 * 资源库视频控制器
 * 用于用户角色访问资源库中的非课程视频（专题讲座和知识分享）
 */
@RestController
@RequestMapping("/resource")
public class ResourceVideoController {

    private final CourseVideoService courseVideoService;

    public ResourceVideoController(CourseVideoService courseVideoService) {
        this.courseVideoService = courseVideoService;
    }

    /**
     * 获取资源库视频列表（所有企业的非课程视频）
     * GET /api/resource/videos
     * 
     * @param videoCategory 视频类型筛选（可选）：independent（专题讲座）/guest_speech（知识分享）
     * @param enterpriseId 企业ID（可选，按企业筛选）
     * @param status 状态筛选（可选）：pending/published/offline，默认只返回published
     * @param page 页码（可选，默认1）
     * @param pageSize 每页数量（可选，默认12）
     * @param keyword 搜索关键词（可选，按视频名称搜索）
     * @return 分页视频列表
     */
    @GetMapping("/videos")
    public ApiResponse<PageResponse<ResourceVideoDTO>> getResourceVideos(
            @RequestParam(required = false) String videoCategory, // independent 或 guest_speech
            @RequestParam(required = false) Long enterpriseId, // 可选，按企业筛选
            @RequestParam(required = false, defaultValue = "published") String status,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "12") Integer pageSize,
            @RequestParam(required = false) String keyword) {
        try {
            // 只返回已发布的视频
            if (!"published".equals(status)) {
                status = "published";
            }
            
            PageResponse<ResourceVideoDTO> result = courseVideoService.getResourceVideos(
                    videoCategory, enterpriseId, status, page, pageSize, keyword);
            
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "获取视频列表失败: " + e.getMessage());
        }
    }

    /**
     * 获取专题讲座视频列表（快捷接口）
     * GET /api/resource/videos/lecture
     * 
     * @param enterpriseId 企业ID（可选，按企业筛选）
     * @param page 页码（可选，默认1）
     * @param pageSize 每页数量（可选，默认12）
     * @param keyword 搜索关键词（可选）
     * @return 分页视频列表
     */
    @GetMapping("/videos/lecture")
    public ApiResponse<PageResponse<ResourceVideoDTO>> getLectureVideos(
            @RequestParam(required = false) Long enterpriseId,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "12") Integer pageSize,
            @RequestParam(required = false) String keyword) {
        try {
            PageResponse<ResourceVideoDTO> result = courseVideoService.getResourceVideos(
                    "independent", enterpriseId, "published", page, pageSize, keyword);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "获取专题讲座视频列表失败: " + e.getMessage());
        }
    }

    /**
     * 获取知识分享视频列表（快捷接口）
     * GET /api/resource/videos/knowledge
     * 
     * @param enterpriseId 企业ID（可选，按企业筛选）
     * @param page 页码（可选，默认1）
     * @param pageSize 每页数量（可选，默认12）
     * @param keyword 搜索关键词（可选）
     * @return 分页视频列表
     */
    @GetMapping("/videos/knowledge")
    public ApiResponse<PageResponse<ResourceVideoDTO>> getKnowledgeShareVideos(
            @RequestParam(required = false) Long enterpriseId,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "12") Integer pageSize,
            @RequestParam(required = false) String keyword) {
        try {
            PageResponse<ResourceVideoDTO> result = courseVideoService.getResourceVideos(
                    "guest_speech", enterpriseId, "published", page, pageSize, keyword);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "获取知识分享视频列表失败: " + e.getMessage());
        }
    }
}
