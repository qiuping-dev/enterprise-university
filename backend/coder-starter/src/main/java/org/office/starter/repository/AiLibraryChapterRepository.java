package org.office.starter.repository;

import org.office.starter.entity.AiLibraryChapter;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * AI图书馆章节 Repository
 */
@Repository
public interface AiLibraryChapterRepository extends JpaRepository<AiLibraryChapter, Long>, JpaSpecificationExecutor<AiLibraryChapter> {
    
    /**
     * 根据书籍ID查询所有章节（按顺序排序）
     */
    List<AiLibraryChapter> findByBookIdOrderByChapterOrderAsc(Long bookId);
    
    /**
     * 根据书籍ID删除所有章节
     */
    void deleteByBookId(Long bookId);
}
