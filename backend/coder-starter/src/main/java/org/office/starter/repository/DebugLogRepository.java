package org.office.starter.repository;

import org.office.starter.entity.DebugLog;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 调试日志Repository
 */
@Repository
public interface DebugLogRepository extends JpaRepository<DebugLog, Integer> {

    /**
     * 根据创建时间范围查询日志
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @return 日志列表
     */
    List<DebugLog> findByCreatedAtBetween(LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 根据内容模糊查询日志
     *
     * @param content 内容关键字
     * @return 日志列表
     */
    List<DebugLog> findByContentContaining(String content);

    /**
     * 查询最近的日志记录（按创建时间倒序）
     *
     * @param pageable 分页参数，用于限制数量
     * @return 日志列表
     */
    List<DebugLog> findByOrderByCreatedAtDesc(Pageable pageable);
}
