package org.office.starter.service;

import org.office.starter.common.PageResponse;
import org.office.starter.dto.aiClassroom.*;
import org.office.starter.entity.AiClassroomChatMessage;
import org.office.starter.entity.AiClassroomChatSession;
import org.office.starter.repository.AiClassroomChatMessageRepository;
import org.office.starter.repository.AiClassroomChatSessionRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * AI教室聊天服务
 */
@Service
public class AiClassroomChatService {
    
    private static final Logger logger = LoggerFactory.getLogger(AiClassroomChatService.class);
    
    private final AiClassroomChatSessionRepository sessionRepository;
    private final AiClassroomChatMessageRepository messageRepository;
    private final AiChatService aiChatService;
    
    public AiClassroomChatService(
        AiClassroomChatSessionRepository sessionRepository,
        AiClassroomChatMessageRepository messageRepository,
        AiChatService aiChatService
    ) {
        this.sessionRepository = sessionRepository;
        this.messageRepository = messageRepository;
        this.aiChatService = aiChatService;
    }
    
    /**
     * 创建会话
     */
    @Transactional
    public ChatSessionDTO createSession(Long userId, Long enterpriseId, CreateSessionRequest request) {
        AiClassroomChatSession session = new AiClassroomChatSession();
        session.setUserId(userId);
        session.setEnterpriseId(enterpriseId);
        session.setTitle(request.getTitle() != null ? request.getTitle() : "新对话");
        session.setContextType(request.getContextType());
        session.setContextId(request.getContextId());
        session.setStatus(1);
        
        session = sessionRepository.save(session);
        
        return convertToSessionDTO(session, "", null, 0);
    }
    
    /**
     * 获取会话列表
     */
    public PageResponse<ChatSessionDTO> getSessions(Long userId, Long enterpriseId, Integer page, Integer pageSize) {
        Pageable pageable = PageRequest.of(page - 1, pageSize, Sort.by(Sort.Direction.DESC, "updatedAt"));
        Page<AiClassroomChatSession> sessions = sessionRepository.findByUserIdAndEnterpriseIdAndStatusOrderByUpdatedAtDesc(
            userId, enterpriseId, 1, pageable
        );
        
        List<ChatSessionDTO> sessionDTOs = sessions.getContent().stream()
            .map(session -> {
                // 获取最后一条消息
                Optional<AiClassroomChatMessage> lastMessageOpt = messageRepository.findFirstBySessionIdOrderByCreatedAtDesc(session.getId());
                String lastMessage = lastMessageOpt.map(AiClassroomChatMessage::getContent).orElse("");
                LocalDateTime lastMessageAt = lastMessageOpt.map(AiClassroomChatMessage::getCreatedAt).orElse(null);
                
                // 获取消息总数
                long messageCount = messageRepository.countBySessionId(session.getId());
                
                return convertToSessionDTO(session, lastMessage, lastMessageAt, (int) messageCount);
            })
            .collect(Collectors.toList());
        
        return new PageResponse<>(
            sessions.getTotalElements(),
            page,
            pageSize,
            sessionDTOs
        );
    }
    
    /**
     * 获取会话消息历史
     */
    public PageResponse<ChatMessageDTO> getMessages(Long sessionId, Long userId, Long enterpriseId, Integer page, Integer pageSize) {
        // 验证会话所有权
        Optional<AiClassroomChatSession> sessionOpt = sessionRepository.findByIdAndUserIdAndEnterpriseId(
            sessionId, userId, enterpriseId
        );
        if (sessionOpt.isEmpty()) {
            throw new RuntimeException("会话不存在或无权限访问");
        }
        
        Pageable pageable = PageRequest.of(page - 1, pageSize, Sort.by(Sort.Direction.ASC, "createdAt"));
        Page<AiClassroomChatMessage> messages = messageRepository.findBySessionIdOrderByCreatedAtAsc(sessionId, pageable);
        
        List<ChatMessageDTO> messageDTOs = messages.getContent().stream()
            .map(this::convertToMessageDTO)
            .collect(Collectors.toList());
        
        return new PageResponse<>(
            messages.getTotalElements(),
            page,
            pageSize,
            messageDTOs
        );
    }
    
