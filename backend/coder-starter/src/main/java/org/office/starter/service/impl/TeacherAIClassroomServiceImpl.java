package org.office.starter.service.impl;

import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import org.office.starter.common.PageResponse;
import org.office.starter.dto.*;
import org.office.starter.entity.*;
import org.office.starter.exception.BusinessException;
import org.office.starter.repository.*;
import org.office.starter.service.TeacherAIClassroomService;
import org.office.starter.service.UserCourseProgressService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 教师AI教室服务实现类
 */
@Service
@Transactional
public class TeacherAIClassroomServiceImpl implements TeacherAIClassroomService {

    private static final Logger logger = LoggerFactory.getLogger(TeacherAIClassroomServiceImpl.class);
    /**
     * 企业用户（教师AI教室范围内）允许的用户类型
     */
    private static final List<String> ENTERPRISE_USER_TYPES = List.of("scholar", "teacher");
    /**
     * 教师-企业匹配状态：1-讲师已同意（视为已授权可访问）
     */
    private static final int TEACHER_ENTERPRISE_AUTHORIZED_STATUS = 1;

    /**
     * 教师可访问企业范围（统一使用 enterpriseId：AiPlus 的企业ID）
     */
    private static class TeacherEnterpriseScope {
        private final List<Long> allowedEnterpriseIds;
        /**
         * 如果请求中带了 enterpriseId 参数，会在校验通过后被“归一化”为 enterpriseId（AiPlus企业ID）。
         * 为 null 表示查询全部允许企业。
         */
        private final Long resolvedEnterpriseId;

        private TeacherEnterpriseScope(List<Long> allowedEnterpriseIds, Long resolvedEnterpriseId) {
            this.allowedEnterpriseIds = allowedEnterpriseIds;
            this.resolvedEnterpriseId = resolvedEnterpriseId;
        }
    }

    private final UserRepository userRepository;
    private final TeacherInfoRepository teacherInfoRepository;
    private final TeacherEnterpriseRepository teacherEnterpriseRepository;
    private final UserDailyStudyDurationRepository userDailyStudyDurationRepository;
    private final UserCourseRepository userCourseRepository;
    private final ExamAttemptRepository examAttemptRepository;
    private final CourseChapterRepository courseChapterRepository;
    private final ExamRepository examRepository;
    private final EnterpriseApplicationRepository enterpriseApplicationRepository;
    private final RegistrationRecordRepository registrationRecordRepository;
    private final CourseVideoRepository courseVideoRepository;
    private final UserVideoWatchRecordRepository userVideoWatchRecordRepository;
    private final UserCourseProgressService userCourseProgressService;
    private final CertificateRepository certificateRepository;
    private final EnterpriseRepository enterpriseRepository;

    public TeacherAIClassroomServiceImpl(
            UserRepository userRepository,
            TeacherInfoRepository teacherInfoRepository,
            TeacherEnterpriseRepository teacherEnterpriseRepository,
            UserDailyStudyDurationRepository userDailyStudyDurationRepository,
            UserCourseRepository userCourseRepository,
            UserCourseProgressService userCourseProgressService,
            ExamAttemptRepository examAttemptRepository,
            CourseChapterRepository courseChapterRepository,
            ExamRepository examRepository,
            EnterpriseApplicationRepository enterpriseApplicationRepository,
            RegistrationRecordRepository registrationRecordRepository,
            CourseVideoRepository courseVideoRepository,
            UserVideoWatchRecordRepository userVideoWatchRecordRepository,
            CertificateRepository certificateRepository,
            EnterpriseRepository enterpriseRepository) {
        this.userRepository = userRepository;
        this.teacherInfoRepository = teacherInfoRepository;
        this.teacherEnterpriseRepository = teacherEnterpriseRepository;
        this.userDailyStudyDurationRepository = userDailyStudyDurationRepository;
        this.userCourseRepository = userCourseRepository;
        this.userCourseProgressService = userCourseProgressService;
        this.examAttemptRepository = examAttemptRepository;
        this.courseChapterRepository = courseChapterRepository;
        this.examRepository = examRepository;
        this.enterpriseApplicationRepository = enterpriseApplicationRepository;
        this.registrationRecordRepository = registrationRecordRepository;
        this.courseVideoRepository = courseVideoRepository;
        this.userVideoWatchRecordRepository = userVideoWatchRecordRepository;
        this.certificateRepository = certificateRepository;
        this.enterpriseRepository = enterpriseRepository;
    }

    @Override
    public int backfillCompletedUserCourses(Long userId, Long enterpriseId, Double threshold, Boolean dryRun) {
        // 1) 权限校验 + 企业范围
        TeacherEnterpriseScope scope = validateTeacherAndResolveEnterpriseScope(userId, enterpriseId);
        List<Long> allowedEnterpriseIds = scope.allowedEnterpriseIds;
        List<Long> queryEnterpriseIds = scope.resolvedEnterpriseId != null
                ? Collections.singletonList(scope.resolvedEnterpriseId)
                : allowedEnterpriseIds;

        double th = (threshold == null) ? 95.0 : threshold;
        if (th < 0) th = 0;
        if (th > 100) th = 100;
        boolean isDryRun = Boolean.TRUE.equals(dryRun);

        // 2) 快速批量更新：根课程进度已达标的，直接写回uc.status=2
        if (isDryRun) {
            // dry-run 下用候选数量估算（不写库）
            List<Long> candidates = userCourseRepository.findBackfillCandidateUserCourseIds(queryEnterpriseIds, th, 5000);
            return candidates == null ? 0 : candidates.size();
        }

        int updated = 0;
        try {
            updated += userCourseRepository.backfillCompletedStatusByRootProgress(queryEnterpriseIds, th);
        } catch (Exception e) {
            logger.warn("批量回填UserCourse完成状态失败: enterpriseIds={}, threshold={}, err={}", queryEnterpriseIds, th, e.getMessage());
        }

        // 3) 兜底：对仍未完成但章节高进度的少量记录，逐条按“整体进度”判断并写回
        // 目的：覆盖根章节进度缺失/异常、但实际已完成的视频数据导致整体进度已满的情况
        try {
            List<Long> candidateUserCourseIds = userCourseRepository.findBackfillCandidateUserCourseIds(queryEnterpriseIds, th, 2000);
            if (candidateUserCourseIds != null && !candidateUserCourseIds.isEmpty()) {
                List<UserCourse> ucs = userCourseRepository.findAllById(candidateUserCourseIds);
                for (UserCourse uc : ucs) {
                    if (uc == null) continue;
                    if (uc.getDeletedAt() != null) continue;
                    Integer st = uc.getStatus();
                    if (st != null && (st == 0 || st == 2)) continue;
                    Long uid = uc.getUserId();
                    Long cid = uc.getCourseId();
                    if (uid == null || cid == null) continue;
                    try {
                        java.math.BigDecimal overall = userCourseProgressService.getCourseOverallProgress(uid, cid);
                        if (overall != null && overall.doubleValue() >= th) {
                            uc.setStatus(2);
                            userCourseRepository.save(uc);
                            updated += 1;
                        }
                    } catch (Exception ignored) {
                        // ignore single row
                    }
                }
            }
        } catch (Exception e) {
            logger.warn("兜底回填UserCourse完成状态失败: enterpriseIds={}, threshold={}, err={}", queryEnterpriseIds, th, e.getMessage());
        }

        return updated;
    }

