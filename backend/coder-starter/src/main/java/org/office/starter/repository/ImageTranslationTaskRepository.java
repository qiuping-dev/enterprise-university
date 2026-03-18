package org.office.starter.repository;

import org.office.starter.entity.ImageTranslationTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ImageTranslationTaskRepository extends JpaRepository<ImageTranslationTask, Long> {

    Optional<ImageTranslationTask> findByBusinessTypeAndBusinessIdAndJsonPathAndTargetLocale(
            String businessType,
            Long businessId,
            String jsonPath,
            String targetLocale
    );

    List<ImageTranslationTask> findByBusinessTypeAndBusinessIdOrderByIdDesc(String businessType, Long businessId);
}
