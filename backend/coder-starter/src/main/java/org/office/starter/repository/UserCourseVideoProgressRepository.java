package org.office.starter.repository;

import org.office.starter.entity.UserCourseVideoProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 用户课程视频进度 Repository
 */
@Repository
public interface UserCourseVideoProgressRepository extends JpaRepository<UserCourseVideoProgress, Long> {
    
    /**
     * 根据用户ID和视频ID查询视频进度
     */
    Optional<UserCourseVideoProgress> findByUserIdAndVideoId(Long userId, Long videoId);
    
    /**
     * 根据用户课程关联ID查询所有视频进度
     */
    List<UserCourseVideoProgress> findByUserCourseId(Long userCourseId);
    
    /**
     * 根据用户ID、用户课程关联ID和视频ID查询
     */
    Optional<UserCourseVideoProgress> findByUserIdAndUserCourseIdAndVideoId(
        Long userId, Long userCourseId, Long videoId);
    
    /**
     * 根据用户ID和课程ID查询所有视频进度
     */
    List<UserCourseVideoProgress> findByUserIdAndCourseId(Long userId, Long courseId);
    
    /**
     * 根据用户ID和视频ID列表查询所有视频进度
     */
    List<UserCourseVideoProgress> findByUserIdAndVideoIdIn(Long userId, List<Long> videoIds);
}
