package org.office.starter.repository;

import org.office.starter.entity.AiLibraryBook;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * AI图书馆书籍 Repository
 */
@Repository
public interface AiLibraryBookRepository extends JpaRepository<AiLibraryBook, Long>, JpaSpecificationExecutor<AiLibraryBook> {
    
    /**
     * 根据分类ID查询书籍（仅可用状态）
     */
    List<AiLibraryBook> findByCategoryIdAndStatusOrderByCreatedAtDesc(Long categoryId, String status);
    
    /**
     * 根据PDF文件ID查询书籍
     */
    List<AiLibraryBook> findByPdfFileId(Long pdfFileId);
    
    /**
     * 根据状态查询书籍
     */
    List<AiLibraryBook> findByStatusOrderByCreatedAtDesc(String status);
    
    /**
     * 根据创建用户ID查询书籍
     */
    List<AiLibraryBook> findByCreatedByOrderByCreatedAtDesc(Long createdBy);
}
