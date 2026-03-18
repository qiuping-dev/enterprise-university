package org.office.starter.repository;

import org.office.starter.entity.TranslateTable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface TranslateTableRepository extends JpaRepository<TranslateTable, Long>, JpaSpecificationExecutor<TranslateTable> {

    Optional<TranslateTable> findByTableNameAndTableIdAndTableFieldAndTranslateType(
            String tableName,
            Long tableId,
            String tableField,
            String translateType
    );

    List<TranslateTable> findByTableNameAndTableIdAndTranslateType(
            String tableName,
            Long tableId,
            String translateType
    );

    List<TranslateTable> findByTableNameAndTableIdInAndTranslateType(
            String tableName,
            Collection<Long> tableIds,
            String translateType
    );
}