    /**
     * 验证教师权限并获取关联的企业ID列表
     * 授权边界：只允许访问 TeacherEnterprise 中 matchStatus=1（讲师已同意）的企业。
     *
     * 注意：报名表/观看记录/User.enterpriseId 仅用于判定“企业用户”，不用于扩展教师可访问企业范围（避免数据存在性导致越权）。
     */
    private TeacherEnterpriseScope validateTeacherAndResolveEnterpriseScope(Long userId, Long requestEnterpriseId) {
        Objects.requireNonNull(userId, "userId不能为空");

        // 1. 验证用户类型
        User user = userRepository.findById(userId)
                .orElseThrow(() -> {
                    logger.error("用户不存在 - userId: {}", userId);
                    return new BusinessException("用户不存在");
                });

        if (!"teacher".equals(user.getUserType())) {
            logger.warn("用户不是教师角色 - userId: {}, userType: {}", userId, user.getUserType());
            throw new BusinessException("无权限访问教师功能");
        }

        // 2. 获取教师信息
        TeacherInfo teacherInfo = teacherInfoRepository
                .findFirstByUserIdOrderByCreatedAtDesc(String.valueOf(userId))
                .orElseThrow(() -> {
                    logger.error("未找到教师信息 - userId: {}", userId);
                    return new BusinessException("未找到教师信息");
                });

        // 3. 获取已授权（讲师已同意）的企业申请ID列表（wcu_enterprise_applications.id）
        List<TeacherEnterprise> teacherEnterprises = teacherEnterpriseRepository
                .findByTeacherInfoIdAndMatchStatus(teacherInfo.getId(), TEACHER_ENTERPRISE_AUTHORIZED_STATUS);

        if (teacherEnterprises.isEmpty()) {
            logger.warn("教师未关联任何已授权企业 - teacherInfoId: {}", teacherInfo.getId());
            throw new BusinessException("教师未关联任何企业");
        }

        List<Long> authorizedEnterpriseApplicationIds = teacherEnterprises.stream()
                .map(TeacherEnterprise::getEnterpriseApplicationId)
                .filter(Objects::nonNull)
                .distinct()
                .collect(Collectors.toList());

        // 4. 将 enterprise_application_id 映射为 enterprise_id（AiPlus企业ID）
        // 修复点：前端筛选/报名/用户表等多处使用 enterprise_id（AiPlus企业ID），但教师关联表存的是 enterprise_application_id
        // 避免空安全/可空ID导致的类型告警
        List<EnterpriseApplication> applications = enterpriseApplicationRepository.findAllById(new ArrayList<>(authorizedEnterpriseApplicationIds));
        Map<Long, EnterpriseApplication> appMap = applications.stream()
                .collect(Collectors.toMap(EnterpriseApplication::getId, a -> a, (a, b) -> a));

        // appId -> enterpriseId（AiPlus）映射；如果 enterpriseId 为空，则尝试用 user_id（历史数据兼容 + 满足“按user_id取值”的修复诉求）
        Map<Long, Long> appIdToEnterpriseId = new HashMap<>();
        List<Long> allowedEnterpriseIds = new ArrayList<>();
        for (Long appId : authorizedEnterpriseApplicationIds) {
            EnterpriseApplication app = appMap.get(appId);
            if (app == null) {
                logger.warn("教师关联的企业申请不存在，跳过: enterpriseApplicationId={}", appId);
                continue;
            }

            Long enterpriseId = app.getEnterpriseId();
            if (enterpriseId == null) {
                String userIdStr = app.getUserId();
                if (userIdStr != null && !userIdStr.trim().isEmpty()) {
                    try {
                        enterpriseId = Long.parseLong(userIdStr.trim());
                    } catch (NumberFormatException ignored) {
                        // ignore
                    }
                }
            }

            if (enterpriseId != null) {
                appIdToEnterpriseId.put(appId, enterpriseId);
                allowedEnterpriseIds.add(enterpriseId);
            } else {
                logger.warn("企业申请缺少 enterpriseId 且 user_id 无法解析为数字，跳过: enterpriseApplicationId={}", appId);
            }
        }

        allowedEnterpriseIds = allowedEnterpriseIds.stream().distinct().collect(Collectors.toList());
        if (allowedEnterpriseIds.isEmpty()) {
            throw new BusinessException("教师未关联任何有效企业");
        }

        // 5. 如果提供了企业ID：支持两种传参（兼容）
        // - 直接传 enterprise_id（AiPlus企业ID）
        // - 误传 enterprise_application_id（企业申请表主键），自动映射为 enterprise_id
        Long resolvedEnterpriseId = null;
        if (requestEnterpriseId != null) {
            if (allowedEnterpriseIds.contains(requestEnterpriseId)) {
                resolvedEnterpriseId = requestEnterpriseId;
            } else if (appIdToEnterpriseId.containsKey(requestEnterpriseId)) {
                resolvedEnterpriseId = appIdToEnterpriseId.get(requestEnterpriseId);
            } else {
                logger.warn("无权访问该企业的数据 - userId: {}, requestEnterpriseId: {}, allowedEnterpriseIds(enterprise_id): {}, allowedEnterpriseApplicationIds: {}",
                        userId, requestEnterpriseId, allowedEnterpriseIds, authorizedEnterpriseApplicationIds);
                throw new BusinessException("无权访问该企业的数据");
            }
        }

        return new TeacherEnterpriseScope(allowedEnterpriseIds, resolvedEnterpriseId);
    }

    /**
     * 将 enterprise_id（AiPlus企业ID）映射为企业申请ID列表（wcu_enterprise_applications.id）
     * 说明：course_video 等历史表可能以 enterprise_application_id 作为企业外键。
     */
    private List<Long> resolveEnterpriseApplicationIdsByEnterpriseIds(List<Long> enterpriseIds) {
        if (enterpriseIds == null || enterpriseIds.isEmpty()) {
            return Collections.emptyList();
        }
        try {
            List<EnterpriseApplication> apps = enterpriseApplicationRepository.findByEnterpriseIdIn(enterpriseIds);
            if (apps == null || apps.isEmpty()) {
                return Collections.emptyList();
            }
            return apps.stream()
                    .map(EnterpriseApplication::getId)
                    .filter(Objects::nonNull)
                    .distinct()
                    .collect(Collectors.toList());
        } catch (Exception e) {
            logger.warn("根据enterpriseId映射企业申请ID失败: enterpriseIds={}, error={}", enterpriseIds, e.getMessage());
            return Collections.emptyList();
        }
    }


