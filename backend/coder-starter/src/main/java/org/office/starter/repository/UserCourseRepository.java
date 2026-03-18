package org.office.starter.repository;

import org.office.starter.entity.UserCourse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/**
 * 用户课程关联 Repository
 */
@Repository
public interface UserCourseRepository extends JpaRepository<UserCourse, Long>, JpaSpecificationExecutor<UserCourse> {
    
    /**
     * 根据用户ID查询用户课程关联列表
     */
    List<UserCourse> findByUserId(Long userId);
    
    /**
     * 根据企业ID查询用户课程关联列表
     */
    List<UserCourse> findByEnterpriseId(Long enterpriseId);
    
    /**
     * 根据课程ID查询用户课程关联列表
     */
    List<UserCourse> findByCourseId(Long courseId);
    
    /**
     * 根据用户ID和课程ID查询用户课程关联
     */
    Optional<UserCourse> findByUserIdAndCourseId(Long userId, Long courseId);
    
    /**
     * 根据用户ID和课程ID查询用户课程关联（排除已删除的）
     */
    Optional<UserCourse> findByUserIdAndCourseIdAndDeletedAtIsNull(Long userId, Long courseId);
    
    /**
     * 根据支付订单ID查询用户课程关联
     */
    Optional<UserCourse> findByPaymentOrderId(Long paymentOrderId);
    
    /**
     * 根据用户ID和状态查询用户课程关联列表
     */
    List<UserCourse> findByUserIdAndStatus(Long userId, Integer status);
    
    /**
     * 根据企业ID和用户ID查询用户课程关联列表
     */
    List<UserCourse> findByEnterpriseIdAndUserId(Long enterpriseId, Long userId);

    /**
     * 根据用户ID列表查询用户课程关联列表
     */
    List<UserCourse> findByUserIdIn(List<Long> userIds);

    /**
     * 根据用户ID和状态查询用户课程关联列表（排除已删除的）
     */
    @org.springframework.data.jpa.repository.Query("SELECT uc FROM UserCourse uc " +
           "WHERE uc.userId = :userId AND uc.status = :status AND uc.deletedAt IS NULL")
    List<UserCourse> findByUserIdAndStatusAndDeletedAtIsNull(
        @org.springframework.data.repository.query.Param("userId") Long userId,
        @org.springframework.data.repository.query.Param("status") Integer status);

    /**
     * 根据用户ID列表统计课程完成情况
     */
    @org.springframework.data.jpa.repository.Query("SELECT uc.userId, " +
           "COUNT(CASE WHEN uc.status = 2 THEN 1 END) as completed, " +
           "COUNT(CASE WHEN uc.status = 1 THEN 1 END) as inProgress " +
           "FROM UserCourse uc " +
           "WHERE uc.userId IN :userIds AND uc.deletedAt IS NULL " +
           "GROUP BY uc.userId")
    List<Object[]> countCourseStatusByUserIds(
        @org.springframework.data.repository.query.Param("userIds") List<Long> userIds);

    /**
     * 统计指定用户集合下的“课程总数/完成数/进行中数”（以用户-课程关联为口径，排除已删除）
     * @return Object[]: [0]=total, [1]=completed, [2]=inProgress
     */
    @org.springframework.data.jpa.repository.Query("SELECT COUNT(uc.id) as total, " +
            "COUNT(CASE WHEN uc.status = 2 THEN 1 END) as completed, " +
            "COUNT(CASE WHEN uc.status = 1 THEN 1 END) as inProgress " +
            "FROM UserCourse uc " +
            "WHERE uc.userId IN :userIds AND uc.deletedAt IS NULL")
    Object[] countCourseStatusTotalsByUserIds(
            @org.springframework.data.repository.query.Param("userIds") List<Long> userIds);

    /**
     * 统计指定用户集合下的“课程总数/完成数/进行中数”（以用户-课程关联为口径，排除已删除）
     * 完成口径（兼容历史数据）：uc.status=2 或 “根课程进度”(章节进度表中 course_id=uc.course_id) >= threshold
     *
     * @return Object[]: [0]=total, [1]=completed, [2]=inProgress
     */
    @Query(value =
            "SELECT COUNT(uc.id) as total, " +
            "       SUM(CASE WHEN (uc.status = 2 OR (cp.progress IS NOT NULL AND cp.progress >= :threshold)) THEN 1 ELSE 0 END) as completed, " +
            "       SUM(CASE WHEN (uc.status = 1 AND NOT (uc.status = 2 OR (cp.progress IS NOT NULL AND cp.progress >= :threshold))) THEN 1 ELSE 0 END) as inProgress " +
            "FROM wcu_user_course uc " +
            "LEFT JOIN wcu_user_course_chapter_progress cp " +
            "  ON cp.user_course_id = uc.id AND cp.course_id = uc.course_id " +
            "WHERE uc.user_id IN (:userIds) AND uc.deleted_at IS NULL",
            nativeQuery = true)
    Object[] countCourseStatusTotalsByUserIdsWithRootProgress(
            @Param("userIds") List<Long> userIds,
            @Param("threshold") double threshold);

