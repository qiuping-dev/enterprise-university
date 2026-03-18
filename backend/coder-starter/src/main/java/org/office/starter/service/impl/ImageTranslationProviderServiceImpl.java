package org.office.starter.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.office.starter.config.ImageTranslationProperties;
import org.office.starter.service.ImageTranslationProviderService;
import org.office.starter.service.ImageTranslationRenderService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Retryable;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestTemplate;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.InputStream;
import java.net.URL;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
public class ImageTranslationProviderServiceImpl implements ImageTranslationProviderService {

    private static final Logger logger = LoggerFactory.getLogger(ImageTranslationProviderServiceImpl.class);

    private final RestTemplate restTemplate;
    private final ImageTranslationProperties properties;
    private final ImageTranslationRenderService renderService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public ImageTranslationProviderServiceImpl(
            RestTemplate restTemplate,
            ImageTranslationProperties properties,
            ImageTranslationRenderService renderService
    ) {
        this.restTemplate = restTemplate;
        this.properties = properties;
        this.renderService = renderService;
    }

    @Override
    @Retryable(maxAttempts = 2, backoff = @Backoff(delay = 1000))
    public TranslationResult translateImage(String sourceImageUrl, String targetLocale) {
        if (!properties.isEnabled()) {
            throw new IllegalStateException("图片翻译服务未启用");
        }
        if (supportsOpenAiCompatibleFlow()) {
            return translateWithOpenAiCompatible(sourceImageUrl, targetLocale);
        }
        if (StringUtils.hasText(properties.getOcrUrl()) && StringUtils.hasText(properties.getRenderUrl())) {
            return translateWithLegacyRemoteRenderer(sourceImageUrl, targetLocale);
        }
        throw new IllegalStateException("未配置可用的图片翻译 provider");
    }

    private TranslationResult translateWithOpenAiCompatible(String sourceImageUrl, String targetLocale) {
        BufferedImage sourceImage = downloadImage(sourceImageUrl);
        List<TextBlock> textBlocks = requestOpenAiCompatibleBlocks(
                sourceImageUrl,
                targetLocale,
                sourceImage.getWidth(),
                sourceImage.getHeight()
        );
        if (textBlocks.isEmpty()) {
            return new TranslationResult(
                    sourceImageUrl,
                    properties.getProviderName(),
                    List.of(),
                    List.of()
            );
        }

        byte[] renderedImage = renderService.render(sourceImage, textBlocks, sourceImageUrl);
        String uploadedUrl = uploadGeneratedImage(renderedImage, sourceImageUrl, targetLocale);
        List<String> recognizedTexts = textBlocks.stream()
                .map(TextBlock::sourceText)
                .filter(StringUtils::hasText)
                .toList();
        return new TranslationResult(uploadedUrl, properties.getProviderName(), recognizedTexts, textBlocks);
    }

    private TranslationResult translateWithLegacyRemoteRenderer(String sourceImageUrl, String targetLocale) {
        List<String> recognizedTexts = performOcr(sourceImageUrl);
        JsonNode renderResponse = callRenderService(sourceImageUrl, targetLocale, recognizedTexts);
        String translatedImageUrl = extractImageUrl(renderResponse);
        if (StringUtils.hasText(translatedImageUrl)) {
            return new TranslationResult(
                    translatedImageUrl,
                    properties.getProviderName(),
                    recognizedTexts,
                    List.of()
            );
        }

        String base64 = extractBase64(renderResponse);
        if (!StringUtils.hasText(base64)) {
            throw new IllegalStateException("图片生成服务未返回 imageUrl 或 imageBase64");
        }

        String uploadedUrl = uploadGeneratedImage(Base64.getDecoder().decode(stripBase64Prefix(base64)), sourceImageUrl, targetLocale);
        return new TranslationResult(uploadedUrl, properties.getProviderName(), recognizedTexts, List.of());
    }

    private boolean supportsOpenAiCompatibleFlow() {
        return StringUtils.hasText(properties.getApiBaseUrl())
                && StringUtils.hasText(properties.getApiKey())
                && StringUtils.hasText(properties.getModel());
    }

    private List<String> performOcr(String sourceImageUrl) {
        if (!StringUtils.hasText(properties.getOcrUrl())) {
            return List.of();
        }

        JsonNode response = postJson(properties.getOcrUrl(), Map.of("imageUrl", sourceImageUrl));
        List<String> texts = new ArrayList<>();
        JsonNode blocksNode = firstNonMissing(
                response.path("data").path("blocks"),
                response.path("blocks"),
                response.path("data").path("result").path("blocks")
        );
        if (blocksNode.isArray()) {
            for (JsonNode block : blocksNode) {
                String text = firstNonBlank(
                        block.path("text").asText(null),
                        block.path("content").asText(null),
                        block.asText(null)
                );
                if (StringUtils.hasText(text)) {
                    texts.add(text);
                }
            }
        }

        String wholeText = firstNonBlank(
                response.path("data").path("text").asText(null),
                response.path("text").asText(null)
        );
        if (texts.isEmpty() && StringUtils.hasText(wholeText)) {
            texts.add(wholeText);
        }
        return texts;
    }

