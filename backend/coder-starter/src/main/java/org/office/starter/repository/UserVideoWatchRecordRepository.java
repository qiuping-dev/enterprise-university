package org.office.starter.repository;

import org.office.starter.entity.UserVideoWatchRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 用户视频观看记录数据访问接口
 */
@Repository
public interface UserVideoWatchRecordRepository extends JpaRepository<UserVideoWatchRecord, Long> {
    
    /**
     * 根据用户ID和视频ID查询观看记录
     * @param userId 用户ID
     * @param videoId 视频ID
     * @return 观看记录（如果存在）
     */
    Optional<UserVideoWatchRecord> findByUserIdAndVideoId(Long userId, Long videoId);
    
    /**
     * 检查用户是否已观看过该视频
     * @param userId 用户ID
     * @param videoId 视频ID
     * @return 是否存在观看记录
     */
    boolean existsByUserIdAndVideoId(Long userId, Long videoId);
    
    /**
     * 根据视频ID列表查询观看过这些视频的用户ID列表（去重）
     * @param videoIds 视频ID列表
     * @return 用户ID列表
     */
    @org.springframework.data.jpa.repository.Query("SELECT DISTINCT w.userId FROM UserVideoWatchRecord w WHERE w.videoId IN :videoIds")
    List<Long> findDistinctUserIdByVideoIdIn(@org.springframework.data.repository.query.Param("videoIds") List<Long> videoIds);
}
