package org.office.starter.util;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.JsonNodeFactory;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

/**
 * JSON 路径解析与写回工具
 */
@Component
public class TranslationPathUtil {

    private static final Logger logger = LoggerFactory.getLogger(TranslationPathUtil.class);

    private final ObjectMapper objectMapper = new ObjectMapper();

    public String applyTranslation(String json, String path, String translatedValue) {
        if (!StringUtils.hasText(json)) {
            return json;
        }
        if (!StringUtils.hasText(path)) {
            return translatedValue;
        }

        try {
            JsonNode root = objectMapper.readTree(json);
            List<PathToken> tokens = parsePath(path);
            if (tokens.isEmpty()) {
                return json;
            }

            JsonNode current = root;
            for (int i = 0; i < tokens.size() - 1; i++) {
                PathToken token = tokens.get(i);
                current = token.read(current);
                if (current == null) {
                    logger.warn("翻译路径不存在，已忽略: {}", path);
                    return json;
                }
            }

            PathToken leaf = tokens.get(tokens.size() - 1);
            if (!leaf.write(current, translatedValue)) {
                logger.warn("翻译路径写回失败，已忽略: {}", path);
                return json;
            }

            return objectMapper.writeValueAsString(root);
        } catch (Exception ex) {
            logger.warn("处理翻译路径失败: {}", path, ex);
            return json;
        }
    }

    private List<PathToken> parsePath(String path) {
        List<PathToken> tokens = new ArrayList<>();
        StringBuilder buffer = new StringBuilder();
        for (int i = 0; i < path.length(); i++) {
            char current = path.charAt(i);
            if (current == '.') {
                if (buffer.length() > 0) {
                    tokens.add(PathToken.property(buffer.toString()));
                    buffer.setLength(0);
                }
                continue;
            }
            if (current == '[') {
                if (buffer.length() > 0) {
                    tokens.add(PathToken.property(buffer.toString()));
                    buffer.setLength(0);
                }
                int end = path.indexOf(']', i);
                if (end <= i + 1) {
                    return List.of();
                }
                String indexText = path.substring(i + 1, end);
                try {
                    tokens.add(PathToken.index(Integer.parseInt(indexText)));
                } catch (NumberFormatException ex) {
                    return List.of();
                }
                i = end;
                continue;
            }
            buffer.append(current);
        }
        if (buffer.length() > 0) {
            tokens.add(PathToken.property(buffer.toString()));
        }
        return tokens;
    }

    private static final class PathToken {
        private final String propertyName;
        private final Integer arrayIndex;

        private PathToken(String propertyName, Integer arrayIndex) {
            this.propertyName = propertyName;
            this.arrayIndex = arrayIndex;
        }

        static PathToken property(String propertyName) {
            return new PathToken(propertyName, null);
        }

        static PathToken index(Integer arrayIndex) {
            return new PathToken(null, arrayIndex);
        }

        JsonNode read(JsonNode current) {
            if (current == null) {
                return null;
            }
            if (propertyName != null) {
                return current.isObject() ? current.get(propertyName) : null;
            }
            if (arrayIndex != null) {
                return current.isArray() && arrayIndex >= 0 && arrayIndex < current.size()
                        ? current.get(arrayIndex)
                        : null;
            }
            return null;
        }

        boolean write(JsonNode current, String value) {
            if (propertyName != null) {
                if (!(current instanceof ObjectNode objectNode)) {
                    return false;
                }
                objectNode.put(propertyName, value);
                return true;
            }
            if (arrayIndex != null) {
                if (!(current instanceof ArrayNode arrayNode) || arrayIndex < 0 || arrayIndex >= arrayNode.size()) {
                    return false;
                }
                arrayNode.set(arrayIndex, JsonNodeFactory.instance.textNode(value));
                return true;
            }
            return false;
        }
    }
}
