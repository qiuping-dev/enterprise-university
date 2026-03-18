package org.office.starter.service.impl;

import org.office.starter.common.PageResponse;
import org.office.starter.dto.ResourceVideoDTO;
import org.office.starter.entity.CourseChapter;
import org.office.starter.entity.CourseVideo;
import org.office.starter.entity.EnterpriseApplication;
import org.office.starter.entity.TeacherInfo;
import org.office.starter.entity.VideoStatistics;
import org.office.starter.repository.CourseChapterRepository;
import org.office.starter.repository.CourseVideoRepository;
import org.office.starter.repository.EnterpriseApplicationRepository;
import org.office.starter.repository.TeacherInfoRepository;
import org.office.starter.repository.VideoStatisticsRepository;
import org.office.starter.service.CourseVideoService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * 课程视频业务实现
 */
@Service
public class CourseVideoServiceImpl implements CourseVideoService {

    private final CourseVideoRepository courseVideoRepository;
    private final CourseChapterRepository courseChapterRepository;
    private final EnterpriseApplicationRepository enterpriseApplicationRepository;
    private final TeacherInfoRepository teacherInfoRepository;
    private final VideoStatisticsRepository videoStatisticsRepository;

    public CourseVideoServiceImpl(CourseVideoRepository courseVideoRepository,
                                  CourseChapterRepository courseChapterRepository,
                                  EnterpriseApplicationRepository enterpriseApplicationRepository,
                                  TeacherInfoRepository teacherInfoRepository,
                                  VideoStatisticsRepository videoStatisticsRepository) {
        this.courseVideoRepository = courseVideoRepository;
        this.courseChapterRepository = courseChapterRepository;
        this.enterpriseApplicationRepository = enterpriseApplicationRepository;
        this.teacherInfoRepository = teacherInfoRepository;
        this.videoStatisticsRepository = videoStatisticsRepository;
    }

    @Override
    @Transactional
    public CourseVideo createCourseVideo(CourseVideo courseVideo) {
        Objects.requireNonNull(courseVideo, "课程视频对象不能为空");
        Objects.requireNonNull(courseVideo.getVideoName(), "视频名称不能为空");
        Objects.requireNonNull(courseVideo.getVideoType(), "视频类型不能为空");
        Objects.requireNonNull(courseVideo.getVideoUrl(), "视频URL不能为空");

        final Long courseChapterId = courseVideo.getCourseChapterId();

        // enterpriseId 可通过 courseChapterId 自动补全（便于前端少传字段）
        if (courseVideo.getEnterpriseId() == null && courseChapterId != null) {
            CourseChapter chapter = courseChapterRepository.findById(courseChapterId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "课程章节不存在: " + courseChapterId
                    ));
            courseVideo.setEnterpriseId(chapter.getEnterpriseId());
        }

        Objects.requireNonNull(courseVideo.getEnterpriseId(), "企业ID不能为空");
        // teacherId 允许为空：为空时视为“企业上传”，用 0 作为占位（数据库字段目前为 NOT NULL）
        if (courseVideo.getTeacherId() == null) {
            courseVideo.setTeacherId(0);
        }

