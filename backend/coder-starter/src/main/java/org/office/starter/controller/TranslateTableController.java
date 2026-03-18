package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.entity.TranslateTable;
import org.office.starter.service.TranslateTableService;
import org.office.starter.util.LocaleResolveUtil;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/translate-tables")
public class TranslateTableController {

    private final TranslateTableService translateTableService;
    private final LocaleResolveUtil localeResolveUtil;

    public TranslateTableController(
            TranslateTableService translateTableService,
            LocaleResolveUtil localeResolveUtil
    ) {
        this.translateTableService = translateTableService;
        this.localeResolveUtil = localeResolveUtil;
    }

    @GetMapping
    public ApiResponse<List<TranslateTable>> list(
            @RequestParam(required = false) String tableName,
            @RequestParam(required = false) Long tableId,
            @RequestParam(required = false) String tableField,
            @RequestParam(required = false) String translateType
    ) {
        String resolvedTranslateType = translateType;
        if (resolvedTranslateType == null || resolvedTranslateType.trim().isEmpty()) {
            resolvedTranslateType = null;
        } else {
            resolvedTranslateType = localeResolveUtil.normalizeLocale(resolvedTranslateType);
        }

        return ApiResponse.success(
                translateTableService.search(tableName, tableId, tableField, resolvedTranslateType)
        );
    }

    @GetMapping("/{id}")
    public ApiResponse<TranslateTable> getById(@PathVariable Long id) {
        return translateTableService.getById(id)
                .map(ApiResponse::success)
                .orElseGet(() -> ApiResponse.error(404, "翻译记录不存在"));
    }

    @PostMapping
    public ApiResponse<TranslateTable> save(@RequestBody TranslateTable translateTable) {
        normalizeTranslateType(translateTable);
        return ApiResponse.success(translateTableService.saveOrUpdate(translateTable));
    }

    @PutMapping("/{id}")
    public ApiResponse<TranslateTable> update(@PathVariable Long id, @RequestBody TranslateTable translateTable) {
        normalizeTranslateType(translateTable);
        return ApiResponse.success(translateTableService.updateById(id, translateTable));
    }

    private void normalizeTranslateType(TranslateTable translateTable) {
        if (translateTable == null) {
            return;
        }
        String normalized = localeResolveUtil.normalizeLocale(translateTable.getTranslateType());
        translateTable.setTranslateType(normalized != null ? normalized : LocaleResolveUtil.DEFAULT_LOCALE);
    }
}
