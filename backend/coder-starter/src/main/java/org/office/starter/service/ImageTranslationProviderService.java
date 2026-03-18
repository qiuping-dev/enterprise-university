package org.office.starter.service;

import java.util.List;

public interface ImageTranslationProviderService {

    TranslationResult translateImage(String sourceImageUrl, String targetLocale);

    record TranslationResult(
            String translatedImageUrl,
            String providerName,
            List<String> recognizedTexts,
            List<TextBlock> textBlocks
    ) {
    }

    record TextBlock(
            String sourceText,
            String translatedText,
            int left,
            int top,
            int width,
            int height,
            String backgroundColor,
            String textColor
    ) {
    }
}