        // 如果是课程视频，需要验证课程章节是否存在
        if (courseChapterId != null) {
            // 如果上面没有触发补全，这里仍需验证章节存在
            if (!courseChapterRepository.existsById(courseChapterId)) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "课程章节不存在: " + courseChapterId);
            }
            // 课程视频的videoCategory应该是"course"
            if (courseVideo.getVideoCategory() == null) {
                courseVideo.setVideoCategory("course");
            }
            courseVideo.setIsIndependent(false);
        } else {
            // 独立视频或嘉宾讲话视频，courseChapterId可以为null
            if (courseVideo.getVideoCategory() == null) {
                courseVideo.setVideoCategory("independent");
            }
            if (courseVideo.getIsIndependent() == null) {
                courseVideo.setIsIndependent(true);
            }
        }
        
        // 设置默认值
        if (courseVideo.getFileSize() == null) {
            courseVideo.setFileSize(0L);
        }
        if (courseVideo.getStatus() == null) {
            courseVideo.setStatus("pending");
        }
        
        return courseVideoRepository.save(courseVideo);
    }

    @Override
    @Transactional
    public CourseVideo updateCourseVideo(Long id, CourseVideo courseVideo) {
        Objects.requireNonNull(id, "ID不能为空");
        Objects.requireNonNull(courseVideo, "课程视频对象不能为空");

        CourseVideo existing = Objects.requireNonNull(getCourseVideoById(id), "课程视频不存在: " + id);

        // 更新字段
        final Long courseChapterId = courseVideo.getCourseChapterId();
        if (courseChapterId != null) {
            // 验证课程章节是否存在
            if (!courseChapterRepository.existsById(courseChapterId)) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "课程章节不存在: " + courseChapterId);
            }
            existing.setCourseChapterId(courseChapterId);
        }
        if (courseVideo.getVideoName() != null) {
            existing.setVideoName(courseVideo.getVideoName());
        }
        if (courseVideo.getVideoType() != null) {
            existing.setVideoType(courseVideo.getVideoType());
        }
        if (courseVideo.getVideoUrl() != null) {
            existing.setVideoUrl(courseVideo.getVideoUrl());
        }
        if (courseVideo.getDuration() != null) {
            existing.setDuration(courseVideo.getDuration());
        }
        if (courseVideo.getFileSize() != null) {
            existing.setFileSize(courseVideo.getFileSize());
        }
        if (courseVideo.getDescription() != null) {
            existing.setDescription(courseVideo.getDescription());
        }

        return courseVideoRepository.save(existing);
    }

    @Override
    public CourseVideo getCourseVideoById(Long id) {
        Objects.requireNonNull(id, "ID不能为空");
        return courseVideoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "课程视频不存在: " + id));
    }

    @Override
    public List<CourseVideo> getCourseVideosByChapterId(Long courseChapterId) {
        Objects.requireNonNull(courseChapterId, "课程章节ID不能为空");
        // 只返回已发布的视频，确保用户端只能看到审核通过的视频
        return courseVideoRepository.findByCourseChapterIdAndStatus(courseChapterId, "published");
    }

    @Override
    public List<CourseVideo> getCourseVideosByChapterIdIncludingUnpublished(Long courseChapterId) {
        Objects.requireNonNull(courseChapterId, "课程章节ID不能为空");
        return courseVideoRepository.findByCourseChapterId(courseChapterId);
    }

    @Override
    @Transactional
    public void deleteCourseVideo(Long id) {
        Objects.requireNonNull(id, "ID不能为空");
        if (!courseVideoRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "课程视频不存在: " + id);
        }
        courseVideoRepository.deleteById(id);
    }

    @Override
    public PageResponse<CourseVideo> getTeacherVideos(Integer teacherId, Long enterpriseId, 
                                                      String videoCategory, String status, 
                                                      Integer page, Integer pageSize) {
        Objects.requireNonNull(teacherId, "教师ID不能为空");
        
        // 默认值处理
        if (page == null || page < 1) {
            page = 1;
        }
        if (pageSize == null || pageSize < 1) {
            pageSize = 10;
        }
        
        // 构建动态查询条件
        Specification<CourseVideo> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            
            // 教师ID筛选（必填）
            predicates.add(cb.equal(root.get("teacherId"), teacherId));
            
            // 企业ID筛选（可选）
            if (enterpriseId != null) {
                predicates.add(cb.equal(root.get("enterpriseId"), enterpriseId));
            }
            
            // 视频类型筛选（可选）
            if (StringUtils.hasText(videoCategory)) {
                predicates.add(cb.equal(root.get("videoCategory"), videoCategory));
            }
            
            // 状态筛选（可选）
            if (StringUtils.hasText(status)) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        
        // 创建分页请求，page从0开始
        Pageable pageable = PageRequest.of(page - 1, pageSize);
        Page<CourseVideo> pageResult = courseVideoRepository.findAll(spec, pageable);
        
        return new PageResponse<>(
            pageResult.getTotalElements(),
            page,
            pageSize,
            pageResult.getContent()
        );
    }

    @Override
    public PageResponse<CourseVideo> getPendingVideos(Integer page, Integer pageSize,
                                                       String keyword, Long enterpriseId,
                                                       Integer teacherId, String videoCategory) {
        // 默认值处理
        if (page == null || page < 1) {
            page = 1;
        }
        if (pageSize == null || pageSize < 1) {
            pageSize = 10;
        }

        // 构建动态查询条件
        Specification<CourseVideo> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // 只查询待审核状态的视频
            predicates.add(cb.equal(root.get("status"), "pending"));

            // 企业ID筛选（可选）
            if (enterpriseId != null) {
                predicates.add(cb.equal(root.get("enterpriseId"), enterpriseId));
            }

            // 教师ID筛选（可选）
            if (teacherId != null) {
                predicates.add(cb.equal(root.get("teacherId"), teacherId));
            }

            // 视频类型筛选（可选）
            if (StringUtils.hasText(videoCategory)) {
                predicates.add(cb.equal(root.get("videoCategory"), videoCategory));
            }

            // 关键词搜索（搜索视频名称）
            if (StringUtils.hasText(keyword)) {
                predicates.add(cb.like(
                    cb.lower(root.get("videoName")), 
                    "%" + keyword.toLowerCase() + "%"
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        // 创建分页请求，按创建时间倒序
        Pageable pageable = PageRequest.of(page - 1, pageSize, Sort.by("createdAt").descending());
        Page<CourseVideo> pageResult = courseVideoRepository.findAll(spec, pageable);

        return new PageResponse<>(
            pageResult.getTotalElements(),
            page,
            pageSize,
            pageResult.getContent()
        );
    }

    @Override
    public PageResponse<CourseVideo> getAllVideos(String status, Integer page, Integer pageSize,
                                                   String keyword, Long enterpriseId,
                                                   Integer teacherId, String videoCategory) {
        // 默认值处理
        if (page == null || page < 1) {
            page = 1;
        }
        if (pageSize == null || pageSize < 1) {
            pageSize = 10;
        }

        // 构建动态查询条件
        Specification<CourseVideo> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // 状态筛选（可选）
            if (StringUtils.hasText(status)) {
                predicates.add(cb.equal(root.get("status"), status));
            }

            // 企业ID筛选（可选）
            if (enterpriseId != null) {
                predicates.add(cb.equal(root.get("enterpriseId"), enterpriseId));
            }

            // 教师ID筛选（可选）
            if (teacherId != null) {
                predicates.add(cb.equal(root.get("teacherId"), teacherId));
            }

            // 视频类型筛选（可选）
            if (StringUtils.hasText(videoCategory)) {
                predicates.add(cb.equal(root.get("videoCategory"), videoCategory));
            }

            // 关键词搜索
            if (StringUtils.hasText(keyword)) {
                predicates.add(cb.like(
                    cb.lower(root.get("videoName")), 
                    "%" + keyword.toLowerCase() + "%"
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        // 创建分页请求，按创建时间倒序
        Pageable pageable = PageRequest.of(page - 1, pageSize, Sort.by("createdAt").descending());
        Page<CourseVideo> pageResult = courseVideoRepository.findAll(spec, pageable);

        return new PageResponse<>(
            pageResult.getTotalElements(),
            page,
            pageSize,
            pageResult.getContent()
        );
    }

    @Override
    @Transactional
    public CourseVideo reviewVideo(Long id, String action, String reason) {
        Objects.requireNonNull(id, "视频ID不能为空");
        Objects.requireNonNull(action, "审核操作不能为空");

        CourseVideo video = getCourseVideoById(id);

        // 根据操作类型更新状态
        switch (action.toLowerCase()) {
            case "approve":
                video.setStatus("published");
                break;
            case "reject":
                // 驳回改为 offline，表示审核未通过
                video.setStatus("offline");
                break;
            case "offline":
                video.setStatus("offline");
                break;
            default:
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                    "无效的审核操作: " + action);
        }

        return courseVideoRepository.save(video);
    }

    @Override
    @Transactional
    public Map<String, Object> batchReviewVideos(List<Long> videoIds, String action, String reason) {
        Objects.requireNonNull(videoIds, "视频ID列表不能为空");
        Objects.requireNonNull(action, "审核操作不能为空");

        int successCount = 0;
        int failCount = 0;
        List<String> errors = new ArrayList<>();

        for (Long videoId : videoIds) {
            try {
                reviewVideo(videoId, action, reason);
                successCount++;
            } catch (Exception e) {
                failCount++;
                errors.add("视频ID " + videoId + ": " + e.getMessage());
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("successCount", successCount);
        result.put("failCount", failCount);
        result.put("totalCount", videoIds.size());
        if (!errors.isEmpty()) {
            result.put("errors", errors);
        }

        return result;
    }

    @Override
    public PageResponse<ResourceVideoDTO> getResourceVideos(
            String videoCategory,
            Long enterpriseId,
            String status,
            Integer page,
            Integer pageSize,
            String keyword) {
        
        // 默认值处理
        if (page == null || page < 1) {
            page = 1;
        }
        if (pageSize == null || pageSize < 1) {
            pageSize = 12;
        }
        // 限制最大每页数量
        if (pageSize > 50) {
            pageSize = 50;
        }
        
        // 默认只返回已发布的视频
        final String finalStatus = StringUtils.hasText(status) ? status : "published";
        final Long finalEnterpriseId = enterpriseId;
        final String finalVideoCategory = videoCategory;
        final String finalKeyword = keyword;
        
        // 构建动态查询条件
        Specification<CourseVideo> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            
            // 只返回非课程视频（排除 course 类型）
            predicates.add(cb.notEqual(root.get("videoCategory"), "course"));
            // 或者使用：predicates.add(cb.or(
            //     cb.equal(root.get("videoCategory"), "independent"),
            //     cb.equal(root.get("videoCategory"), "guest_speech")
            // ));
            
            // 企业ID筛选（可选）
            if (finalEnterpriseId != null) {
                predicates.add(cb.equal(root.get("enterpriseId"), finalEnterpriseId));
            }
            
            // 视频类型筛选（可选）
            if (StringUtils.hasText(finalVideoCategory)) {
                predicates.add(cb.equal(root.get("videoCategory"), finalVideoCategory));
            }
            
            // 状态筛选
            if (StringUtils.hasText(finalStatus)) {
                predicates.add(cb.equal(root.get("status"), finalStatus));
            }
            
            // 关键词搜索（可选，按视频名称搜索）
            if (StringUtils.hasText(finalKeyword)) {
                predicates.add(cb.like(
                    cb.lower(root.get("videoName")),
                    "%" + finalKeyword.toLowerCase() + "%"
                ));
            }
            
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        
        // 创建分页请求，page从0开始，按创建时间倒序
        Pageable pageable = PageRequest.of(page - 1, pageSize, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<CourseVideo> pageResult = courseVideoRepository.findAll(spec, pageable);
        
        List<CourseVideo> videos = pageResult.getContent();
        
        // 如果查询结果为空，直接返回空列表
        if (videos.isEmpty()) {
            return new PageResponse<>(
                pageResult.getTotalElements(),
                page,
                pageSize,
                new ArrayList<>()
            );
        }
        
        // 批量查询关联数据
        // 1. 收集所有企业ID和教师ID
        Set<Long> enterpriseIds = videos.stream()
            .map(CourseVideo::getEnterpriseId)
            .filter(Objects::nonNull)
            .collect(Collectors.toSet());
        
        Set<Integer> teacherIds = videos.stream()
            .map(CourseVideo::getTeacherId)
            .filter(Objects::nonNull)
            // 0 代表企业上传，无需查询教师信息
            .filter(id -> id != 0)
            .collect(Collectors.toSet());
        
        Set<Long> videoIds = videos.stream()
            .map(CourseVideo::getId)
            .filter(Objects::nonNull)
            .collect(Collectors.toSet());
        
        // 2. 批量查询企业信息
        final Map<Long, EnterpriseApplication> enterpriseMap;
        if (!enterpriseIds.isEmpty()) {
            List<EnterpriseApplication> enterprises = enterpriseApplicationRepository.findAllById(enterpriseIds);
            enterpriseMap = enterprises.stream()
                .collect(Collectors.toMap(EnterpriseApplication::getId, e -> e, (e1, e2) -> e1));
        } else {
            enterpriseMap = new HashMap<>();
        }
        
        // 3. 批量查询教师信息
        final Map<Integer, TeacherInfo> teacherMap;
        if (!teacherIds.isEmpty()) {
            List<TeacherInfo> teachers = teacherInfoRepository.findAllById(teacherIds);
            teacherMap = teachers.stream()
                .collect(Collectors.toMap(TeacherInfo::getId, t -> t, (t1, t2) -> t1));
        } else {
            teacherMap = new HashMap<>();
        }
        
        // 4. 批量查询统计数据
        final Map<Long, VideoStatistics> statisticsMap;
        if (!videoIds.isEmpty()) {
            List<VideoStatistics> statistics = videoStatisticsRepository.findByVideoIdIn(new ArrayList<>(videoIds));
            statisticsMap = statistics.stream()
                .collect(Collectors.toMap(VideoStatistics::getVideoId, s -> s, (s1, s2) -> s1));
        } else {
            statisticsMap = new HashMap<>();
        }
        
        // 5. 转换为DTO
        List<ResourceVideoDTO> dtoList = videos.stream().map(video -> {
            ResourceVideoDTO dto = new ResourceVideoDTO();
            
            // 基础字段
            dto.setId(video.getId());
            dto.setCourseChapterId(video.getCourseChapterId());
            dto.setVideoName(video.getVideoName());
            dto.setVideoCategory(video.getVideoCategory());
            dto.setVideoType(video.getVideoType());
            dto.setVideoUrl(video.getVideoUrl());
            dto.setDuration(video.getDuration());
            dto.setFileSize(video.getFileSize());
            dto.setDescription(video.getDescription());
            dto.setEnterpriseId(video.getEnterpriseId());
            dto.setTeacherId(video.getTeacherId());
            dto.setTags(video.getTags());
            dto.setStatus(video.getStatus());
            dto.setIsIndependent(video.getIsIndependent());
            
            // 嘉宾讲话相关字段
            dto.setEventName(video.getEventName());
            dto.setEventTheme(video.getEventTheme());
            dto.setEventDate(video.getEventDate());
            dto.setEventLocation(video.getEventLocation());
            
            // 关联字段
            if (video.getEnterpriseId() != null) {
                EnterpriseApplication enterprise = enterpriseMap.get(video.getEnterpriseId());
                if (enterprise != null) {
                    dto.setEnterpriseName(enterprise.getCompanyName());
                } else {
                    dto.setEnterpriseName("未知企业");
                }
            }
            
            if (video.getTeacherId() != null) {
                TeacherInfo teacher = teacherMap.get(video.getTeacherId());
                if (teacher != null) {
                    dto.setTeacherName(teacher.getFullName());
                    // 如果有头像字段，可以在这里设置
                    // dto.setTeacherAvatar(teacher.getAvatar());
                } else if (video.getTeacherId() == 0) {
                    dto.setTeacherName("企业上传");
                } else {
                    dto.setTeacherName("未知教师");
                }
            } else {
                // 兼容历史数据：teacherId 为空也视为企业上传
                dto.setTeacherName("企业上传");
            }
            
            // 统计字段
            if (video.getId() != null) {
                VideoStatistics statistics = statisticsMap.get(video.getId());
                if (statistics != null) {
                    dto.setPlayCount(statistics.getPlayCount());
                    dto.setLearnerCount(statistics.getLearnerCount());
                    dto.setAverageRating(statistics.getAverageRating());
                }
            }
            
            // 时间字段
            dto.setCreatedAt(video.getCreatedAt());
            dto.setUpdatedAt(video.getUpdatedAt());
            
            return dto;
        }).collect(Collectors.toList());
        
        return new PageResponse<>(
            pageResult.getTotalElements(),
            page,
            pageSize,
            dtoList
        );
    }
}

