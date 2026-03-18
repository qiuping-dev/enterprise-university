package org.office.starter.service.impl;

import org.office.starter.entity.TranslateTable;
import org.office.starter.repository.TranslateTableRepository;
import org.office.starter.service.TranslateTableService;
import org.office.starter.util.TranslationPathUtil;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.BeanWrapper;
import org.springframework.beans.BeanWrapperImpl;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import jakarta.persistence.criteria.Predicate;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class TranslateTableServiceImpl implements TranslateTableService {

    private final TranslateTableRepository translateTableRepository;
    private final TranslationPathUtil translationPathUtil;

    public TranslateTableServiceImpl(
            TranslateTableRepository translateTableRepository,
            TranslationPathUtil translationPathUtil
    ) {
        this.translateTableRepository = translateTableRepository;
        this.translationPathUtil = translationPathUtil;
    }

    @Override
    @Transactional
    public TranslateTable saveOrUpdate(TranslateTable translateTable) {
        validateTranslateTable(translateTable);

        Optional<TranslateTable> existing = translateTableRepository
                .findByTableNameAndTableIdAndTableFieldAndTranslateType(
                        translateTable.getTableName(),
                        translateTable.getTableId(),
                        translateTable.getTableField(),
                        translateTable.getTranslateType()
                );

        TranslateTable target = existing.orElseGet(TranslateTable::new);
        target.setTableName(translateTable.getTableName().trim());
        target.setTableId(translateTable.getTableId());
        target.setTableField(translateTable.getTableField().trim());
        target.setTranslateType(translateTable.getTranslateType().trim());
        target.setTranslateValue(translateTable.getTranslateValue());

        return translateTableRepository.save(target);
    }

    @Override
    @Transactional
    public TranslateTable updateById(Long id, TranslateTable translateTable) {
        validateTranslateTable(translateTable);
        Objects.requireNonNull(id, "id 不能为空");

        TranslateTable existing = translateTableRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("翻译记录不存在"));

        existing.setTableName(translateTable.getTableName().trim());
        existing.setTableId(translateTable.getTableId());
        existing.setTableField(translateTable.getTableField().trim());
        existing.setTranslateType(translateTable.getTranslateType().trim());
        existing.setTranslateValue(translateTable.getTranslateValue());

        return translateTableRepository.save(existing);
    }

    @Override
    public Optional<TranslateTable> getById(Long id) {
        if (id == null) {
            return Optional.empty();
        }
        return translateTableRepository.findById(id);
    }

    @Override
    public List<TranslateTable> search(String tableName, Long tableId, String tableField, String translateType) {
        Specification<TranslateTable> specification = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (StringUtils.hasText(tableName)) {
                predicates.add(cb.equal(root.get("tableName"), tableName.trim()));
            }
            if (tableId != null) {
                predicates.add(cb.equal(root.get("tableId"), tableId));
            }
            if (StringUtils.hasText(tableField)) {
                predicates.add(cb.equal(root.get("tableField"), tableField.trim()));
            }
            if (StringUtils.hasText(translateType)) {
                predicates.add(cb.equal(root.get("translateType"), translateType.trim()));
            }
            if (query != null) {
                query.orderBy(cb.asc(root.get("tableName")), cb.asc(root.get("tableId")), cb.asc(root.get("tableField")));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        return translateTableRepository.findAll(specification);
    }

    @Override
    public <T> T translateEntity(
            String tableName,
            Long tableId,
            String translateType,
            T source,
            Map<String, String> fieldMappings,
            Map<String, String> jsonFieldMappings
    ) {
        if (source == null || tableId == null || !StringUtils.hasText(translateType)) {
            return source;
        }

        List<TranslateTable> translations = translateTableRepository.findByTableNameAndTableIdAndTranslateType(
                tableName,
                tableId,
                translateType
        );
        if (translations.isEmpty()) {
            return source;
        }

        return applyTranslations(source, translations, fieldMappings, jsonFieldMappings);
    }

    @Override
    public <T> List<T> translateEntities(
            String tableName,
            Collection<T> sources,
            Function<T, Long> idExtractor,
            String translateType,
            Map<String, String> fieldMappings,
            Map<String, String> jsonFieldMappings
    ) {
        if (sources == null || sources.isEmpty() || !StringUtils.hasText(translateType)) {
            return sources == null ? List.of() : new ArrayList<>(sources);
        }

        List<T> sourceList = new ArrayList<>(sources);
        List<Long> ids = sourceList.stream()
                .map(idExtractor)
                .filter(Objects::nonNull)
                .distinct()
                .toList();

        if (ids.isEmpty()) {
            return sourceList;
        }

        Map<Long, List<TranslateTable>> translationMap = translateTableRepository
                .findByTableNameAndTableIdInAndTranslateType(tableName, ids, translateType)
                .stream()
                .collect(Collectors.groupingBy(TranslateTable::getTableId));

        List<T> result = new ArrayList<>(sourceList.size());
        for (T source : sourceList) {
            Long tableId = idExtractor.apply(source);
            List<TranslateTable> translations = translationMap.get(tableId);
            if (translations == null || translations.isEmpty()) {
                result.add(source);
                continue;
            }
            result.add(applyTranslations(source, translations, fieldMappings, jsonFieldMappings));
        }
        return result;
    }

    private void validateTranslateTable(TranslateTable translateTable) {
        if (translateTable == null) {
            throw new IllegalArgumentException("翻译记录不能为空");
        }
        if (!StringUtils.hasText(translateTable.getTableName())) {
            throw new IllegalArgumentException("tableName 不能为空");
        }
        if (translateTable.getTableId() == null) {
            throw new IllegalArgumentException("tableId 不能为空");
        }
        if (!StringUtils.hasText(translateTable.getTableField())) {
            throw new IllegalArgumentException("tableField 不能为空");
        }
        if (!StringUtils.hasText(translateTable.getTranslateType())) {
            throw new IllegalArgumentException("translateType 不能为空");
        }
        if (translateTable.getTranslateValue() == null) {
            throw new IllegalArgumentException("translateValue 不能为空");
        }
    }

    private <T> T applyTranslations(
            T source,
            List<TranslateTable> translations,
            Map<String, String> fieldMappings,
            Map<String, String> jsonFieldMappings
    ) {
        T target = source;
        BeanWrapper wrapper = null;
        boolean copied = false;

        for (TranslateTable translation : translations) {
            String tableField = translation.getTableField();

            String property = fieldMappings.get(tableField);
            if (property != null) {
                if (!copied) {
                    target = copyBean(source);
                    wrapper = new BeanWrapperImpl(Objects.requireNonNull((Object) target));
                    copied = true;
                }
                if (wrapper != null && wrapper.isWritableProperty(property)) {
                    wrapper.setPropertyValue(property, translation.getTranslateValue());
                }
                continue;
            }

            for (Map.Entry<String, String> entry : jsonFieldMappings.entrySet()) {
                String jsonColumn = entry.getKey();
                if (!matchesJsonField(jsonColumn, tableField)) {
                    continue;
                }

                if (!copied) {
                    target = copyBean(source);
                    wrapper = new BeanWrapperImpl(Objects.requireNonNull((Object) target));
                    copied = true;
                }

                String propertyName = entry.getValue();
                if (!StringUtils.hasText(propertyName)) {
                    break;
                }
                String safePropertyName = Objects.requireNonNull(propertyName);
                if (wrapper == null
                        || !wrapper.isReadableProperty(safePropertyName)
                        || !wrapper.isWritableProperty(safePropertyName)) {
                    break;
                }

                Object currentValue = wrapper.getPropertyValue(safePropertyName);
                if (!(currentValue instanceof String currentJson)) {
                    break;
                }

                String path = extractJsonPath(jsonColumn, tableField);
                wrapper.setPropertyValue(
                        safePropertyName,
                        translationPathUtil.applyTranslation(currentJson, path, translation.getTranslateValue())
                );
                break;
            }
        }

        return target;
    }

    private boolean matchesJsonField(String jsonColumn, String tableField) {
        return tableField.equals(jsonColumn)
                || tableField.startsWith(jsonColumn + ".")
                || tableField.startsWith(jsonColumn + "[");
    }

    private String extractJsonPath(String jsonColumn, String tableField) {
        if (tableField.equals(jsonColumn)) {
            return "";
        }
        String path = tableField.substring(jsonColumn.length());
        if (path.startsWith(".")) {
            return path.substring(1);
        }
        return path;
    }

    @SuppressWarnings("unchecked")
    private <T> T copyBean(T source) {
        try {
            T copy = (T) source.getClass().getDeclaredConstructor().newInstance();
            BeanUtils.copyProperties(Objects.requireNonNull((Object) source), Objects.requireNonNull((Object) copy));
            return copy;
        } catch (Exception ex) {
            throw new IllegalStateException("复制翻译对象失败: " + source.getClass().getName(), ex);
        }
    }
}
