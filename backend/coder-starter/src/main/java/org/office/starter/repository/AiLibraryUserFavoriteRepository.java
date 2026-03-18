package org.office.starter.repository;

import org.office.starter.entity.AiLibraryUserFavorite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * AI图书馆用户收藏 Repository
 */
@Repository
public interface AiLibraryUserFavoriteRepository extends JpaRepository<AiLibraryUserFavorite, Long>, JpaSpecificationExecutor<AiLibraryUserFavorite> {
    
    /**
     * 根据用户ID和书籍ID查询收藏记录
     */
    Optional<AiLibraryUserFavorite> findByUserIdAndBookId(Long userId, Long bookId);
    
    /**
     * 根据用户ID查询所有收藏记录（按收藏时间倒序）
     */
    List<AiLibraryUserFavorite> findByUserIdOrderByCreatedAtDesc(Long userId);
    
    /**
     * 根据书籍ID查询收藏数量
     */
    long countByBookId(Long bookId);
    
    /**
     * 根据用户ID和书籍ID删除收藏记录
     */
    void deleteByUserIdAndBookId(Long userId, Long bookId);
}