    private List<TextBlock> requestOpenAiCompatibleBlocks(
            String sourceImageUrl,
            String targetLocale,
            int imageWidth,
            int imageHeight
    ) {
        String endpoint = normalizeApiBaseUrl(properties.getApiBaseUrl()) + "/chat/completions";
        Map<String, Object> body = new HashMap<>();
        body.put("model", properties.getModel());
        body.put("temperature", 0.1);
        body.put("response_format", Map.of("type", "json_object"));
        body.put("messages", List.of(
                Map.of(
                        "role", "system",
                        "content", buildSystemPrompt()
                ),
                Map.of(
                        "role", "user",
                        "content", List.of(
                                Map.of(
                                        "type", "text",
                                        "text", buildUserPrompt(targetLocale, imageWidth, imageHeight)
                                ),
                                Map.of(
                                        "type", "image_url",
                                        "image_url", Map.of("url", sourceImageUrl)
                                )
                        )
                )
        ));

        JsonNode response = postJson(endpoint, body);
        String content = extractChatContent(response);
        if (!StringUtils.hasText(content)) {
            return List.of();
        }

        try {
            JsonNode json = objectMapper.readTree(stripMarkdownFence(content));
            JsonNode blocksNode = json.path("blocks");
            if (!blocksNode.isArray()) {
                return List.of();
            }
            List<TextBlock> blocks = new ArrayList<>();
            for (JsonNode block : blocksNode) {
                String sourceText = firstNonBlank(
                        block.path("sourceText").asText(null),
                        block.path("text").asText(null)
                );
                String translatedText = firstNonBlank(
                        block.path("translatedText").asText(null),
                        block.path("translation").asText(null)
                );
                if (!StringUtils.hasText(translatedText)) {
                    continue;
                }
                int left = block.path("left").asInt(0);
                int top = block.path("top").asInt(0);
                int width = block.path("width").asInt(0);
                int height = block.path("height").asInt(0);
                if (width <= 0 || height <= 0) {
                    continue;
                }
                blocks.add(new TextBlock(
                        sourceText,
                        translatedText,
                        left,
                        top,
                        width,
                        height,
                        block.path("backgroundColor").asText(null),
                        block.path("textColor").asText(null)
                ));
            }
            return blocks;
        } catch (Exception ex) {
            logger.error("解析 OpenAI 兼容图片翻译响应失败: {}", content, ex);
            throw new IllegalStateException("解析图片翻译结果失败: " + ex.getMessage(), ex);
        }
    }

    private JsonNode callRenderService(String sourceImageUrl, String targetLocale, List<String> recognizedTexts) {
        Map<String, Object> body = new HashMap<>();
        body.put("imageUrl", sourceImageUrl);
        body.put("targetLocale", targetLocale);
        body.put("mode", "replace_text");
        if (!recognizedTexts.isEmpty()) {
            body.put("ocrTexts", recognizedTexts);
        }
        return postJson(properties.getRenderUrl(), body);
    }

