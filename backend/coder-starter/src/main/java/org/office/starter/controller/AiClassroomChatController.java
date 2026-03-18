package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.dto.aiClassroom.*;
import org.office.starter.entity.AiClassroomChatMessage;
import org.office.starter.repository.AiClassroomChatMessageRepository;
import org.office.starter.repository.AiClassroomChatSessionRepository;
import org.office.starter.service.AiChatService;
import org.office.starter.service.AiClassroomChatService;
import org.office.starter.util.TokenUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import jakarta.servlet.http.HttpServletRequest;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.CompletableFuture;

/**
 * AI教室聊天控制器
 */
@RestController
@RequestMapping("/ai-classroom/chat")
public class AiClassroomChatController {
    
    private static final Logger logger = LoggerFactory.getLogger(AiClassroomChatController.class);
    
    private final AiClassroomChatService chatService;
    private final AiChatService aiChatService;
    private final TokenUtil tokenUtil;
    private final AiClassroomChatSessionRepository sessionRepository;
    private final AiClassroomChatMessageRepository messageRepository;
    
    public AiClassroomChatController(
        AiClassroomChatService chatService,
        AiChatService aiChatService,
        TokenUtil tokenUtil,
        AiClassroomChatSessionRepository sessionRepository,
        AiClassroomChatMessageRepository messageRepository
    ) {
        this.chatService = chatService;
        this.aiChatService = aiChatService;
        this.tokenUtil = tokenUtil;
        this.sessionRepository = sessionRepository;
        this.messageRepository = messageRepository;
    }
    
