package org.office.starter.util;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@Component
public class PageConfigImageScanner {

    private static final Pattern IMAGE_ARRAY_SRC_PATTERN = Pattern.compile(".*\\.images\\[\\d+\\]\\.src$");
    private static final Pattern LOGO_IMAGES_PATTERN = Pattern.compile(".*\\.logoImages\\[\\d+\\]$");

    private final ObjectMapper objectMapper = new ObjectMapper();

    public List<ImageReference> scan(String pageConfigJson) {
        if (!StringUtils.hasText(pageConfigJson)) {
            return List.of();
        }

        try {
            JsonNode root = objectMapper.readTree(pageConfigJson);
            List<ImageReference> result = new ArrayList<>();
            traverse(root, "", result);
            return result;
        } catch (Exception ex) {
            return List.of();
        }
    }

    private void traverse(JsonNode node, String path, List<ImageReference> result) {
        if (node == null || node.isNull()) {
            return;
        }

        if (node.isObject()) {
            Iterator<Map.Entry<String, JsonNode>> fields = node.properties().iterator();
            while (fields.hasNext()) {
                Map.Entry<String, JsonNode> entry = fields.next();
                String childPath = path.isEmpty() ? entry.getKey() : path + "." + entry.getKey();
                traverse(entry.getValue(), childPath, result);
            }
            return;
        }

        if (node.isArray()) {
            for (int i = 0; i < node.size(); i++) {
                String childPath = path + "[" + i + "]";
                traverse(node.get(i), childPath, result);
            }
            return;
        }

        if (!node.isTextual()) {
            return;
        }

        String value = node.asText();
        if (isImagePath(path, value)) {
            result.add(new ImageReference(path, value));
        }
    }

    private boolean isImagePath(String path, String value) {
        if (!StringUtils.hasText(path) || !StringUtils.hasText(value)) {
            return false;
        }

        String lowerValue = value.toLowerCase();
        boolean looksLikeImage = lowerValue.contains("/image/")
                || lowerValue.startsWith("storage/material/image/")
                || lowerValue.endsWith(".png")
                || lowerValue.endsWith(".jpg")
                || lowerValue.endsWith(".jpeg")
                || lowerValue.endsWith(".webp");

        if (!looksLikeImage) {
            return false;
        }

        return path.endsWith(".imageSrc")
                || IMAGE_ARRAY_SRC_PATTERN.matcher(path).matches()
                || LOGO_IMAGES_PATTERN.matcher(path).matches()
                || path.endsWith(".coverImage");
    }

    public record ImageReference(String jsonPath, String sourcePath) {
    }
}
