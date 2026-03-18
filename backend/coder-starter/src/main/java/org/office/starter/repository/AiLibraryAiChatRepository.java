package org.office.starter.repository;

import org.office.starter.entity.AiLibraryAiChat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * AI图书馆AI对话记录 Repository
 */
@Repository
public interface AiLibraryAiChatRepository extends JpaRepository<AiLibraryAiChat, Long>, JpaSpecificationExecutor<AiLibraryAiChat> {
    
    /**
     * 根据用户ID和书籍ID查询对话记录（按创建时间正序）
     */
    List<AiLibraryAiChat> findByUserIdAndBookIdOrderByCreatedAtAsc(Long userId, Long bookId);
    
    /**
     * 根据会话ID查询对话记录（按创建时间正序）
     */
    List<AiLibraryAiChat> findBySessionIdOrderByCreatedAtAsc(String sessionId);
    
    /**
     * 根据用户ID、书籍ID和会话ID查询对话记录（按创建时间正序）
     */
    List<AiLibraryAiChat> findByUserIdAndBookIdAndSessionIdOrderByCreatedAtAsc(Long userId, Long bookId, String sessionId);
}