    /**
     * 创建会话
     * POST /api/ai-classroom/chat/sessions
     */
    @PostMapping("/sessions")
    public ApiResponse<ChatSessionDTO> createSession(
        @RequestBody(required = false) CreateSessionRequest request,
        HttpServletRequest httpRequest
    ) {
        try {
            Long userId = tokenUtil.getUserId(httpRequest);
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            if (request == null) {
                request = new CreateSessionRequest();
            }
            
            ChatSessionDTO session = chatService.createSession(userId, enterpriseId, request);
            return ApiResponse.success("会话创建成功", session);
        } catch (Exception e) {
            logger.error("创建会话失败", e);
            return ApiResponse.error(500, "创建会话失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取会话列表
     * GET /api/ai-classroom/chat/sessions
     */
    @GetMapping("/sessions")
    public ApiResponse<PageResponse<ChatSessionDTO>> getSessions(
        @RequestParam(required = false, defaultValue = "1") Integer page,
        @RequestParam(required = false, defaultValue = "20") Integer pageSize,
        HttpServletRequest httpRequest
    ) {
        try {
            Long userId = tokenUtil.getUserId(httpRequest);
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            PageResponse<ChatSessionDTO> sessions = chatService.getSessions(userId, enterpriseId, page, pageSize);
            return ApiResponse.success(sessions);
        } catch (Exception e) {
            logger.error("获取会话列表失败", e);
            return ApiResponse.error(500, "获取会话列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取会话消息历史
     * GET /api/ai-classroom/chat/sessions/{sessionId}/messages
     */
    @GetMapping("/sessions/{sessionId}/messages")
    public ApiResponse<PageResponse<ChatMessageDTO>> getMessages(
        @PathVariable Long sessionId,
        @RequestParam(required = false, defaultValue = "1") Integer page,
        @RequestParam(required = false, defaultValue = "50") Integer pageSize,
        HttpServletRequest httpRequest
    ) {
        try {
            Long userId = tokenUtil.getUserId(httpRequest);
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            PageResponse<ChatMessageDTO> messages = chatService.getMessages(sessionId, userId, enterpriseId, page, pageSize);
            return ApiResponse.success(messages);
        } catch (Exception e) {
            logger.error("获取会话消息失败", e);
            return ApiResponse.error(500, "获取会话消息失败: " + e.getMessage());
        }
    }
    
    /**
     * 发送消息（非流式）
     * POST /api/ai-classroom/chat/sessions/{sessionId}/messages
     */
    @PostMapping("/sessions/{sessionId}/messages")
    public ApiResponse<SendMessageResponse> sendMessage(
        @PathVariable Long sessionId,
        @RequestBody SendMessageRequest request,
        HttpServletRequest httpRequest
    ) {
        try {
            Long userId = tokenUtil.getUserId(httpRequest);
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            SendMessageResponse response = chatService.sendMessage(sessionId, userId, enterpriseId, request);
            return ApiResponse.success("消息发送成功", response);
        } catch (Exception e) {
            logger.error("发送消息失败", e);
            return ApiResponse.error(500, "发送消息失败: " + e.getMessage());
        }
    }
    
    /**
     * 发送消息（流式响应）
     * POST /api/ai-classroom/chat/sessions/{sessionId}/messages/stream
     */
    @PostMapping(value = "/sessions/{sessionId}/messages/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter sendMessageStream(
        @PathVariable Long sessionId,
        @RequestBody SendMessageRequest request,
        HttpServletRequest httpRequest
    ) {
        SseEmitter emitter = new SseEmitter(60000L); // 60秒超时
        
        CompletableFuture.runAsync(() -> {
            try {
                Long userId = tokenUtil.getUserId(httpRequest);
                Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
                
                if (userId == null) {
                    emitter.completeWithError(new RuntimeException("用户未登录"));
                    return;
                }
                
                // 验证会话
                var sessionOpt = sessionRepository.findByIdAndUserIdAndEnterpriseId(sessionId, userId, enterpriseId);
                if (sessionOpt.isEmpty()) {
                    emitter.completeWithError(new RuntimeException("会话不存在或无权限访问"));
                    return;
                }
                
                var session = sessionOpt.get();
                if (session.getStatus() != 1) {
                    emitter.completeWithError(new RuntimeException("会话已关闭"));
                    return;
                }
                
                // 保存用户消息（使用Service方法，确保事务管理）
                ChatMessageDTO userMessageDTO;
                try {
                    userMessageDTO = chatService.saveUserMessage(sessionId, userId, enterpriseId, request.getContent());
                    logger.info("用户消息已保存到数据库，消息ID: {}, 会话ID: {}", userMessageDTO.getId(), sessionId);
                } catch (Exception e) {
                    logger.error("保存用户消息失败", e);
                    emitter.completeWithError(new RuntimeException("保存用户消息失败: " + e.getMessage()));
                    return;
                }
                
                // 发送用户消息事件
                emitter.send(SseEmitter.event()
                    .name("userMessage")
                    .data(userMessageDTO));
                
                // 获取历史消息
                List<AiClassroomChatMessage> historyMessages = messageRepository.findBySessionIdOrderByCreatedAtAsc(sessionId);
                
                // 构建上下文
                String contextContent = aiChatService.buildContext(historyMessages, request.getContent());
                
                // 调用AI模型（流式）
                HttpURLConnection connection = aiChatService.getAIResponseStream(contextContent);
                
                StringBuilder fullContent = new StringBuilder();
                try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(connection.getInputStream(), StandardCharsets.UTF_8))) {
                    
                    String line;
                    boolean isFirstLine = true;
                    while ((line = reader.readLine()) != null) {
                        if (!isFirstLine) {
                            fullContent.append("\n");
                        }
                        fullContent.append(line);
                        isFirstLine = false;
                        
                        emitter.send(SseEmitter.event()
                            .name("chunk")
                            .data(line));
                    }
                }
                
                // 保存完整AI回复（使用Service方法，确保事务管理）
                String fullContentStr = fullContent.toString();
                ChatMessageDTO assistantMessageDTO;
                try {
                    assistantMessageDTO = chatService.saveAssistantMessage(sessionId, userId, enterpriseId, fullContentStr);
                    logger.info("AI助手消息已保存到数据库，消息ID: {}, 会话ID: {}, 内容长度: {}", 
                        assistantMessageDTO.getId(), sessionId, fullContentStr.length());
                } catch (Exception e) {
                    logger.error("保存AI助手消息失败", e);
                    emitter.completeWithError(new RuntimeException("保存AI助手消息失败: " + e.getMessage()));
                    return;
                }
                
                // 发送完整消息事件
                emitter.send(SseEmitter.event()
                    .name("assistantMessage")
                    .data(assistantMessageDTO));
                
                emitter.complete();
                
            } catch (Exception e) {
                logger.error("流式发送消息失败", e);
                emitter.completeWithError(e);
            }
        });
        
        return emitter;
    }
    
    /**
     * 批量保存消息（用于外部AI服务场景）
     * POST /api/ai-classroom/chat/sessions/{sessionId}/messages/batch
     */
    @PostMapping("/sessions/{sessionId}/messages/batch")
    public ApiResponse<BatchSaveMessagesResponse> batchSaveMessages(
        @PathVariable Long sessionId,
        @RequestBody BatchSaveMessagesRequest request,
        HttpServletRequest httpRequest
    ) {
        try {
            Long userId = tokenUtil.getUserId(httpRequest);
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            // 验证请求参数
            if (request.getUserMessage() == null || request.getUserMessage().getContent() == null) {
                return ApiResponse.error(400, "用户消息内容不能为空");
            }
            
            if (request.getAssistantMessage() == null || request.getAssistantMessage().getContent() == null) {
                return ApiResponse.error(400, "AI助手消息内容不能为空");
            }
            
            // 调用Service方法批量保存
            BatchSaveMessagesResponse response = chatService.batchSaveMessages(
                sessionId,
                userId,
                enterpriseId,
                request.getUserMessage().getContent(),
                request.getAssistantMessage().getContent()
            );
            
            return ApiResponse.success("消息保存成功", response);
        } catch (Exception e) {
            logger.error("批量保存消息失败", e);
            return ApiResponse.error(500, "批量保存消息失败: " + e.getMessage());
        }
    }
    
    /**
     * 删除会话
     * DELETE /api/ai-classroom/chat/sessions/{sessionId}
     */
    @DeleteMapping("/sessions/{sessionId}")
    public ApiResponse<Void> deleteSession(
        @PathVariable Long sessionId,
        HttpServletRequest httpRequest
    ) {
        try {
            Long userId = tokenUtil.getUserId(httpRequest);
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            
            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            
            chatService.deleteSession(sessionId, userId, enterpriseId);
            return ApiResponse.success("会话删除成功", null);
        } catch (Exception e) {
            logger.error("删除会话失败", e);
            return ApiResponse.error(500, "删除会话失败: " + e.getMessage());
        }
    }
}
