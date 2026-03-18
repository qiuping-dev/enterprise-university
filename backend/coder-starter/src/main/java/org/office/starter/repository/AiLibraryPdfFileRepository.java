package org.office.starter.repository;

import org.office.starter.entity.AiLibraryPdfFile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * AI图书馆PDF文件 Repository
 */
@Repository
public interface AiLibraryPdfFileRepository extends JpaRepository<AiLibraryPdfFile, Long>, JpaSpecificationExecutor<AiLibraryPdfFile> {
    
    /**
     * 根据文件哈希值查询（用于去重）
     */
    Optional<AiLibraryPdfFile> findByFileHash(String fileHash);
}
