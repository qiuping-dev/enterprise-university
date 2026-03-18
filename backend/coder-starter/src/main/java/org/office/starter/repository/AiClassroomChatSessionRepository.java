package org.office.starter.repository;

import org.office.starter.entity.AiClassroomChatSession;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * AI教室对话会话Repository
 */
@Repository
public interface AiClassroomChatSessionRepository extends JpaRepository<AiClassroomChatSession, Long> {
    
    /**
     * 根据用户ID和机构ID查询活跃会话列表（按更新时间倒序）
     */
    Page<AiClassroomChatSession> findByUserIdAndEnterpriseIdAndStatusOrderByUpdatedAtDesc(
        Long userId, Long enterpriseId, Integer status, Pageable pageable
    );
    
    /**
     * 根据用户ID和机构ID查询活跃会话列表（不分页）
     */
    List<AiClassroomChatSession> findByUserIdAndEnterpriseIdAndStatusOrderByUpdatedAtDesc(
        Long userId, Long enterpriseId, Integer status
    );
    
    /**
     * 根据ID、用户ID和机构ID查询会话（用于权限验证）
     */
    Optional<AiClassroomChatSession> findByIdAndUserIdAndEnterpriseId(
        Long id, Long userId, Long enterpriseId
    );
}
