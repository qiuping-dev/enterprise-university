package org.office.starter.service.impl;

import org.office.starter.config.ImageTranslationProperties;
import org.office.starter.entity.CustomWebsiteConfig;
import org.office.starter.entity.ImageTranslationTask;
import org.office.starter.entity.TranslateTable;
import org.office.starter.repository.ImageTranslationTaskRepository;
import org.office.starter.service.CustomWebsiteConfigService;
import org.office.starter.service.CustomWebsiteImageTranslationService;
import org.office.starter.service.ImageTranslationProviderService;
import org.office.starter.service.TranslateTableService;
import org.office.starter.util.PageConfigImageScanner;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class CustomWebsiteImageTranslationServiceImpl implements CustomWebsiteImageTranslationService {

    private static final Logger logger = LoggerFactory.getLogger(CustomWebsiteImageTranslationServiceImpl.class);
    private static final String BUSINESS_TYPE = "custom_website_config";
    private static final String TABLE_NAME = "wcu_custom_website_config";

    private final CustomWebsiteConfigService customWebsiteConfigService;
    private final PageConfigImageScanner pageConfigImageScanner;
    private final ImageTranslationProviderService imageTranslationProviderService;
    private final ImageTranslationTaskRepository imageTranslationTaskRepository;
    private final TranslateTableService translateTableService;
    private final ImageTranslationProperties imageTranslationProperties;

    public CustomWebsiteImageTranslationServiceImpl(
            CustomWebsiteConfigService customWebsiteConfigService,
            PageConfigImageScanner pageConfigImageScanner,
            ImageTranslationProviderService imageTranslationProviderService,
            ImageTranslationTaskRepository imageTranslationTaskRepository,
            TranslateTableService translateTableService,
            ImageTranslationProperties imageTranslationProperties
    ) {
        this.customWebsiteConfigService = customWebsiteConfigService;
        this.pageConfigImageScanner = pageConfigImageScanner;
        this.imageTranslationProviderService = imageTranslationProviderService;
        this.imageTranslationTaskRepository = imageTranslationTaskRepository;
        this.translateTableService = translateTableService;
        this.imageTranslationProperties = imageTranslationProperties;
    }

    @Override
    @Async
    public void triggerAsync(Long configId) {
        if (configId == null) {
            return;
        }
        if (!imageTranslationProperties.isEnabled()) {
            logger.info("图片翻译未启用，跳过自定义网站配置: {}", configId);
            return;
        }

        try {
            CustomWebsiteConfig config = customWebsiteConfigService.getConfigById(configId);
            List<PageConfigImageScanner.ImageReference> images = pageConfigImageScanner.scan(config.getPageConfig());
            if (images.isEmpty()) {
                logger.info("自定义网站配置未发现可翻译图片: {}", configId);
                return;
            }

            Map<String, String> translatedImageCache = new HashMap<>();
            for (String locale : imageTranslationProperties.getTargetLocales()) {
                if (!StringUtils.hasText(locale) || "zh-CN".equalsIgnoreCase(locale)) {
                    continue;
                }
                for (PageConfigImageScanner.ImageReference image : images) {
                    processSingleImage(config, image, locale, translatedImageCache);
                }
            }
        } catch (Exception ex) {
            logger.error("异步处理自定义网站图片翻译失败: configId={}", configId, ex);
        }
    }

    @Override
    public List<ImageTranslationTask> listTasks(Long configId) {
        if (configId == null) {
            return List.of();
        }
        return imageTranslationTaskRepository.findByBusinessTypeAndBusinessIdOrderByIdDesc(BUSINESS_TYPE, configId);
    }

    private void processSingleImage(
            CustomWebsiteConfig config,
            PageConfigImageScanner.ImageReference image,
            String locale,
            Map<String, String> translatedImageCache
    ) {
        ImageTranslationTask task = getOrCreateTask(config.getId(), image, locale);
        task.setProviderName(imageTranslationProperties.getProviderName());
        task.setStatus("PROCESSING");
        task.setErrorMessage(null);
        imageTranslationTaskRepository.save(task);

        try {
            String cacheKey = locale + "::" + image.sourcePath();
            String translatedUrl = translatedImageCache.get(cacheKey);
            if (!StringUtils.hasText(translatedUrl)) {
                translatedUrl = imageTranslationProviderService.translateImage(
                        toAbsoluteUrl(image.sourcePath()),
                        locale
                ).translatedImageUrl();
                translatedImageCache.put(cacheKey, translatedUrl);
            }

            TranslateTable translateTable = new TranslateTable();
            translateTable.setTableName(TABLE_NAME);
            translateTable.setTableId(config.getId());
            translateTable.setTableField("page_config." + image.jsonPath());
            translateTable.setTranslateType(locale);
            translateTable.setTranslateValue(translatedUrl);
            translateTableService.saveOrUpdate(translateTable);

            task.setTranslatedUrl(translatedUrl);
            task.setStatus("SUCCESS");
            imageTranslationTaskRepository.save(task);
        } catch (Exception ex) {
            task.setStatus("FAILED");
            task.setErrorMessage(truncateError(ex.getMessage()));
            imageTranslationTaskRepository.save(task);
            logger.error("处理自定义网站图片翻译失败: configId={}, locale={}, path={}",
                    config.getId(), locale, image.jsonPath(), ex);
        }
    }

    private ImageTranslationTask getOrCreateTask(Long businessId, PageConfigImageScanner.ImageReference image, String locale) {
        Optional<ImageTranslationTask> existing = imageTranslationTaskRepository
                .findByBusinessTypeAndBusinessIdAndJsonPathAndTargetLocale(
                        BUSINESS_TYPE, businessId, image.jsonPath(), locale
                );

        ImageTranslationTask task = existing.orElseGet(ImageTranslationTask::new);
        task.setBusinessType(BUSINESS_TYPE);
        task.setBusinessId(businessId);
        task.setJsonPath(image.jsonPath());
        task.setSourcePath(image.sourcePath());
        task.setSourceUrl(toAbsoluteUrl(image.sourcePath()));
        task.setTargetLocale(locale);
        return task;
    }

    private String toAbsoluteUrl(String sourcePath) {
        if (!StringUtils.hasText(sourcePath)) {
            return sourcePath;
        }
        if (sourcePath.startsWith("http://") || sourcePath.startsWith("https://")) {
            return sourcePath;
        }
        String baseUrl = imageTranslationProperties.getFileBaseUrl();
        if (baseUrl.endsWith("/")) {
            baseUrl = baseUrl.substring(0, baseUrl.length() - 1);
        }
        String normalizedPath = sourcePath.startsWith("/") ? sourcePath : "/" + sourcePath;
        return baseUrl + normalizedPath;
    }

    private String truncateError(String errorMessage) {
        if (!StringUtils.hasText(errorMessage)) {
            return "unknown error";
        }
        return errorMessage.length() > 1900 ? errorMessage.substring(0, 1900) : errorMessage;
    }
}
