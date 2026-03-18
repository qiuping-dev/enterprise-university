package org.office.starter.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.office.starter.service.RagflowSyncService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Recover;
import org.springframework.retry.annotation.Retryable;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
public class RagflowSyncServiceImpl implements RagflowSyncService {

    private static final Logger logger = LoggerFactory.getLogger(RagflowSyncServiceImpl.class);

    // 按需求固定为常量
    private static final String RAGFLOW_BASE_URL = "https://rag.ai.corporate-advisory.cn";
    private static final String RAGFLOW_API_KEY = "ragflow-A5Nzc3NDg0MTYxNDExZjFiMWFlODI4Y2";
    private static final String RAGFLOW_DATASET_ID = "33b33432161311f1bcf4828cf0747dd2";
    private static final String RAGFLOW_CHAT_ID = "10569b44161511f19281828cf0747dd2";
    private static final String RAGFLOW_DEGRADED_ANSWER = "AI服务暂时繁忙，请稍后再试。";

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public RagflowSyncServiceImpl(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
        this.objectMapper = new ObjectMapper();
    }

    @Override
    public List<String> syncDocumentAndParse(byte[] fileBytes, String filename) {
        if (fileBytes == null || fileBytes.length == 0) {
            throw new RuntimeException("RAGFlow同步失败：文件内容为空");
        }
        if (filename == null || filename.trim().isEmpty()) {
            throw new RuntimeException("RAGFlow同步失败：文件名为空");
        }

        List<String> documentIds = uploadDocuments(fileBytes, filename);
        triggerChunks(documentIds);
        return documentIds;
    }