    /**
     * 根据企业ID列表获取企业用户ID列表（学者+教师）
     * 支持三种方式关联：
     * 1. 通过报名表（registration_record）关联
     * 2. 通过视频学习记录（user_video_watch_record -> course_video）关联
     * 3. 通过User表的enterpriseId字段直接查询
     * @param enterpriseIds 企业ID列表
     * @param excludeUserId 需要排除的用户ID（如当前登录教师自己的ID，可为null）
     */
    private List<Long> getEnterpriseUserIdsByEnterpriseIds(List<Long> enterpriseIds, Long excludeUserId) {
        if (enterpriseIds == null || enterpriseIds.isEmpty()) {
            return Collections.emptyList();
        }

        // 兼容历史数据：部分表的 enterprise_id 字段可能存的是 enterprise_application_id
        // 这里将两类ID做并集查询，仅用于“同一企业范围”的等价匹配，不扩大教师可访问企业范围。
        List<Long> enterpriseApplicationIds = resolveEnterpriseApplicationIdsByEnterpriseIds(enterpriseIds);
        Set<Long> enterpriseIdUnionSet = new LinkedHashSet<>();
        enterpriseIdUnionSet.addAll(enterpriseIds);
        if (enterpriseApplicationIds != null) {
            enterpriseIdUnionSet.addAll(enterpriseApplicationIds);
        }
        List<Long> enterpriseIdUnion = new ArrayList<>(enterpriseIdUnionSet);

        Set<Long> userIdSet = new HashSet<>();

        // 方式1：报名通过的用户
        List<Long> registrationUserIds = registrationRecordRepository
                .findDistinctUserIdByEnterpriseIdInAndStatus(enterpriseIdUnion, 1);
        if (registrationUserIds != null) {
            userIdSet.addAll(registrationUserIds);
        }

        // 方式2：观看过企业视频的用户
        // 兼容历史数据：course_video.enterprise_id 可能混存 enterprise_id 或 enterprise_application_id
        List<Long> videoIds = courseVideoRepository.findVideoIdsByEnterpriseIdIn(enterpriseIdUnion);
        if (videoIds != null && !videoIds.isEmpty()) {
            List<Long> watchUserIds = userVideoWatchRecordRepository.findDistinctUserIdByVideoIdIn(videoIds);
            if (watchUserIds != null) {
                userIdSet.addAll(watchUserIds);
            }
        }

        // 方式3：User.enterpriseId 直归属（仅 scholar+teacher）
        List<String> enterpriseIdStrs = enterpriseIdUnion.stream().map(String::valueOf).collect(Collectors.toList());
        for (String userType : ENTERPRISE_USER_TYPES) {
            List<User> users = userRepository.findByEnterpriseIdInAndUserType(enterpriseIdStrs, userType);
            if (users != null) {
                users.forEach(u -> userIdSet.add(u.getId()));
            }
        }

        if (excludeUserId != null) {
            userIdSet.remove(excludeUserId);
        }

        if (userIdSet.isEmpty()) {
            return Collections.emptyList();
        }

        // 最终只保留 scholar/teacher（避免脏数据把 admin 等类型混入）
        List<User> users = userRepository.findByIdIn(new ArrayList<>(userIdSet));
        return users.stream()
                .filter(u -> u != null && u.getUserType() != null && ENTERPRISE_USER_TYPES.contains(u.getUserType()))
                .map(User::getId)
                .distinct()
                .collect(Collectors.toList());
    }

