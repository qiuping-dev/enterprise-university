package org.office.starter.repository;

import org.office.starter.entity.AiLibraryReadingProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * AI图书馆阅读进度 Repository
 */
@Repository
public interface AiLibraryReadingProgressRepository extends JpaRepository<AiLibraryReadingProgress, Long>, JpaSpecificationExecutor<AiLibraryReadingProgress> {
    
    /**
     * 根据用户ID和书籍ID查询阅读进度
     */
    Optional<AiLibraryReadingProgress> findByUserIdAndBookId(Long userId, Long bookId);
    
    /**
     * 根据用户ID查询所有阅读进度（按最后阅读时间倒序）
     */
    List<AiLibraryReadingProgress> findByUserIdOrderByLastReadAtDesc(Long userId);
}
