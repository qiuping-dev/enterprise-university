package org.office.starter.service;

import org.office.starter.common.PageResponse;
import org.office.starter.dto.ResourceVideoDTO;
import org.office.starter.entity.CourseVideo;

import java.util.List;

/**
 * 课程视频业务接口
 */
public interface CourseVideoService {

    /**
     * 创建课程视频
     * @param courseVideo 视频对象
     * @return 创建的视频
     */
    CourseVideo createCourseVideo(CourseVideo courseVideo);

    /**
     * 更新课程视频
     * @param id 视频ID
     * @param courseVideo 视频对象
     * @return 更新后的视频
     */
    CourseVideo updateCourseVideo(Long id, CourseVideo courseVideo);

    /**
     * 根据ID查询课程视频
     */
    CourseVideo getCourseVideoById(Long id);

    /**
     * 根据课程章节ID查询所有视频
     */
    List<CourseVideo> getCourseVideosByChapterId(Long courseChapterId);

    /**
     * 根据课程章节ID查询所有视频（包含未审核/下架等状态）
     * 用于企业端/教师端管理视角展示
     */
    List<CourseVideo> getCourseVideosByChapterIdIncludingUnpublished(Long courseChapterId);

    /**
     * 删除课程视频
     * @param id 视频ID
     */
    void deleteCourseVideo(Long id);

    /**
     * 获取教师的视频列表（分页）
     * @param teacherId 教师ID
     * @param enterpriseId 企业ID（可选）
     * @param videoCategory 视频类型（可选）：course/independent/guest_speech
     * @param status 状态（可选）：pending/published/offline
     * @param page 页码
     * @param pageSize 每页数量
     * @return 分页结果
     */
    PageResponse<CourseVideo> getTeacherVideos(Integer teacherId, Long enterpriseId, 
                                               String videoCategory, String status, 
                                               Integer page, Integer pageSize);

    /**
     * 获取待审核视频列表（分页）
     * @param page 页码
     * @param pageSize 每页数量
     * @param keyword 搜索关键词（可选）
     * @param enterpriseId 企业ID筛选（可选）
     * @param teacherId 教师ID筛选（可选）
     * @param videoCategory 视频类型筛选（可选）
     * @return 分页结果
     */
    PageResponse<CourseVideo> getPendingVideos(Integer page, Integer pageSize, 
                                               String keyword, Long enterpriseId, 
                                               Integer teacherId, String videoCategory);

    /**
     * 获取所有视频列表（分页，支持状态筛选）
     * @param status 状态筛选（可选）
     * @param page 页码
     * @param pageSize 每页数量
     * @param keyword 搜索关键词（可选）
     * @param enterpriseId 企业ID筛选（可选）
     * @param teacherId 教师ID筛选（可选）
     * @param videoCategory 视频类型筛选（可选）
     * @return 分页结果
     */
    PageResponse<CourseVideo> getAllVideos(String status, Integer page, Integer pageSize,
                                          String keyword, Long enterpriseId, 
                                          Integer teacherId, String videoCategory);

    /**
     * 审核视频
     * @param id 视频ID
     * @param action 审核操作：approve(通过)、reject(驳回)、offline(下架)
     * @param reason 审核理由（可选）
     * @return 审核后的视频对象
     */
    CourseVideo reviewVideo(Long id, String action, String reason);

    /**
     * 批量审核视频
     * @param videoIds 视频ID列表
     * @param action 审核操作
     * @param reason 审核理由（可选）
     * @return 包含成功和失败数量的结果
     */
    java.util.Map<String, Object> batchReviewVideos(java.util.List<Long> videoIds, String action, String reason);

    /**
     * 获取资源库视频列表（用户角色使用，所有企业的非课程视频）
     * @param videoCategory 视频类型（可选）：independent（专题讲座）或 guest_speech（知识分享）
     * @param enterpriseId 企业ID（可选，按企业筛选）
     * @param status 状态（可选，默认published）
     * @param page 页码
     * @param pageSize 每页数量
     * @param keyword 搜索关键词（可选，按视频名称搜索）
     * @return 分页视频列表（包含企业名称、教师名称、统计数据）
     */
    PageResponse<ResourceVideoDTO> getResourceVideos(
            String videoCategory,
            Long enterpriseId,
            String status,
            Integer page,
            Integer pageSize,
            String keyword);
}

