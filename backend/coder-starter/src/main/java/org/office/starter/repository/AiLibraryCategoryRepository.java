package org.office.starter.repository;

import org.office.starter.entity.AiLibraryCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * AI图书馆分类 Repository
 */
@Repository
public interface AiLibraryCategoryRepository extends JpaRepository<AiLibraryCategory, Long>, JpaSpecificationExecutor<AiLibraryCategory> {
    
    /**
     * 根据分类代码查询
     */
    Optional<AiLibraryCategory> findByCode(String code);
    
    /**
     * 查询所有分类（按排序顺序排序）
     */
    List<AiLibraryCategory> findAllByOrderBySortOrderAsc();
    
    /**
     * 查询系统预设分类
     */
    List<AiLibraryCategory> findByIsSystemTrueOrderBySortOrderAsc();
    
    /**
     * 查询用户创建的分类
     */
    List<AiLibraryCategory> findByIsSystemFalseOrderBySortOrderAsc();
    
    /**
     * 根据创建用户ID查询分类
     */
    List<AiLibraryCategory> findByCreatedByOrderBySortOrderAsc(Long createdBy);
}