    /**
     * 发送消息
     */
    @Transactional
    public SendMessageResponse sendMessage(Long sessionId, Long userId, Long enterpriseId, SendMessageRequest request) {
        // 验证会话
        Optional<AiClassroomChatSession> sessionOpt = sessionRepository.findByIdAndUserIdAndEnterpriseId(
            sessionId, userId, enterpriseId
        );
        if (sessionOpt.isEmpty()) {
            throw new RuntimeException("会话不存在或无权限访问");
        }
        
        AiClassroomChatSession session = sessionOpt.get();
        if (session.getStatus() != 1) {
            throw new RuntimeException("会话已关闭");
        }
        
        // 保存用户消息
        AiClassroomChatMessage userMessage = new AiClassroomChatMessage();
        userMessage.setSessionId(sessionId);
        userMessage.setUserId(userId);
        userMessage.setEnterpriseId(enterpriseId);
        userMessage.setRole("user");
        userMessage.setContent(request.getContent());
        userMessage = messageRepository.save(userMessage);
        
        // 获取历史消息
        List<AiClassroomChatMessage> historyMessages = messageRepository.findBySessionIdOrderByCreatedAtAsc(sessionId);
        
        // 构建上下文
        String contextContent = aiChatService.buildContext(historyMessages, request.getContent());
        
        // 调用AI模型
        String aiResponse;
        try {
            aiResponse = aiChatService.getAIResponse(contextContent);
        } catch (Exception e) {
            logger.error("调用AI模型失败", e);
            aiResponse = "抱歉，系统暂时遇到问题，请稍后再试。";
        }
        
        // 保存AI回复
        AiClassroomChatMessage assistantMessage = new AiClassroomChatMessage();
        assistantMessage.setSessionId(sessionId);
        assistantMessage.setUserId(userId);
        assistantMessage.setEnterpriseId(enterpriseId);
        assistantMessage.setRole("assistant");
        assistantMessage.setContent(aiResponse);
        assistantMessage = messageRepository.save(assistantMessage);
        
        // 更新会话信息
        session.setUpdatedAt(LocalDateTime.now());
        // 如果标题是默认值，根据第一条消息生成标题
        if ("新对话".equals(session.getTitle()) && historyMessages.size() == 1) {
            String generatedTitle = request.getContent().length() > 20 
                ? request.getContent().substring(0, 20) + "..."
                : request.getContent();
            session.setTitle(generatedTitle);
        }
        sessionRepository.save(session);
        
        // 返回结果
        return new SendMessageResponse(
            convertToMessageDTO(userMessage),
            convertToMessageDTO(assistantMessage)
        );
    }
    
    /**
     * 保存用户消息（用于流式响应）
     */
    @Transactional
    public ChatMessageDTO saveUserMessage(Long sessionId, Long userId, Long enterpriseId, String content) {
        // 验证会话
        Optional<AiClassroomChatSession> sessionOpt = sessionRepository.findByIdAndUserIdAndEnterpriseId(
            sessionId, userId, enterpriseId
        );
        if (sessionOpt.isEmpty()) {
            throw new RuntimeException("会话不存在或无权限访问");
        }
        
        AiClassroomChatSession session = sessionOpt.get();
        if (session.getStatus() != 1) {
            throw new RuntimeException("会话已关闭");
        }
        
        // 保存用户消息
        AiClassroomChatMessage userMessage = new AiClassroomChatMessage();
        userMessage.setSessionId(sessionId);
        userMessage.setUserId(userId);
        userMessage.setEnterpriseId(enterpriseId);
        userMessage.setRole("user");
        userMessage.setContent(content);
        userMessage = messageRepository.save(userMessage);
        
        logger.info("保存用户消息成功，消息ID: {}, 会话ID: {}", userMessage.getId(), sessionId);
        
        return convertToMessageDTO(userMessage);
    }
    
    /**
     * 保存AI助手消息（用于流式响应）
     */
    @Transactional
    public ChatMessageDTO saveAssistantMessage(Long sessionId, Long userId, Long enterpriseId, String content) {
        // 验证会话
        Optional<AiClassroomChatSession> sessionOpt = sessionRepository.findByIdAndUserIdAndEnterpriseId(
            sessionId, userId, enterpriseId
        );
        if (sessionOpt.isEmpty()) {
            throw new RuntimeException("会话不存在或无权限访问");
        }
        
        AiClassroomChatSession session = sessionOpt.get();
        if (session.getStatus() != 1) {
            throw new RuntimeException("会话已关闭");
        }
        
        // 保存AI助手消息
        AiClassroomChatMessage assistantMessage = new AiClassroomChatMessage();
        assistantMessage.setSessionId(sessionId);
        assistantMessage.setUserId(userId);
        assistantMessage.setEnterpriseId(enterpriseId);
        assistantMessage.setRole("assistant");
        assistantMessage.setContent(content);
        assistantMessage = messageRepository.save(assistantMessage);
        
        // 更新会话信息
        session.setUpdatedAt(LocalDateTime.now());
        
        // 获取历史消息数量（不包括刚保存的这条）
        long messageCount = messageRepository.countBySessionId(sessionId);
        
        // 如果标题是默认值，根据第一条用户消息生成标题
        if ("新对话".equals(session.getTitle()) && messageCount == 2) {
            // 获取第一条用户消息
            List<AiClassroomChatMessage> userMessages = messageRepository.findBySessionIdOrderByCreatedAtAsc(sessionId)
                .stream()
                .filter(msg -> "user".equals(msg.getRole()))
                .limit(1)
                .collect(java.util.stream.Collectors.toList());
            
            if (!userMessages.isEmpty()) {
                String firstUserMessage = userMessages.get(0).getContent();
                String generatedTitle = firstUserMessage.length() > 20 
                    ? firstUserMessage.substring(0, 20) + "..."
                    : firstUserMessage;
                session.setTitle(generatedTitle);
            }
        }
        sessionRepository.save(session);
        
        logger.info("保存AI助手消息成功，消息ID: {}, 会话ID: {}, 内容长度: {}", 
            assistantMessage.getId(), sessionId, content.length());
        
        return convertToMessageDTO(assistantMessage);
    }
    