    private JsonNode postJson(String url, Map<String, Object> body) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON_VALUE);
            String apiKey = properties.getApiKey();
            if (StringUtils.hasText(apiKey)) {
                String safeApiKey = Objects.requireNonNull(apiKey).trim();
                headers.set(HttpHeaders.AUTHORIZATION, "Bearer " + safeApiKey);
                headers.add("X-Api-Key", safeApiKey);
            }

            HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(Objects.requireNonNull(url), requestEntity, String.class);
            String responseBody = Objects.requireNonNullElse(response.getBody(), "{}");
            return objectMapper.readTree(responseBody);
        } catch (Exception ex) {
            logger.error("调用第三方图片翻译服务失败: url={}", url, ex);
            throw new IllegalStateException("调用第三方图片翻译服务失败: " + ex.getMessage(), ex);
        }
    }

    private String uploadGeneratedImage(byte[] fileBytes, String sourceImageUrl, String targetLocale) {
        if (!StringUtils.hasText(properties.getUploadUrl()) || !StringUtils.hasText(properties.getUploadApiKey())) {
            throw new IllegalStateException("翻译图片上传服务未配置");
        }

        try {
            String extension = guessExtension(sourceImageUrl);
            String filename = "translated-" + targetLocale + "-" + System.currentTimeMillis() + "." + extension;

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            ByteArrayResource fileResource = new ByteArrayResource(Objects.requireNonNull(fileBytes)) {
                @Override
                public String getFilename() {
                    return filename;
                }
            };

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", fileResource);
            body.add("apiKey", properties.getUploadApiKey());

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(
                    Objects.requireNonNull(properties.getUploadUrl()),
                    requestEntity,
                    String.class
            );
            String responseBody = response.getBody();
            if (!StringUtils.hasText(responseBody)) {
                throw new IllegalStateException("上传图片成功响应为空");
            }

            JsonNode root = objectMapper.readTree(responseBody);
            String uploadedUrl = firstNonBlank(
                    root.path("data").path("url").asText(null),
                    root.path("url").asText(null)
            );
            if (StringUtils.hasText(uploadedUrl)) {
                return uploadedUrl;
            }
            throw new IllegalStateException("上传图片成功但未返回 url");
        } catch (Exception ex) {
            logger.error("上传翻译图片失败", ex);
            throw new IllegalStateException("上传翻译图片失败: " + ex.getMessage(), ex);
        }
    }

    private BufferedImage downloadImage(String sourceImageUrl) {
        try (InputStream inputStream = new URL(sourceImageUrl).openStream()) {
            BufferedImage image = ImageIO.read(inputStream);
            if (image == null) {
                throw new IllegalStateException("无法读取图片内容");
            }
            return image;
        } catch (Exception ex) {
            logger.error("下载原图失败: {}", sourceImageUrl, ex);
            throw new IllegalStateException("下载原图失败: " + ex.getMessage(), ex);
        }
    }

    private String extractImageUrl(JsonNode response) {
        return firstNonBlank(
                response.path("data").path("imageUrl").asText(null),
                response.path("imageUrl").asText(null),
                response.path("data").path("url").asText(null),
                response.path("url").asText(null)
        );
    }

    private String extractBase64(JsonNode response) {
        return firstNonBlank(
                response.path("data").path("imageBase64").asText(null),
                response.path("imageBase64").asText(null),
                response.path("data").path("base64").asText(null),
                response.path("base64").asText(null)
        );
    }

    private String extractChatContent(JsonNode response) {
        JsonNode contentNode = response.path("choices").path(0).path("message").path("content");
        if (contentNode.isTextual()) {
            return contentNode.asText();
        }
        if (contentNode.isArray()) {
            StringBuilder contentBuilder = new StringBuilder();
            for (JsonNode item : contentNode) {
                String text = item.path("text").asText(null);
                if (StringUtils.hasText(text)) {
                    contentBuilder.append(text);
                }
            }
            return contentBuilder.toString();
        }
        return null;
    }

    private JsonNode firstNonMissing(JsonNode... nodes) {
        for (JsonNode node : nodes) {
            if (node != null && !node.isMissingNode() && !node.isNull()) {
                return node;
            }
        }
        return objectMapper.nullNode();
    }

    private String firstNonBlank(String... values) {
        for (String value : values) {
            if (StringUtils.hasText(value)) {
                return value;
            }
        }
        return null;
    }

    private String stripBase64Prefix(String base64) {
        int commaIndex = base64.indexOf(',');
        return commaIndex >= 0 ? base64.substring(commaIndex + 1) : base64;
    }

    private String stripMarkdownFence(String content) {
        String trimmed = content == null ? "" : content.trim();
        if (trimmed.startsWith("```")) {
            int firstLineBreak = trimmed.indexOf('\n');
            int lastFence = trimmed.lastIndexOf("```");
            if (firstLineBreak > 0 && lastFence > firstLineBreak) {
                return trimmed.substring(firstLineBreak + 1, lastFence).trim();
            }
        }
        return trimmed;
    }

    private String normalizeApiBaseUrl(String apiBaseUrl) {
        String trimmed = Objects.requireNonNull(apiBaseUrl).trim();
        return trimmed.endsWith("/") ? trimmed.substring(0, trimmed.length() - 1) : trimmed;
    }

    private String buildSystemPrompt() {
        return """
                You are an OCR and translation engine for UI screenshots and poster-like images.
                Detect only visible text that should be translated.
                Return strict JSON only with this schema:
                {
                  "blocks": [
                    {
                      "sourceText": "original text",
                      "translatedText": "translated text",
                      "left": 0,
                      "top": 0,
                      "width": 0,
                      "height": 0,
                      "backgroundColor": "#FFFFFF",
                      "textColor": "#222222"
                    }
                  ]
                }
                Rules:
                - Coordinates must be pixel values on the original image.
                - Keep each block focused on one natural text region.
                - If no translatable text exists, return {"blocks":[]}.
                - Do not wrap in markdown.
                """;
    }

    private String buildUserPrompt(String targetLocale, int imageWidth, int imageHeight) {
        return "Translate visible Chinese text in this image into " + targetLocale
                + ". The image size is " + imageWidth + "x" + imageHeight
                + " pixels. Preserve meaning and marketing tone. "
                + "Return only JSON blocks with pixel bounding boxes that can be redrawn locally.";
    }

    private String guessExtension(String sourceImageUrl) {
        String lower = sourceImageUrl == null ? "" : sourceImageUrl.toLowerCase();
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) {
            return "jpg";
        }
        if (lower.endsWith(".webp")) {
            return "webp";
        }
        return "png";
    }
}
