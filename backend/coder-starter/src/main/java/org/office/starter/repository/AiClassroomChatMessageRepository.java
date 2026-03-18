package org.office.starter.repository;

import org.office.starter.entity.AiClassroomChatMessage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * AI教室对话消息Repository
 */
@Repository
public interface AiClassroomChatMessageRepository extends JpaRepository<AiClassroomChatMessage, Long> {
    
    /**
     * 根据会话ID查询消息列表（按创建时间正序）
     */
    Page<AiClassroomChatMessage> findBySessionIdOrderByCreatedAtAsc(
        Long sessionId, Pageable pageable
    );
    
    /**
     * 根据会话ID查询所有消息（按创建时间正序，不分页）
     */
    List<AiClassroomChatMessage> findBySessionIdOrderByCreatedAtAsc(Long sessionId);
    
    /**
     * 根据会话ID查询最后一条消息
     */
    Optional<AiClassroomChatMessage> findFirstBySessionIdOrderByCreatedAtDesc(Long sessionId);
    
    /**
     * 统计会话的消息数量
     */
    long countBySessionId(Long sessionId);
    
    /**
     * 根据会话ID列表查询消息（用于批量查询最后一条消息）
     */
    @Query("SELECT m FROM AiClassroomChatMessage m WHERE m.sessionId IN :sessionIds " +
           "AND m.id IN (SELECT MAX(m2.id) FROM AiClassroomChatMessage m2 " +
           "WHERE m2.sessionId IN :sessionIds GROUP BY m2.sessionId)")
    List<AiClassroomChatMessage> findLastMessagesBySessionIds(@Param("sessionIds") List<Long> sessionIds);
}