    /**
     * 批量保存用户消息和AI助手消息（用于外部AI服务场景）
     * 
     * @param sessionId 会话ID
     * @param userId 用户ID
     * @param enterpriseId 机构ID
     * @param userContent 用户消息内容
     * @param assistantContent AI助手消息内容
     * @return 保存后的消息DTO
     */
    @Transactional
    public BatchSaveMessagesResponse batchSaveMessages(
        Long sessionId, 
        Long userId, 
        Long enterpriseId, 
        String userContent, 
        String assistantContent
    ) {
        // 验证会话
        Optional<AiClassroomChatSession> sessionOpt = sessionRepository.findByIdAndUserIdAndEnterpriseId(
            sessionId, userId, enterpriseId
        );
        if (sessionOpt.isEmpty()) {
            throw new RuntimeException("会话不存在或无权限访问");
        }
        
        AiClassroomChatSession session = sessionOpt.get();
        if (session.getStatus() != 1) {
            throw new RuntimeException("会话已关闭");
        }
        
        AiClassroomChatMessage userMessage = new AiClassroomChatMessage();
        userMessage.setSessionId(sessionId);
        userMessage.setUserId(userId);
        userMessage.setEnterpriseId(enterpriseId);
        userMessage.setRole("user");
        userMessage.setContent(userContent);
        userMessage = messageRepository.save(userMessage);
        
        logger.info("保存用户消息成功，消息ID: {}, 会话ID: {}, 内容长度: {}", 
            userMessage.getId(), sessionId, userContent.length());
        
        AiClassroomChatMessage assistantMessage = new AiClassroomChatMessage();
        assistantMessage.setSessionId(sessionId);
        assistantMessage.setUserId(userId);
        assistantMessage.setEnterpriseId(enterpriseId);
        assistantMessage.setRole("assistant");
        assistantMessage.setContent(assistantContent);
        assistantMessage = messageRepository.save(assistantMessage);
        
        logger.info("保存AI助手消息成功，消息ID: {}, 会话ID: {}, 内容长度: {}", 
            assistantMessage.getId(), sessionId, assistantContent.length());
        
        // 更新会话信息
        session.setUpdatedAt(LocalDateTime.now());
        
        // 获取历史消息数量
        long messageCount = messageRepository.countBySessionId(sessionId);
        
        // 如果标题是默认值，根据第一条用户消息生成标题
        if ("新对话".equals(session.getTitle()) && messageCount == 2) {
            // 获取第一条用户消息
            List<AiClassroomChatMessage> userMessages = messageRepository.findBySessionIdOrderByCreatedAtAsc(sessionId)
                .stream()
                .filter(msg -> "user".equals(msg.getRole()))
                .limit(1)
                .collect(java.util.stream.Collectors.toList());
            
            if (!userMessages.isEmpty()) {
                String firstUserMessage = userMessages.get(0).getContent();
                String generatedTitle = firstUserMessage.length() > 20 
                    ? firstUserMessage.substring(0, 20) + "..."
                    : firstUserMessage;
                session.setTitle(generatedTitle);
            }
        }
        sessionRepository.save(session);
        
        // 返回保存后的消息DTO
        return new BatchSaveMessagesResponse(
            convertToMessageDTO(userMessage),
            convertToMessageDTO(assistantMessage)
        );
    }
    
    /**
     * 删除会话（软删除）
     */
    @Transactional
    public void deleteSession(Long sessionId, Long userId, Long enterpriseId) {
        Optional<AiClassroomChatSession> sessionOpt = sessionRepository.findByIdAndUserIdAndEnterpriseId(
            sessionId, userId, enterpriseId
        );
        if (sessionOpt.isEmpty()) {
            throw new RuntimeException("会话不存在或无权限删除");
        }
        
        AiClassroomChatSession session = sessionOpt.get();
        session.setStatus(0);
        session.setUpdatedAt(LocalDateTime.now());
        sessionRepository.save(session);
    }
    
    /**
     * 转换实体为DTO
     */
    private ChatSessionDTO convertToSessionDTO(AiClassroomChatSession session, String lastMessage, 
                                                LocalDateTime lastMessageAt, Integer messageCount) {
        ChatSessionDTO dto = new ChatSessionDTO();
        dto.setId(session.getId());
        dto.setTitle(session.getTitle());
        dto.setLastMessage(lastMessage);
        dto.setLastMessageAt(lastMessageAt);
        dto.setMessageCount(messageCount);
        dto.setContextType(session.getContextType());
        dto.setContextId(session.getContextId());
        dto.setCreatedAt(session.getCreatedAt());
        return dto;
    }
    
    /**
     * 转换消息实体为DTO
     */
    private ChatMessageDTO convertToMessageDTO(AiClassroomChatMessage message) {
        ChatMessageDTO dto = new ChatMessageDTO();
        dto.setId(message.getId());
        dto.setRole(message.getRole());
        dto.setContent(message.getContent());
        dto.setCreatedAt(message.getCreatedAt());
        dto.setMetadata(message.getMetadata());
        return dto;
    }
}