    @Override
    @Retryable(
            retryFor = {
                    ResourceAccessException.class,
                    HttpServerErrorException.class,
                    HttpClientErrorException.TooManyRequests.class
            },
            maxAttempts = 3,
            backoff = @Backoff(delay = 300, multiplier = 2.0, maxDelay = 2000)
    )
    public RagflowChatResult chatWithDocuments(String message, String conversationId, List<String> documentIds) {
        if (message == null || message.trim().isEmpty()) {
            throw new RuntimeException("RAGFlow聊天失败：消息不能为空");
        }
        if (documentIds == null || documentIds.isEmpty()) {
            throw new RuntimeException("RAGFlow聊天失败：document_ids 为空");
        }

        String url = RAGFLOW_BASE_URL + "/api/v1/chats_openai/" + RAGFLOW_CHAT_ID + "/chat/completions";
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.add(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON_VALUE);
            headers.setBearerAuth(RAGFLOW_API_KEY);

            Map<String, Object> body = new HashMap<>();
            body.put("model", "model");
            body.put("stream", false);
            body.put("messages", List.of(Map.of("role", "user", "content", message.trim())));
            body.put("document_ids", documentIds);
            if (conversationId != null && !conversationId.trim().isEmpty()) {
                body.put("conversation_id", conversationId.trim());
            }

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

            RagflowChatResult result = parseChatResult(response.getBody());
            logger.info("RAGFlow 按文档聊天成功: conversationId={}, documentIds={}",
                    result.getConversationId(), documentIds);
            return result;
        } catch (ResourceAccessException | HttpServerErrorException | HttpClientErrorException.TooManyRequests e) {
            // 交给 Spring Retry 进行短重试，避免瞬时网络抖动直接失败。
            logger.warn("RAGFlow 按文档聊天触发可重试异常: documentIds={}, message={}", documentIds, e.getMessage());
            throw e;
        } catch (Exception e) {
            logger.error("RAGFlow 按文档聊天失败: documentIds={}", documentIds, e);
            throw new RuntimeException("RAGFlow聊天失败: " + e.getMessage(), e);
        }
    }

    @Recover
    public RagflowChatResult recoverChat(ResourceAccessException e, String message, String conversationId, List<String> documentIds) {
        logger.error("RAGFlow按文档聊天重试后仍失败（网络异常）: documentIds={}", documentIds, e);
        return new RagflowChatResult(RAGFLOW_DEGRADED_ANSWER, conversationId);
    }

    @Recover
    public RagflowChatResult recoverChat(HttpServerErrorException e, String message, String conversationId, List<String> documentIds) {
        logger.error("RAGFlow按文档聊天重试后仍失败（服务端异常）: documentIds={}", documentIds, e);
        return new RagflowChatResult(RAGFLOW_DEGRADED_ANSWER, conversationId);
    }

    @Recover
    public RagflowChatResult recoverChat(HttpClientErrorException.TooManyRequests e, String message, String conversationId, List<String> documentIds) {
        logger.error("RAGFlow按文档聊天重试后仍失败（限流）: documentIds={}", documentIds, e);
        return new RagflowChatResult(RAGFLOW_DEGRADED_ANSWER, conversationId);
    }

    private List<String> uploadDocuments(byte[] fileBytes, String filename) {
        String url = RAGFLOW_BASE_URL + "/api/v1/datasets/" + RAGFLOW_DATASET_ID + "/documents";
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);
            headers.add(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON_VALUE);
            headers.setBearerAuth(RAGFLOW_API_KEY);

            ByteArrayResource resource = new ByteArrayResource(Objects.requireNonNull(fileBytes, "fileBytes")) {
                @Override
                public String getFilename() {
                    return filename;
                }
            };

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", resource);

            HttpEntity<MultiValueMap<String, Object>> entity = new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

            List<String> documentIds = parseDocumentIds(response.getBody());
            logger.info("RAGFlow documents 上传成功: filename={}, documentIds={}", filename, documentIds);
            return documentIds;
        } catch (Exception e) {
            logger.error("RAGFlow documents 上传失败: filename={}", filename, e);
            throw new RuntimeException("RAGFlow documents 上传失败: " + e.getMessage(), e);
        }
    }

    private void triggerChunks(List<String> documentIds) {
        if (documentIds == null || documentIds.isEmpty()) {
            throw new RuntimeException("RAGFlow解析失败：document_ids 为空");
        }

        String url = RAGFLOW_BASE_URL + "/api/v1/datasets/" + RAGFLOW_DATASET_ID + "/chunks";
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.add(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON_VALUE);
            headers.setBearerAuth(RAGFLOW_API_KEY);

            Map<String, Object> body = Map.of("document_ids", documentIds);
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

            ensureCodeZero(response.getBody(), "RAGFlow chunks 解析触发失败");
            logger.info("RAGFlow chunks 触发成功: documentIds={}", documentIds);
        } catch (Exception e) {
            logger.error("RAGFlow chunks 触发失败: documentIds={}", documentIds, e);
            throw new RuntimeException("RAGFlow chunks 解析触发失败: " + e.getMessage(), e);
        }
    }

    private List<String> parseDocumentIds(String responseBody) throws Exception {
        JsonNode root = ensureCodeZero(responseBody, "RAGFlow documents 上传失败");
        JsonNode dataNode = root.path("data");
        List<String> documentIds = new ArrayList<>();

        if (dataNode.isArray()) {
            for (JsonNode node : dataNode) {
                String id = node.path("id").asText(null);
                if (id != null && !id.isBlank()) {
                    documentIds.add(id);
                }
            }
        } else if (dataNode.isObject()) {
            if (dataNode.has("document_ids") && dataNode.get("document_ids").isArray()) {
                for (JsonNode node : dataNode.get("document_ids")) {
                    String id = node.asText(null);
                    if (id != null && !id.isBlank()) {
                        documentIds.add(id);
                    }
                }
            } else {
                String id = dataNode.path("id").asText(null);
                if (id != null && !id.isBlank()) {
                    documentIds.add(id);
                }
            }
        }

        if (documentIds.isEmpty()) {
            throw new RuntimeException("RAGFlow documents 上传成功但未返回 document_ids");
        }
        return documentIds;
    }

    private JsonNode ensureCodeZero(String responseBody, String errorPrefix) throws Exception {
        if (responseBody == null || responseBody.isBlank()) {
            throw new RuntimeException(errorPrefix + "：空响应");
        }

        JsonNode root = objectMapper.readTree(responseBody);
        int code = root.path("code").asInt(Integer.MIN_VALUE);
        if (code != 0) {
            String msg = root.path("message").asText("");
            if (msg.isBlank()) {
                msg = new String(responseBody.getBytes(StandardCharsets.UTF_8), StandardCharsets.UTF_8);
            }
            throw new RuntimeException(errorPrefix + "，code=" + code + "，message=" + msg);
        }
        return root;
    }

    private RagflowChatResult parseChatResult(String responseBody) throws Exception {
        if (responseBody == null || responseBody.isBlank()) {
            throw new RuntimeException("RAGFlow聊天失败：空响应");
        }

        JsonNode root = objectMapper.readTree(responseBody);

        // chats_openai 接口返回为 OpenAI 结构（通常无 code 字段），优先按 choices 解析
        JsonNode choices = root.path("choices");
        if (choices.isArray() && !choices.isEmpty()) {
            String answer = choices.get(0).path("message").path("content").asText("");
            if (answer != null && !answer.isBlank()) {
                String conversationId = root.path("conversation_id").asText(null);
                return new RagflowChatResult(answer, conversationId);
            }
        }

        // 兼容旧格式（包含 code/data）
        JsonNode checkedRoot = ensureCodeZero(responseBody, "RAGFlow聊天失败");
        String conversationId = checkedRoot.path("conversation_id").asText(null);

        String answer = "";
        JsonNode checkedChoices = checkedRoot.path("choices");
        if (checkedChoices.isArray() && !checkedChoices.isEmpty()) {
            answer = checkedChoices.get(0).path("message").path("content").asText("");
        }

        if (answer == null || answer.isBlank()) {
            JsonNode dataNode = checkedRoot.path("data");
            if (dataNode.isObject()) {
                answer = dataNode.path("answer").asText("");
                if (answer == null || answer.isBlank()) {
                    answer = dataNode.path("content").asText("");
                }
            }
        }

        if (answer == null || answer.isBlank()) {
            throw new RuntimeException("RAGFlow聊天失败：响应中未获取到有效回答");
        }

        return new RagflowChatResult(answer, conversationId);
    }
}