    /**
     * 构建“企业用户”查询条件（数据库侧分页）
     * - userType in (scholar,teacher)
     * - enterpriseId 直归属 OR 报名通过 OR 观看企业视频
     * - 排除当前教师自己（可选）
     * - keyword：username/phone/email like
     */
    private Specification<User> buildEnterpriseUserSpecification(List<Long> enterpriseIds,
                                                                 List<Long> videoEnterpriseApplicationIds,
                                                                 Long excludeUserId,
                                                                 String keyword) {
        final List<Long> safeEnterpriseIds = (enterpriseIds == null) ? Collections.emptyList() : enterpriseIds;
        final List<Long> safeEnterpriseApplicationIds = (videoEnterpriseApplicationIds == null) ? Collections.emptyList() : videoEnterpriseApplicationIds;
        // 兼容历史数据：部分表的 enterprise_id 字段可能存的是 enterprise_application_id
        final Set<Long> enterpriseIdUnionSet = new LinkedHashSet<>();
        enterpriseIdUnionSet.addAll(safeEnterpriseIds);
        enterpriseIdUnionSet.addAll(safeEnterpriseApplicationIds);
        final List<Long> enterpriseIdUnion = new ArrayList<>(enterpriseIdUnionSet);
        final List<String> enterpriseIdUnionStrs = enterpriseIdUnion.stream()
                .map(String::valueOf)
                .collect(Collectors.toList());

        return (root, query, cb) -> {
            // 某些工具链/静态检查认为 query 可能为 null；实际运行中通常不为 null（findAll/findOne 会传入）。
            if (query == null) {
                return cb.conjunction();
            }

            List<Predicate> predicates = new ArrayList<>();

            // 只允许 scholar/teacher
            predicates.add(root.get("userType").in(ENTERPRISE_USER_TYPES));

            // 排除当前教师自己
            if (excludeUserId != null) {
                predicates.add(cb.notEqual(root.get("id"), excludeUserId));
            }

            // 关键词搜索（姓名/手机号/邮箱）
            if (keyword != null && !keyword.trim().isEmpty()) {
                String keywordPattern = "%" + keyword.trim() + "%";
                Predicate namePredicate = cb.like(root.get("username"), keywordPattern);
                Predicate phonePredicate = cb.like(root.get("phone"), keywordPattern);
                Predicate emailPredicate = cb.like(root.get("email"), keywordPattern);
                predicates.add(cb.or(namePredicate, phonePredicate, emailPredicate));
            }

            // enterpriseId 直归属
            Predicate directEnterprisePredicate = enterpriseIdUnionStrs.isEmpty()
                    ? cb.disjunction()
                    : root.get("enterpriseId").in(enterpriseIdUnionStrs);

            // 报名通过（registration_record）
            Subquery<Long> regSub = query.subquery(Long.class);
            Root<RegistrationRecord> regRoot = regSub.from(RegistrationRecord.class);
            regSub.select(regRoot.get("userId"));
            regSub.where(cb.and(
                    cb.equal(regRoot.get("userId"), root.get("id")),
                    regRoot.get("enterpriseId").in(enterpriseIdUnion),
                    cb.equal(regRoot.get("status"), 1)
            ));
            Predicate registrationExists = cb.exists(regSub);

            // 看过企业视频（watch_record.videoId in (select v.id where v.enterpriseId in ... )）
            Subquery<Long> videoIdSub = query.subquery(Long.class);
            Root<CourseVideo> videoRoot = videoIdSub.from(CourseVideo.class);
            videoIdSub.select(videoRoot.get("id"));
            // 兼容：course_video.enterprise_id 可能混存 enterprise_id 或 enterprise_application_id
            videoIdSub.where(enterpriseIdUnion.isEmpty()
                    ? cb.disjunction()
                    : videoRoot.get("enterpriseId").in(enterpriseIdUnion));

            Subquery<Long> watchSub = query.subquery(Long.class);
            Root<UserVideoWatchRecord> watchRoot = watchSub.from(UserVideoWatchRecord.class);
            watchSub.select(watchRoot.get("userId"));
            watchSub.where(cb.and(
                    cb.equal(watchRoot.get("userId"), root.get("id")),
                    watchRoot.get("videoId").in(videoIdSub)
            ));
            Predicate watchExists = cb.exists(watchSub);

            predicates.add(cb.or(directEnterprisePredicate, registrationExists, watchExists));

            query.distinct(true);
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    @Override
    public PageResponse<StudentDTO> getStudents(Long userId, Integer page, Integer pageSize,
                                                Long enterpriseId, String keyword, String status) {
        try {
            // 1. 权限验证并获取企业ID列表
            TeacherEnterpriseScope scope = validateTeacherAndResolveEnterpriseScope(userId, enterpriseId);
            List<Long> allowedEnterpriseIds = scope.allowedEnterpriseIds;

            // 2. 如果指定了企业ID，只查询该企业；否则查询所有关联企业
            List<Long> queryEnterpriseIds = scope.resolvedEnterpriseId != null
                    ? Collections.singletonList(scope.resolvedEnterpriseId)
                    : allowedEnterpriseIds;
            
            // 3. 构建“企业用户”查询条件（数据库侧分页）
            List<Long> videoEnterpriseApplicationIds = resolveEnterpriseApplicationIdsByEnterpriseIds(queryEnterpriseIds);
            // 用户列表：如果当前教师本身也属于企业用户范围（teacher/scholar），则不应排除
            Specification<User> spec = buildEnterpriseUserSpecification(queryEnterpriseIds, videoEnterpriseApplicationIds, null, keyword);

            // 4. 分页查询
            Pageable pageable = PageRequest.of(page - 1, pageSize);
            Page<User> userPage = userRepository.findAll(spec, pageable);

            // 5. 转换为DTO并填充统计数据
            List<StudentDTO> studentDTOs = userPage.getContent().stream()
                    .map(this::convertToStudentDTO)
                    .collect(Collectors.toList());

            // 6. 批量查询学习统计数据（优化性能）
            enrichStudentStatistics(studentDTOs);

            return new PageResponse<>(
                    userPage.getTotalElements(),
                    page,
                    pageSize,
                    studentDTOs
            );
        } catch (Exception e) {
            logger.error("获取学生列表失败 - userId: {}", userId, e);
            throw e;
        }
    }

    /**
     * 转换为StudentDTO
     */
    private StudentDTO convertToStudentDTO(User user) {
        StudentDTO dto = new StudentDTO();
        dto.setId(user.getId());
        // 返回前端的 name 取 wcu_user.name（为空再兜底 username）
        String displayName = (user.getName() != null && !user.getName().trim().isEmpty())
                ? user.getName().trim()
                : user.getUsername();
        dto.setName(displayName);
        dto.setPhone(user.getPhone());
        dto.setEmail(user.getEmail());
        dto.setUserType(user.getUserType());
        dto.setCreatedAt(user.getCreatedAt());
        
        if (user.getEnterpriseId() != null) {
            try {
                dto.setEnterpriseId(Long.parseLong(user.getEnterpriseId()));
                // 查询企业名称
                enterpriseApplicationRepository.findFirstByEnterpriseIdOrderByStatusDescCreatedAtDesc(dto.getEnterpriseId())
                        .ifPresent(enterprise -> dto.setEnterpriseName(enterprise.getCompanyName()));
            } catch (NumberFormatException e) {
                logger.warn("无效的企业ID: {}", user.getEnterpriseId());
            }
        }
        
        return dto;
    }

    /**
     * 填充学生统计数据
     */
    private void enrichStudentStatistics(List<StudentDTO> studentDTOs) {
        if (studentDTOs.isEmpty()) {
            return;
        }

        try {
            List<Long> studentIds = studentDTOs.stream()
                    .map(StudentDTO::getId)
                    .collect(Collectors.toList());

            // 批量查询学时统计
            Map<Long, Long> totalDurationMap = new HashMap<>();
            Map<Long, LocalDate> lastStudyDateMap = new HashMap<>();
            
            for (Long studentId : studentIds) {
                try {
                    Long totalDuration = userDailyStudyDurationRepository.sumTotalDurationByStudentId(studentId);
                    totalDurationMap.put(studentId, totalDuration != null ? totalDuration : 0L);
                    
                    LocalDate lastStudyDate = userDailyStudyDurationRepository.findLastStudyDateByStudentId(studentId);
                    if (lastStudyDate != null) {
                        lastStudyDateMap.put(studentId, lastStudyDate);
                    }
                } catch (Exception e) {
                    logger.warn("查询学生 {} 的学时统计失败", studentId, e);
                    totalDurationMap.put(studentId, 0L);
                }
            }

            // 批量查询课程统计
            List<UserCourse> userCourses = userCourseRepository.findByUserIdIn(studentIds);
            Map<Long, Integer> completedCoursesMap = new HashMap<>();
            Map<Long, Integer> inProgressCoursesMap = new HashMap<>();
            
            for (UserCourse userCourse : userCourses) {
                if (userCourse == null || userCourse.getUserId() == null) {
                    continue;
                }
                Long uid = userCourse.getUserId();
                if (userCourse.getStatus() == null) {
                    continue;
                }
                if (userCourse.getStatus() == 2) { // 已完成
                    completedCoursesMap.put(uid, completedCoursesMap.getOrDefault(uid, 0) + 1);
                } else if (userCourse.getStatus() == 1) { // 进行中
                    inProgressCoursesMap.put(uid, inProgressCoursesMap.getOrDefault(uid, 0) + 1);
                }
            }

            // 填充统计数据
            for (StudentDTO dto : studentDTOs) {
                if (dto == null || dto.getId() == null) {
                    continue;
                }
                Long studentId = dto.getId();
                
                // 累计学时（转换为小时）
                Long totalSeconds = totalDurationMap.getOrDefault(studentId, 0L);
                dto.setTotalHours(totalSeconds / 3600.0);
                
                // 课程统计
                dto.setCoursesCompleted(completedCoursesMap.getOrDefault(studentId, 0));
                dto.setCoursesInProgress(inProgressCoursesMap.getOrDefault(studentId, 0));
                
                // 最后学习时间
                LocalDate lastStudyDate = lastStudyDateMap.get(studentId);
                if (lastStudyDate != null) {
                    dto.setLastStudyTime(lastStudyDate.atStartOfDay());
                }
            }
        } catch (Exception e) {
            logger.error("填充学生统计数据失败", e);
            // 不抛出异常，返回空统计数据
        }
    }

    @Override
    public StudentDetailDTO getStudentDetail(Long userId, Long studentId) {
        // 1. 权限验证并获取企业ID列表
        TeacherEnterpriseScope scope = validateTeacherAndResolveEnterpriseScope(userId, null);
        List<Long> allowedEnterpriseIds = scope.allowedEnterpriseIds;
        List<Long> videoEnterpriseApplicationIds = resolveEnterpriseApplicationIdsByEnterpriseIds(allowedEnterpriseIds);

        // 2. 校验目标用户是否属于“企业用户”范围（学者+教师，报名/视频/直归属并集）
        Specification<User> allowSpec = (root, query, cb) -> cb.equal(root.get("id"), studentId);
        // 详情查询同“用户列表”口径：不排除当前教师，避免教师点击到自己时被误拒绝
        Specification<User> scopeSpec = buildEnterpriseUserSpecification(allowedEnterpriseIds, videoEnterpriseApplicationIds, null, null);
        User student = userRepository.findOne(scopeSpec.and(allowSpec))
                .orElseThrow(() -> new BusinessException("无权访问该用户的数据"));

        // 4. 构建详情DTO
        StudentDetailDTO detail = new StudentDetailDTO();
        detail.setId(student.getId());
        // 返回前端的 name 取 wcu_user.name（为空再兜底 username）
        String displayName = (student.getName() != null && !student.getName().trim().isEmpty())
                ? student.getName().trim()
                : student.getUsername();
        detail.setName(displayName);
        detail.setPhone(student.getPhone());
        detail.setEmail(student.getEmail());
        detail.setUserType(student.getUserType());
        detail.setCreatedAt(student.getCreatedAt());
        
        if (student.getEnterpriseId() != null) {
            try {
                detail.setEnterpriseId(Long.parseLong(student.getEnterpriseId()));
                enterpriseApplicationRepository.findFirstByEnterpriseIdOrderByStatusDescCreatedAtDesc(detail.getEnterpriseId())
                        .ifPresent(enterprise -> detail.setEnterpriseName(enterprise.getCompanyName()));
            } catch (NumberFormatException e) {
                logger.warn("无效的企业ID: {}", student.getEnterpriseId());
            }
        }

        // 填充学习进度
        List<CourseProgressDTO> courseProgress = getCourseProgress(studentId);
        detail.setCourseProgress(courseProgress);

        // 填充学时统计
        StudyHoursDTO studyHours = getStudyHours(studentId);
        detail.setStudyHours(studyHours);

        // 填充成绩统计
        GradeStatisticsDTO gradeStats = getGradeStatistics(studentId);
        detail.setGradeStatistics(gradeStats);

        // 填充考试记录
        List<ExamRecordDTO> examRecords = getExamRecords(studentId);
        detail.setExamRecords(examRecords);

        // 填充证书信息
        List<CertificateDTO> certificates = getCertificates(studentId);
        detail.setCertificates(certificates);

        return detail;
    }

    /**
     * 获取课程进度
     */
    private List<CourseProgressDTO> getCourseProgress(Long studentId) {
        List<UserCourse> userCourses = userCourseRepository.findByUserId(studentId);
        
        return userCourses.stream()
                .filter(uc -> uc.getDeletedAt() == null)
                .map(uc -> {
                    CourseProgressDTO dto = new CourseProgressDTO();
                    Long courseId = uc.getCourseId();
                    dto.setCourseId(courseId);
                    dto.setStatus(uc.getStatus());
                    dto.setEnrolledAt(uc.getCreatedAt());
                    
                    // 查询课程名称
                    if (courseId != null) {
                        courseChapterRepository.findById(courseId)
                                .ifPresent(course -> dto.setCourseName(course.getName()));
                    }
                    
                    // 查询学习时长
                    Long totalDuration = userDailyStudyDurationRepository.sumTotalDurationByStudentId(studentId);
                    if (totalDuration != null) {
                        dto.setStudyHours(totalDuration / 3600.0);
                    }
                    
                    // TODO: 查询进度百分比（需要从UserCourseChapterProgress表查询）
                    dto.setProgress(BigDecimal.ZERO);
                    
                    return dto;
                })
                .collect(Collectors.toList());
    }

    /**
     * 获取学时统计
     */
    private StudyHoursDTO getStudyHours(Long studentId) {
        StudyHoursDTO dto = new StudyHoursDTO();
        
        // 总学时
        Long totalSeconds = userDailyStudyDurationRepository.sumTotalDurationByStudentId(studentId);
        dto.setTotalHours(totalSeconds != null ? totalSeconds / 3600.0 : 0.0);
        
        // 本周学时
        LocalDate now = LocalDate.now();
        LocalDate weekStart = now.minusDays(now.getDayOfWeek().getValue() - 1);
        Long weekSeconds = userDailyStudyDurationRepository.sumDurationByStudentIdsAndDateRange(
                Collections.singletonList(studentId), weekStart, now);
        dto.setThisWeekHours(weekSeconds != null ? weekSeconds / 3600.0 : 0.0);
        
        // 本月学时
        LocalDate monthStart = now.withDayOfMonth(1);
        Long monthSeconds = userDailyStudyDurationRepository.sumDurationByStudentIdsAndDateRange(
                Collections.singletonList(studentId), monthStart, now);
        dto.setThisMonthHours(monthSeconds != null ? monthSeconds / 3600.0 : 0.0);
        
        // 每日学习数据（最近30天）
        LocalDate startDate = now.minusDays(30);
        List<Object[]> dailyData = userDailyStudyDurationRepository.sumDurationByDate(studentId, startDate, now);
        List<DailyStudyDataDTO> dailyStudyData = dailyData.stream()
                .map(data -> {
                    LocalDate date = (LocalDate) data[0];
                    Long seconds = ((Number) data[1]).longValue();
                    return new DailyStudyDataDTO(
                            date.format(DateTimeFormatter.ISO_DATE),
                            seconds / 3600.0
                    );
                })
                .collect(Collectors.toList());
        dto.setDailyData(dailyStudyData);
        
        return dto;
    }

    /**
     * 获取成绩统计
     */
    private GradeStatisticsDTO getGradeStatistics(Long studentId) {
        GradeStatisticsDTO dto = new GradeStatisticsDTO();
        
        List<ExamAttempt> attempts = examAttemptRepository.findByUserId(studentId.intValue());
        List<ExamAttempt> completedAttempts = attempts.stream()
                .filter(a -> a.getStatus() == 1 && a.getTotalScore() != null)
                .collect(Collectors.toList());
        
        dto.setTotalExams(completedAttempts.size());
        
        long passedCount = completedAttempts.stream()
                .filter(a -> Boolean.TRUE.equals(a.getIsPassed()))
                .count();
        dto.setPassedExams((int) passedCount);
        
        if (!completedAttempts.isEmpty()) {
            BigDecimal totalScore = completedAttempts.stream()
                    .map(ExamAttempt::getTotalScore)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            dto.setAverageScore(totalScore.divide(
                    BigDecimal.valueOf(completedAttempts.size()), 2, RoundingMode.HALF_UP));
            
            dto.setHighestScore(completedAttempts.stream()
                    .map(ExamAttempt::getTotalScore)
                    .max(BigDecimal::compareTo)
                    .orElse(BigDecimal.ZERO));
            
            dto.setLowestScore(completedAttempts.stream()
                    .map(ExamAttempt::getTotalScore)
                    .min(BigDecimal::compareTo)
                    .orElse(BigDecimal.ZERO));
        } else {
            dto.setAverageScore(BigDecimal.ZERO);
            dto.setHighestScore(BigDecimal.ZERO);
            dto.setLowestScore(BigDecimal.ZERO);
        }
        
        dto.setPassRate(completedAttempts.isEmpty() ? 0.0 :
                (double) passedCount / completedAttempts.size());
        
        return dto;
    }

    /**
     * 获取考试记录
     */
    private List<ExamRecordDTO> getExamRecords(Long studentId) {
        List<ExamAttempt> attempts = examAttemptRepository.findByUserIdOrderByFinishedAtDesc(studentId.intValue());
        
        return attempts.stream()
                .filter(a -> a.getStatus() == 1) // 只返回已完成的
                .map(attempt -> {
                    ExamRecordDTO dto = new ExamRecordDTO();
                    dto.setId(attempt.getId());
                    Integer examId = attempt.getExamId();
                    dto.setExamId(examId);
                    dto.setScore(attempt.getTotalScore());
                    dto.setIsPassed(attempt.getIsPassed());
                    dto.setCompletedAt(attempt.getFinishedAt());
                    dto.setAttemptNumber(attempt.getAttemptNumber());
                    
                    // 查询考试名称
                    if (examId != null) {
                        examRepository.findById(examId)
                                .ifPresent(exam -> dto.setExamName(exam.getTitle()));
                    }
                    
                    return dto;
                })
                .collect(Collectors.toList());
    }

    /**
     * 获取证书信息（从证书表查询，一考一证）
     */
    private List<CertificateDTO> getCertificates(Long studentId) {
        return certificateRepository.findByUserIdOrderByIssuedAtDesc(studentId.intValue())
                .stream()
                .map(cert -> {
                    CertificateDTO dto = new CertificateDTO();
                    dto.setId(cert.getId());
                    dto.setExamId(cert.getExamId());
                    dto.setExamName(cert.getCourseName());
                    dto.setCertificateNumber(cert.getCertificateNumber());
                    dto.setIssuedAt(cert.getIssuedAt());
                    dto.setCertificateUrl(cert.getCertificateUrl());
                    dto.setHolderName(cert.getHolderName());
                    dto.setHolderGender(cert.getHolderGender());
                    dto.setCourseName(cert.getCourseName());
                    // 从 wcu_enterprise 表实时补全企业名称和法人
                    dto.setUniversityName(cert.getUniversityName());
                    dto.setPrincipalName(cert.getPrincipalName());
                    if (cert.getEnterpriseId() != null && cert.getEnterpriseId() > 0) {
                        enterpriseRepository.findById(cert.getEnterpriseId())
                            .ifPresent(ent -> {
                                if (ent.getName() != null && !ent.getName().isBlank()) {
                                    dto.setUniversityName(ent.getName());
                                }
                                String name = ent.getLegalPersonName();
                                if (name == null || name.isBlank()) name = ent.getContactPerson();
                                if (name != null && !name.isBlank()) dto.setPrincipalName(name);
                            });
                    }
                    dto.setScore(cert.getScore());
                    dto.setVerifyCode(cert.getVerifyCode());
                    dto.setPdfGenerationStatus(cert.getPdfGenerationStatus());
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public TeacherDashboardStatsDTO getDashboardStats(Long userId, Long enterpriseId, String timePeriod) {
        // 1. 权限验证
        TeacherEnterpriseScope scope = validateTeacherAndResolveEnterpriseScope(userId, enterpriseId);
        List<Long> allowedEnterpriseIds = scope.allowedEnterpriseIds;
        List<Long> queryEnterpriseIds = scope.resolvedEnterpriseId != null
                ? Collections.singletonList(scope.resolvedEnterpriseId)
                : allowedEnterpriseIds;

        // 2. 获取企业用户ID列表（口径与“用户列表”一致：如果当前教师属于企业用户范围，不排除自己）
        List<Long> studentIds = getEnterpriseUserIdsByEnterpriseIds(queryEnterpriseIds, null);

        // 如果没有任何企业用户，直接返回空统计（避免 IN () 查询异常）
        if (studentIds.isEmpty()) {
            TeacherDashboardStatsDTO stats = new TeacherDashboardStatsDTO();
            stats.setTotalStudents(0L);
            stats.setTotalHours(0.0);
            stats.setAverageHours(0.0);
            stats.setActiveStudents(0L);
            stats.setActivityRate(0.0);
            stats.setHourDistribution(Collections.emptyList());
            stats.setTrendData(Collections.emptyList());
            return stats;
        }

        // 3. 计算时间范围
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = calculateStartDate(timePeriod, endDate);

        // 4. 统计总学生数
        long totalStudents = studentIds.size();

        // 5. 统计总学时
        Long totalSeconds = userDailyStudyDurationRepository.sumDurationByStudentIdsAndDateRange(
                studentIds, startDate, endDate);
        Double totalHours = totalSeconds != null ? totalSeconds / 3600.0 : 0.0;

        // 6. 计算平均学时
        Double averageHours = totalStudents > 0 ? totalHours / totalStudents : 0.0;

        // 7. 统计活跃学生数（最近7天有学习记录）
        LocalDate activeStartDate = LocalDate.now().minusDays(7);
        Long activeStudentsCount = userDailyStudyDurationRepository.countDistinctStudentsByDateRange(
                studentIds, activeStartDate, endDate);
        long activeStudents = activeStudentsCount != null ? activeStudentsCount : 0;

        // 8. 计算活跃率
        Double activityRate = totalStudents > 0
                ? (double) activeStudents / totalStudents
                : 0.0;

        // 9. 统计学时分布
        List<HourDistributionDTO> hourDistribution = calculateHourDistribution(studentIds);

        // 10. 统计趋势数据
        List<TrendDataDTO> trendData = calculateTrendData(studentIds, timePeriod);

        // 11. 构建返回DTO
        TeacherDashboardStatsDTO stats = new TeacherDashboardStatsDTO();
        stats.setTotalStudents(totalStudents);
        stats.setTotalHours(totalHours);
        stats.setAverageHours(averageHours);
        stats.setActiveStudents(activeStudents);
        stats.setActivityRate(activityRate);
        stats.setHourDistribution(hourDistribution);
        stats.setTrendData(trendData);

        return stats;
    }

    /**
     * 计算开始日期
     */
    private LocalDate calculateStartDate(String timePeriod, LocalDate endDate) {
        switch (timePeriod != null ? timePeriod.toLowerCase() : "week") {
            case "month":
                return endDate.minusMonths(1);
            case "year":
                return endDate.minusYears(1);
            case "week":
            default:
                return endDate.minusWeeks(1);
        }
    }

    /**
     * 计算学时分布
     */
    private List<HourDistributionDTO> calculateHourDistribution(List<Long> studentIds) {
        Map<String, Long> distribution = new HashMap<>();
        distribution.put("0-10h", 0L);
        distribution.put("10-50h", 0L);
        distribution.put("50-100h", 0L);
        distribution.put("100h+", 0L);

        for (Long studentId : studentIds) {
            Long totalSeconds = userDailyStudyDurationRepository.sumTotalDurationByStudentId(studentId);
            double totalHours = totalSeconds != null ? totalSeconds / 3600.0 : 0.0;

            if (totalHours < 10) {
                distribution.put("0-10h", distribution.get("0-10h") + 1);
            } else if (totalHours < 50) {
                distribution.put("10-50h", distribution.get("10-50h") + 1);
            } else if (totalHours < 100) {
                distribution.put("50-100h", distribution.get("50-100h") + 1);
            } else {
                distribution.put("100h+", distribution.get("100h+") + 1);
            }
        }

        return distribution.entrySet().stream()
                .map(entry -> new HourDistributionDTO(entry.getKey(), entry.getValue()))
                .collect(Collectors.toList());
    }

    /**
     * 计算趋势数据
     */
    private List<TrendDataDTO> calculateTrendData(List<Long> studentIds, String timePeriod) {
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = calculateStartDate(timePeriod, endDate);

        // 按日期分组统计
        Map<String, Double> dailyHoursMap = new HashMap<>();
        
        for (Long studentId : studentIds) {
            List<Object[]> dailyData = userDailyStudyDurationRepository.sumDurationByDate(
                    studentId, startDate, endDate);
            
            for (Object[] data : dailyData) {
                LocalDate date = (LocalDate) data[0];
                Long seconds = ((Number) data[1]).longValue();
                String dateStr = date.format(DateTimeFormatter.ISO_DATE);
                double hours = seconds / 3600.0;
                dailyHoursMap.put(dateStr, dailyHoursMap.getOrDefault(dateStr, 0.0) + hours);
            }
        }

        return dailyHoursMap.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(entry -> new TrendDataDTO(entry.getKey(), entry.getValue()))
                .collect(Collectors.toList());
    }

    @Override
    public TeacherAnalyticsDTO getAnalytics(Long userId, Long enterpriseId, String timePeriod) {
        // 1. 权限验证
        TeacherEnterpriseScope scope = validateTeacherAndResolveEnterpriseScope(userId, enterpriseId);
        List<Long> allowedEnterpriseIds = scope.allowedEnterpriseIds;
        List<Long> queryEnterpriseIds = scope.resolvedEnterpriseId != null
                ? Collections.singletonList(scope.resolvedEnterpriseId)
                : allowedEnterpriseIds;

        // 2. 获取企业用户ID列表（口径与“用户列表”一致：如果当前教师属于企业用户范围，不排除自己）
        List<Long> studentIds = getEnterpriseUserIdsByEnterpriseIds(queryEnterpriseIds, null);

        // 如果没有任何企业用户，直接返回空分析（避免 IN () 查询异常）
        if (studentIds.isEmpty()) {
            TeacherAnalyticsDTO analytics = new TeacherAnalyticsDTO();
            analytics.setActivityRate(0.0);
            analytics.setAverageCompletionRate(0.0);
            analytics.setAverageScore(BigDecimal.ZERO);
            analytics.setKnowledgeMastery(new HashMap<>());
            analytics.setActivityTrend(Collections.emptyList());

            CompletionAnalysisDTO completion = new CompletionAnalysisDTO();
            completion.setTotalCourses(0);
            completion.setCompletedCourses(0);
            completion.setInProgressCourses(0);
            completion.setAverageCompletionRate(0.0);
            analytics.setCompletionAnalysis(completion);

            analytics.setGradeDistribution(Collections.emptyList());
            analytics.setSuggestions(Collections.emptyList());
            return analytics;
        }

        // 3. 分析学习活跃度
        ActivityAnalysisDTO activity = analyzeActivity(studentIds, timePeriod);

        // 4. 分析课程完成情况（含按课程聚合的图表数据）
        CompletionAnalysisDTO completion = analyzeCompletion(studentIds);

        // 5. 分析成绩分布
        GradeAnalysisDTO grades = analyzeGrades(studentIds, timePeriod);

        // 6. 生成学习建议
        List<SuggestionDTO> suggestions = generateSuggestions(activity, completion, grades);

        // 7. 构建返回DTO
        TeacherAnalyticsDTO analytics = new TeacherAnalyticsDTO();
        analytics.setActivityRate(activity.getActivityRate());
        analytics.setAverageCompletionRate(completion.getAverageCompletionRate());
        analytics.setAverageScore(grades.getAverageScore());
        analytics.setKnowledgeMastery(calculateKnowledgeMastery(grades, completion));
        analytics.setActivityTrend(activity.getTrend());
        analytics.setCompletionAnalysis(completion);
        analytics.setGradeDistribution(grades.getDistribution());
        analytics.setSuggestions(suggestions);

        return analytics;
    }

    /**
     * 分析学习活跃度
     */
    private ActivityAnalysisDTO analyzeActivity(List<Long> studentIds, String timePeriod) {
        ActivityAnalysisDTO dto = new ActivityAnalysisDTO();
        dto.setTotalStudents((long) studentIds.size());

        if (studentIds == null || studentIds.isEmpty()) {
            dto.setActiveStudents(0L);
            dto.setActivityRate(0.0);
            dto.setTrend(Collections.emptyList());
            return dto;
        }

        LocalDate endDate = LocalDate.now();
        LocalDate startDate = calculateStartDate(timePeriod, endDate);

        Long activeCount = userDailyStudyDurationRepository.countDistinctStudentsByDateRange(
                studentIds, startDate, endDate);
        dto.setActiveStudents(activeCount != null ? activeCount : 0);

        dto.setActivityRate(dto.getTotalStudents() > 0
                ? (double) dto.getActiveStudents() / dto.getTotalStudents()
                : 0.0);

        // 活跃度趋势（按日期统计活跃学生数 -> 转为活跃率）
        dto.setTrend(calculateActivityTrend(studentIds, startDate, endDate, dto.getTotalStudents()));

        return dto;
    }

    /**
     * 活跃度趋势（0-1）
     */
    private List<ActivityTrendDTO> calculateActivityTrend(List<Long> studentIds,
                                                          LocalDate startDate,
                                                          LocalDate endDate,
                                                          Long totalStudents) {
        if (studentIds == null || studentIds.isEmpty() || totalStudents == null || totalStudents <= 0) {
            return Collections.emptyList();
        }
        List<Object[]> rows = userDailyStudyDurationRepository.countDistinctStudentsByDateGroup(studentIds, startDate, endDate);
        if (rows == null || rows.isEmpty()) {
            return Collections.emptyList();
        }
        return rows.stream()
                .filter(Objects::nonNull)
                .map(r -> {
                    LocalDate date = (LocalDate) r[0];
                    Long active = (r[1] == null) ? 0L : ((Number) r[1]).longValue();
                    double rate = (double) active / totalStudents;
                    return new ActivityTrendDTO(date.format(DateTimeFormatter.ISO_DATE), rate);
                })
                .sorted(Comparator.comparing(ActivityTrendDTO::getDate))
                .collect(Collectors.toList());
    }

    /**
     * 分析课程完成情况
     */
    private CompletionAnalysisDTO analyzeCompletion(List<Long> studentIds) {
        CompletionAnalysisDTO dto = new CompletionAnalysisDTO();
        if (studentIds == null || studentIds.isEmpty()) {
            dto.setTotalCourses(0);
            dto.setCompletedCourses(0);
            dto.setInProgressCourses(0);
            dto.setAverageCompletionRate(0.0);
            dto.setCourses(Collections.emptyList());
            return dto;
        }

        // 1) 汇总统计（以用户-课程关联为口径）
        // 完成口径（兼容历史数据）：uc.status=2 或 “根课程进度”(章节进度表中 course_id=uc.course_id) >= 95
        final double completionThreshold = 95.0;
        Object[] totals = userCourseRepository.countCourseStatusTotalsByUserIdsWithRootProgress(studentIds, completionThreshold);
        long total = 0;
        long completed = 0;
        long inProgress = 0;
        if (totals != null && totals.length >= 3) {
            total = totals[0] == null ? 0L : ((Number) totals[0]).longValue();
            completed = totals[1] == null ? 0L : ((Number) totals[1]).longValue();
            inProgress = totals[2] == null ? 0L : ((Number) totals[2]).longValue();
        }
        dto.setTotalCourses((int) total);
        dto.setCompletedCourses((int) completed);
        dto.setInProgressCourses((int) inProgress);
        dto.setAverageCompletionRate(total > 0 ? (double) completed / total : 0.0);

        // 2) 按课程聚合，生成图表明细
        List<Object[]> courseAgg = userCourseRepository.countCourseCompletionByUserIdsGroupByCourseIdWithRootProgress(studentIds, completionThreshold);
        if (courseAgg == null || courseAgg.isEmpty()) {
            dto.setCourses(Collections.emptyList());
            return dto;
        }

        List<Long> courseIds = courseAgg.stream()
                .filter(Objects::nonNull)
                .map(r -> (r[0] == null) ? null : ((Number) r[0]).longValue())
                .filter(Objects::nonNull)
                .filter(id -> id > 0)
                .distinct()
                .collect(Collectors.toList());

        Map<Long, String> courseNameMap = new HashMap<>();
        if (!courseIds.isEmpty()) {
            List<CourseChapter> chapters = courseChapterRepository.findAllById(courseIds);
            for (CourseChapter c : chapters) {
                if (c != null && c.getId() != null) {
                    courseNameMap.put(c.getId(), c.getName());
                }
            }
        }

        List<CourseCompletionDTO> courses = courseAgg.stream()
                .filter(Objects::nonNull)
                .map(r -> {
                    Long courseId = r[0] == null ? null : ((Number) r[0]).longValue();
                    if (courseId == null || courseId <= 0) {
                        return null;
                    }
                    long students = r[1] == null ? 0L : ((Number) r[1]).longValue();
                    long cpl = r[2] == null ? 0L : ((Number) r[2]).longValue();
                    // long ip = r[3] == null ? 0L : ((Number) r[3]).longValue();
                    double ratePercent = students > 0 ? ((double) cpl / students) * 100.0 : 0.0;
                    String name = courseNameMap.getOrDefault(courseId, "课程" + courseId);
                    return new CourseCompletionDTO(courseId, name, ratePercent, students);
                })
                .filter(Objects::nonNull)
                // 默认按参与人数降序，图表更稳定；人数相同按courseId排序
                .sorted(Comparator
                        .comparing(CourseCompletionDTO::getStudents, Comparator.nullsLast(Comparator.reverseOrder()))
                        .thenComparing(CourseCompletionDTO::getCourseId, Comparator.nullsLast(Comparator.naturalOrder())))
                .collect(Collectors.toList());

        dto.setCourses(courses);

        return dto;
    }

    /**
     * 分析成绩分布
     */
    private GradeAnalysisDTO analyzeGrades(List<Long> studentIds, String timePeriod) {
        GradeAnalysisDTO dto = new GradeAnalysisDTO();

        List<Integer> studentIdInts = studentIds.stream()
                .map(Long::intValue)
                .collect(Collectors.toList());

        // 计算时间范围
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = calculateStartDate(timePeriod, endDate);
        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(23, 59, 59);

        // 根据时间范围查询考试记录
        List<ExamAttempt> attempts = examAttemptRepository
                .findByUserIdInAndFinishedAtBetweenOrderByFinishedAtDesc(
                        studentIdInts, startDateTime, endDateTime);
        List<ExamAttempt> completedAttempts = attempts.stream()
                .filter(a -> a.getStatus() == 1 && a.getTotalScore() != null)
                .collect(Collectors.toList());

        if (!completedAttempts.isEmpty()) {
            BigDecimal totalScore = completedAttempts.stream()
                    .map(ExamAttempt::getTotalScore)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            dto.setAverageScore(totalScore.divide(
                    BigDecimal.valueOf(completedAttempts.size()), 2, RoundingMode.HALF_UP));
        } else {
            dto.setAverageScore(BigDecimal.ZERO);
        }

        // 成绩分布
        Map<String, Long> distribution = new HashMap<>();
        distribution.put("0-60", 0L);
        distribution.put("60-80", 0L);
        distribution.put("80-90", 0L);
        distribution.put("90-100", 0L);

        for (ExamAttempt attempt : completedAttempts) {
            BigDecimal score = attempt.getTotalScore();
            if (score.compareTo(BigDecimal.valueOf(90)) >= 0) {
                distribution.put("90-100", distribution.get("90-100") + 1);
            } else if (score.compareTo(BigDecimal.valueOf(80)) >= 0) {
                distribution.put("80-90", distribution.get("80-90") + 1);
            } else if (score.compareTo(BigDecimal.valueOf(60)) >= 0) {
                distribution.put("60-80", distribution.get("60-80") + 1);
            } else {
                distribution.put("0-60", distribution.get("0-60") + 1);
            }
        }

        List<GradeDistributionDTO> gradeDistribution = distribution.entrySet().stream()
                .map(entry -> new GradeDistributionDTO(entry.getKey(), entry.getValue()))
                .collect(Collectors.toList());
        dto.setDistribution(gradeDistribution);

        return dto;
    }

    /**
     * 计算知识点掌握度
     */
    private Map<String, Double> calculateKnowledgeMastery(GradeAnalysisDTO grades,
                                                          CompletionAnalysisDTO completion) {
        // 现有数据源限制下，先给出“可计算且真实”的总体掌握度：
        // - 有考试成绩：以平均分（0-100）作为总体掌握度
        // - 无考试成绩：以平均完成率（0-1）换算成百分比作为总体掌握度
        Double mastery = 0.0;
        if (grades != null && grades.getAverageScore() != null) {
            try {
                mastery = grades.getAverageScore().doubleValue();
            } catch (Exception ignored) {
                mastery = 0.0;
            }
        } else if (completion != null && completion.getAverageCompletionRate() != null) {
            mastery = completion.getAverageCompletionRate() * 100.0;
        }
        // clamp
        if (mastery == null || mastery.isNaN() || mastery.isInfinite()) {
            mastery = 0.0;
        }
        mastery = Math.max(0.0, Math.min(100.0, mastery));

        Map<String, Double> map = new HashMap<>();
        map.put("overall", mastery);
        return map;
    }

    /**
     * 生成学习建议
     */
    private List<SuggestionDTO> generateSuggestions(ActivityAnalysisDTO activity,
                                                     CompletionAnalysisDTO completion,
                                                     GradeAnalysisDTO grades) {
        List<SuggestionDTO> suggestions = new ArrayList<>();

        // 活跃度建议
        if (activity.getActivityRate() < 0.3) {
            suggestions.add(new SuggestionDTO("activity", "学习活跃度较低",
                    "建议鼓励学生增加学习频率，提高学习活跃度", "high"));
        }

        // 完成率建议
        if (completion.getAverageCompletionRate() < 0.5) {
            suggestions.add(new SuggestionDTO("completion", "课程完成率较低",
                    "建议关注学生的学习进度，及时提供帮助", "high"));
        }

        // 成绩建议
        if (grades.getAverageScore().compareTo(BigDecimal.valueOf(60)) < 0) {
            suggestions.add(new SuggestionDTO("grade", "平均成绩偏低",
                    "建议加强学习辅导，提高考试成绩", "high"));
        }

        return suggestions;
    }

    @Override
    public PageResponse<StudentAssessmentDTO> getStudentAssessments(Long userId, Long enterpriseId,
                                                                     Integer page, Integer pageSize) {
        // 1. 权限验证
        TeacherEnterpriseScope scope = validateTeacherAndResolveEnterpriseScope(userId, enterpriseId);
        List<Long> allowedEnterpriseIds = scope.allowedEnterpriseIds;
        List<Long> queryEnterpriseIds = scope.resolvedEnterpriseId != null
                ? Collections.singletonList(scope.resolvedEnterpriseId)
                : allowedEnterpriseIds;

        // 2. 获取企业用户ID列表（排除教师自己的ID）
        List<Long> studentIds = getEnterpriseUserIdsByEnterpriseIds(queryEnterpriseIds, userId);

        // 3. 分页查询学生
        List<User> students = userRepository.findByIdIn(studentIds);
        
        // 手动分页
        int start = (page - 1) * pageSize;
        if (start >= students.size()) {
            return new PageResponse<>(
                    (long) students.size(),
                    page,
                    pageSize,
                    Collections.emptyList()
            );
        }
        int end = Math.min(start + pageSize, students.size());
        List<User> pagedStudents = students.subList(start, end);

        // 4. 为每个学生查询考试记录和证书
        List<StudentAssessmentDTO> assessments = pagedStudents.stream()
                .map(student -> {
                    StudentAssessmentDTO dto = new StudentAssessmentDTO();
                    dto.setStudentId(student.getId());
                    // 返回前端的 name 取 wcu_user.name（为空再兜底 username）
                    String displayName = (student.getName() != null && !student.getName().trim().isEmpty())
                            ? student.getName().trim()
                            : student.getUsername();
                    dto.setStudentName(displayName);

                    // 查询考试记录
                    List<ExamRecordDTO> examRecords = getExamRecords(student.getId());
                    dto.setExamAttempts(examRecords);

                    // 查询证书
                    List<CertificateDTO> certificates = getCertificates(student.getId());
                    dto.setCertificates(certificates);

                    return dto;
                })
                .collect(Collectors.toList());

        return new PageResponse<>(
                (long) students.size(),
                page,
                pageSize,
                assessments
        );
    }
}
