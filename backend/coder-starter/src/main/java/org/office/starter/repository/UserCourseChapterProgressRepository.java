package org.office.starter.repository;

import org.office.starter.entity.UserCourseChapterProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 用户课程章节进度 Repository
 */
@Repository
public interface UserCourseChapterProgressRepository extends JpaRepository<UserCourseChapterProgress, Long> {
    
    /**
     * 根据用户ID和课程ID查询章节进度
     */
    Optional<UserCourseChapterProgress> findByUserIdAndCourseId(Long userId, Long courseId);
    
    /**
     * 根据用户课程关联ID查询所有章节进度
     */
    List<UserCourseChapterProgress> findByUserCourseId(Long userCourseId);
    
    /**
     * 根据用户ID、用户课程关联ID和课程ID查询
     */
    Optional<UserCourseChapterProgress> findByUserIdAndUserCourseIdAndCourseId(
        Long userId, Long userCourseId, Long courseId);
    
    /**
     * 根据用户ID和课程ID列表查询所有章节进度
     */
    List<UserCourseChapterProgress> findByUserIdAndCourseIdIn(Long userId, List<Long> courseIds);
}
