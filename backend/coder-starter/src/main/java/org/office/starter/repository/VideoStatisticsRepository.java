package org.office.starter.repository;

import org.office.starter.entity.VideoStatistics;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 视频统计数据访问接口
 */
@Repository
public interface VideoStatisticsRepository extends JpaRepository<VideoStatistics, Long> {
    
    /**
     * 根据视频ID查询统计数据
     * @param videoId 视频ID
     * @return 统计数据
     */
    Optional<VideoStatistics> findByVideoId(Long videoId);
    
    /**
     * 根据视频ID列表批量查询统计数据
     * @param videoIds 视频ID列表
     * @return 统计数据列表
     */
    List<VideoStatistics> findByVideoIdIn(List<Long> videoIds);
    
    /**
     * 根据视频ID删除统计数据
     * @param videoId 视频ID
     */
    void deleteByVideoId(Long videoId);
}