    /**
     * 按课程聚合统计：参与人数、完成数、进行中数（排除已删除）
     * @return List<Object[]>: [0]=courseId, [1]=students, [2]=completed, [3]=inProgress
     */
    @org.springframework.data.jpa.repository.Query("SELECT uc.courseId, " +
            "COUNT(DISTINCT uc.userId) as students, " +
            "COUNT(CASE WHEN uc.status = 2 THEN 1 END) as completed, " +
            "COUNT(CASE WHEN uc.status = 1 THEN 1 END) as inProgress " +
            "FROM UserCourse uc " +
            "WHERE uc.userId IN :userIds AND uc.deletedAt IS NULL AND uc.courseId IS NOT NULL " +
            "GROUP BY uc.courseId")
    List<Object[]> countCourseCompletionByUserIdsGroupByCourseId(
            @org.springframework.data.repository.query.Param("userIds") List<Long> userIds);

    /**
     * 按课程聚合统计：参与人数、完成数、进行中数（排除已删除）
     * 完成口径（兼容历史数据）：uc.status=2 或 “根课程进度”(章节进度表中 course_id=uc.course_id) >= threshold
     *
     * @return List<Object[]>: [0]=courseId, [1]=students, [2]=completed, [3]=inProgress
     */
    @Query(value =
            "SELECT uc.course_id as courseId, " +
            "       COUNT(DISTINCT uc.user_id) as students, " +
            "       SUM(CASE WHEN (uc.status = 2 OR (cp.progress IS NOT NULL AND cp.progress >= :threshold)) THEN 1 ELSE 0 END) as completed, " +
            "       SUM(CASE WHEN (uc.status = 1 AND NOT (uc.status = 2 OR (cp.progress IS NOT NULL AND cp.progress >= :threshold))) THEN 1 ELSE 0 END) as inProgress " +
            "FROM wcu_user_course uc " +
            "LEFT JOIN wcu_user_course_chapter_progress cp " +
            "  ON cp.user_course_id = uc.id AND cp.course_id = uc.course_id " +
            "WHERE uc.user_id IN (:userIds) AND uc.deleted_at IS NULL AND uc.course_id IS NOT NULL " +
            "GROUP BY uc.course_id",
            nativeQuery = true)
    List<Object[]> countCourseCompletionByUserIdsGroupByCourseIdWithRootProgress(
            @Param("userIds") List<Long> userIds,
            @Param("threshold") double threshold);

    /**
     * 历史回填：当“根课程进度(章节进度表中course_id=uc.course_id)”达到阈值时，将UserCourse.status写为2
     * 仅更新未删除、非取消(0)、未完成(!=2)的数据。
     */
    @Modifying
    @Transactional
    @Query(value = "UPDATE wcu_user_course uc " +
            "JOIN wcu_user_course_chapter_progress cp " +
            "  ON cp.user_course_id = uc.id AND cp.course_id = uc.course_id " +
            "SET uc.status = 2 " +
            "WHERE uc.deleted_at IS NULL " +
            "  AND uc.status <> 2 " +
            "  AND uc.status <> 0 " +
            "  AND uc.enterprise_id IN (:enterpriseIds) " +
            "  AND cp.progress >= :threshold", nativeQuery = true)
    int backfillCompletedStatusByRootProgress(@Param("enterpriseIds") List<Long> enterpriseIds,
                                              @Param("threshold") double threshold);

    /**
     * 找出“有高进度章节记录但UserCourse仍未完成”的候选userCourseId，用于兜底逐条计算整体进度。
     */
    @Query(value = "SELECT DISTINCT uc.id " +
            "FROM wcu_user_course uc " +
            "JOIN wcu_user_course_chapter_progress cp ON cp.user_course_id = uc.id " +
            "WHERE uc.deleted_at IS NULL " +
            "  AND uc.status <> 2 " +
            "  AND uc.status <> 0 " +
            "  AND uc.enterprise_id IN (:enterpriseIds) " +
            "  AND cp.progress >= :threshold " +
            "LIMIT :limit", nativeQuery = true)
    List<Long> findBackfillCandidateUserCourseIds(@Param("enterpriseIds") List<Long> enterpriseIds,
                                                  @Param("threshold") double threshold,
                                                  @Param("limit") int limit);
}


