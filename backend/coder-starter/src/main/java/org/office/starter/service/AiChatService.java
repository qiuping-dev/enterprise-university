package org.office.starter.service;

import org.office.starter.entity.AiClassroomChatMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.List;

/**
 * AI聊天服务
 * 负责调用外部AI模型API
 */
@Service
public class AiChatService {
    
    private static final Logger logger = LoggerFactory.getLogger(AiChatService.class);
    private static final String API_BASE = "https://api.ai-center.corporate-advisory.cn/api/v1/chat";
    private static final String AI_ASSISTANT_MODEL_ID = "473";
    private static final String AI_ASSISTANT_FIXED_MODEL_ID = "8b613758-dbbc-4fc8-82ff-5d20070106a9";
    private static final String AI_ASSISTANT_FIXED_CONTEXT_ID = "2cc39f10-026b-11f1-8411-8914d7b8bd49";
    
    private final RestTemplate restTemplate;
    
    public AiChatService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }
    
    /**
     * 构建历史消息上下文
     */
    public String buildContext(List<AiClassroomChatMessage> historyMessages, String currentMessage) {
        StringBuilder context = new StringBuilder();
        
        // 添加历史消息（限制最近20条）
        List<AiClassroomChatMessage> recentMessages = historyMessages.size() > 20 
            ? historyMessages.subList(historyMessages.size() - 20, historyMessages.size())
            : historyMessages;
        
        for (AiClassroomChatMessage msg : recentMessages) {
            if ("user".equals(msg.getRole())) {
                context.append("用户: ").append(msg.getContent()).append("\n");
            } else {
                context.append("助手: ").append(msg.getContent()).append("\n");
            }
        }
        
        // 添加当前消息
        context.append("用户: ").append(currentMessage);
        
        return context.toString();
    }
    
    /**
     * 调用AI模型获取流式响应
     * 注意：这个方法返回Response对象，由调用方处理流式数据
     * 
     * @param content 用户消息内容（包含历史上下文）
     * @return HTTP响应对象（流式）
     */
    public HttpURLConnection getAIResponseStream(String content) {
        try {
            URL url = new URL(API_BASE + "/send2");
            HttpURLConnection connection = (HttpURLConnection) url.openConnection();
            connection.setRequestMethod("POST");
            connection.setDoOutput(true);
            connection.setRequestProperty("Content-Type", "multipart/form-data; boundary=----WebKitFormBoundary");
            
            // 构建FormData
            String boundary = "----WebKitFormBoundary";
            String formData = "--" + boundary + "\r\n"
                + "Content-Disposition: form-data; name=\"model_id\"\r\n\r\n"
                + AI_ASSISTANT_FIXED_MODEL_ID + "\r\n"
                + "--" + boundary + "\r\n"
                + "Content-Disposition: form-data; name=\"context_id\"\r\n\r\n"
                + AI_ASSISTANT_FIXED_CONTEXT_ID + "\r\n"
                + "--" + boundary + "\r\n"
                + "Content-Disposition: form-data; name=\"content\"\r\n\r\n"
                + content + "\r\n"
                + "--" + boundary + "--\r\n";
            
            connection.getOutputStream().write(formData.getBytes(StandardCharsets.UTF_8));
            
            return connection;
            
        } catch (Exception e) {
            logger.error("调用AI模型流式接口失败", e);
            throw new RuntimeException("调用AI模型失败: " + e.getMessage(), e);
        }
    }
    
    /**
     * 调用AI模型获取完整响应（非流式，简化版本）
     * 注意：这个方法会等待完整响应，适合非流式场景
     * 
     * @param content 用户消息内容（包含历史上下文）
     * @return AI回复内容
     */
    public String getAIResponse(String content) {
        try {
            HttpURLConnection connection = getAIResponseStream(content);
            
            // 读取完整响应
            StringBuilder response = new StringBuilder();
            try (InputStream inputStream = connection.getInputStream();
                 BufferedReader reader = new BufferedReader(
                     new InputStreamReader(inputStream, StandardCharsets.UTF_8))) {
                
                String line;
                while ((line = reader.readLine()) != null) {
                    // 去除标签
                    String cleanLine = line
                        .replaceAll("<tab_models_start>.*?<tab_models_tabs_end>", "")
                        .trim();
                    if (!cleanLine.isEmpty()) {
                        response.append(cleanLine);
                    }
                }
            }
            
            return response.toString();
            
        } catch (Exception e) {
            logger.error("调用AI模型失败", e);
            throw new RuntimeException("调用AI模型失败: " + e.getMessage(), e);
        }
    }
}
