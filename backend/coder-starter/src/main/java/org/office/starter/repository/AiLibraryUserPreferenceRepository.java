package org.office.starter.repository;

import org.office.starter.entity.AiLibraryUserPreference;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * AI图书馆用户偏好 Repository
 */
@Repository
public interface AiLibraryUserPreferenceRepository extends JpaRepository<AiLibraryUserPreference, Long>, JpaSpecificationExecutor<AiLibraryUserPreference> {
    
    /**
     * 根据用户ID查询偏好
     */
    Optional<AiLibraryUserPreference> findByUserId(Long userId);
}
