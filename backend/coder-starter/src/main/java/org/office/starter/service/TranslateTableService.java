package org.office.starter.service;

import org.office.starter.entity.TranslateTable;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;

public interface TranslateTableService {

    TranslateTable saveOrUpdate(TranslateTable translateTable);

    TranslateTable updateById(Long id, TranslateTable translateTable);

    Optional<TranslateTable> getById(Long id);

    List<TranslateTable> search(String tableName, Long tableId, String tableField, String translateType);

    <T> T translateEntity(
            String tableName,
            Long tableId,
            String translateType,
            T source,
            Map<String, String> fieldMappings,
            Map<String, String> jsonFieldMappings
    );

    <T> List<T> translateEntities(
            String tableName,
            Collection<T> sources,
            Function<T, Long> idExtractor,
            String translateType,
            Map<String, String> fieldMappings,
            Map<String, String> jsonFieldMappings
    );
}
