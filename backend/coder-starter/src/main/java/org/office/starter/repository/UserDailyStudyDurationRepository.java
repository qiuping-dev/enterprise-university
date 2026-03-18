package org.office.starter.repository;

import org.office.starter.entity.UserDailyStudyDuration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

/**
 * 用户每日学习时长增量记录 Repository
 */
@Repository
public interface UserDailyStudyDurationRepository extends JpaRepository<UserDailyStudyDuration, Long> {
    
    /**
     * 根据用户ID、课程ID、视频ID和日期查询记录
     */
    UserDailyStudyDuration findByUserIdAndCourseIdAndVideoIdAndStudyDateAndType(
        Long userId, Long courseId, Long videoId, LocalDate studyDate, Integer type);
    
    /**
     * 根据用户ID和日期范围查询记录
     */
    List<UserDailyStudyDuration> findByUserIdAndStudyDateBetween(
        Long userId, LocalDate startDate, LocalDate endDate);
    
    /**
     * 根据用户ID、课程ID和日期范围查询记录
     */
    List<UserDailyStudyDuration> findByUserIdAndCourseIdInAndStudyDateBetween(
        Long userId, List<Long> courseIds, LocalDate startDate, LocalDate endDate);
    
    /**
     * 根据用户ID和日期范围，按日期分组统计总时长
     */
    @Query("SELECT d.studyDate, SUM(d.durationIncrement) " +
           "FROM UserDailyStudyDuration d " +
           "WHERE d.userId = :userId AND d.studyDate BETWEEN :startDate AND :endDate " +
           "GROUP BY d.studyDate")
    List<Object[]> sumDurationByDate(@Param("userId") Long userId, 
                                     @Param("startDate") LocalDate startDate, 
                                     @Param("endDate") LocalDate endDate);
    
    /**
     * 根据用户ID、课程ID列表和日期范围，按日期分组统计总时长
     */
    @Query("SELECT d.studyDate, SUM(d.durationIncrement) " +
           "FROM UserDailyStudyDuration d " +
           "WHERE d.userId = :userId AND d.courseId IN :courseIds " +
           "AND d.studyDate BETWEEN :startDate AND :endDate " +
           "GROUP BY d.studyDate")
    List<Object[]> sumDurationByDateAndCourses(@Param("userId") Long userId,
                                                @Param("courseIds") List<Long> courseIds,
                                                @Param("startDate") LocalDate startDate,
                                                @Param("endDate") LocalDate endDate);

    /**
     * 根据学生ID列表和时间范围统计总学时
     */
    @Query("SELECT SUM(usd.durationIncrement) FROM UserDailyStudyDuration usd " +
           "WHERE usd.userId IN :studentIds " +
           "AND usd.studyDate BETWEEN :startDate AND :endDate")
    Long sumDurationByStudentIdsAndDateRange(
        @Param("studentIds") List<Long> studentIds,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate);

    /**
     * 根据学生ID列表和时间范围统计活跃学生数（去重）
     */
    @Query("SELECT COUNT(DISTINCT usd.userId) FROM UserDailyStudyDuration usd " +
           "WHERE usd.userId IN :studentIds " +
           "AND usd.studyDate BETWEEN :startDate AND :endDate")
    Long countDistinctStudentsByDateRange(
        @Param("studentIds") List<Long> studentIds,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate);

    /**
     * 根据学生ID查询最后学习时间
     */
    @Query("SELECT MAX(usd.studyDate) FROM UserDailyStudyDuration usd " +
           "WHERE usd.userId = :studentId")
    LocalDate findLastStudyDateByStudentId(@Param("studentId") Long studentId);

    /**
     * 根据学生ID统计总学时
     */
    @Query("SELECT SUM(usd.durationIncrement) FROM UserDailyStudyDuration usd " +
           "WHERE usd.userId = :studentId")
    Long sumTotalDurationByStudentId(@Param("studentId") Long studentId);

    /**
     * 按日期聚合统计活跃学生数（去重）
     * @return List<Object[]>: [0]=studyDate, [1]=activeStudentsCount
     */
    @Query("SELECT usd.studyDate, COUNT(DISTINCT usd.userId) FROM UserDailyStudyDuration usd " +
            "WHERE usd.userId IN :studentIds " +
            "AND usd.studyDate BETWEEN :startDate AND :endDate " +
            "GROUP BY usd.studyDate")
    List<Object[]> countDistinctStudentsByDateGroup(
            @Param("studentIds") List<Long> studentIds,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);
}
