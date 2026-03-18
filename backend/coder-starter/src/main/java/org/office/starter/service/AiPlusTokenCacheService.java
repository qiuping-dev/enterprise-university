package org.office.starter.service;

import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * AiPlus Token缓存服务
 * 用于在内存中缓存AiPlus token，不存储到数据库
 */
@Service
public class AiPlusTokenCacheService {
    
    // 使用ConcurrentHashMap存储AiPlus token，key为系统token，value为AiPlus token
    // 这样可以实现双向查找：通过系统token找到AiPlus token
    private final Map<String, String> systemTokenToAiPlusToken = new ConcurrentHashMap<>();
    
    // 反向映射：通过AiPlus token找到系统token（用于更新）
    private final Map<String, String> aiPlusTokenToSystemToken = new ConcurrentHashMap<>();
    
    /**
     * 缓存AiPlus token，关联到系统token
     * @param systemToken 系统token
     * @param aiPlusToken AiPlus token
     */
    public void cacheAiPlusToken(String systemToken, String aiPlusToken) {
        if (systemToken != null && aiPlusToken != null) {
            systemTokenToAiPlusToken.put(systemToken, aiPlusToken);
            aiPlusTokenToSystemToken.put(aiPlusToken, systemToken);
        }
    }
    
    /**
     * 根据系统token获取AiPlus token
     * @param systemToken 系统token
     * @return AiPlus token，如果不存在则返回null
     */
    public String getAiPlusToken(String systemToken) {
        return systemTokenToAiPlusToken.get(systemToken);
    }
    
    /**
     * 移除AiPlus token缓存
     * @param systemToken 系统token
     */
    public void removeAiPlusToken(String systemToken) {
        String aiPlusToken = systemTokenToAiPlusToken.remove(systemToken);
        if (aiPlusToken != null) {
            aiPlusTokenToSystemToken.remove(aiPlusToken);
        }
    }
    
    /**
     * 根据AiPlus token移除缓存
     * @param aiPlusToken AiPlus token
     */
    public void removeAiPlusTokenByAiPlusToken(String aiPlusToken) {
        String systemToken = aiPlusTokenToSystemToken.remove(aiPlusToken);
        if (systemToken != null) {
            systemTokenToAiPlusToken.remove(systemToken);
        }
    }
    
    /**
     * 检查系统token是否已缓存AiPlus token
     * @param systemToken 系统token
     * @return true表示已缓存，false表示未缓存
     */
    public boolean hasCached(String systemToken) {
        return systemTokenToAiPlusToken.containsKey(systemToken);
    }
    
    /**
     * 根据系统token列表批量移除AiPlus token缓存
     * 用于清理用户的所有旧token缓存
     * @param systemTokens 系统token列表
     */
    public void removeAiPlusTokensBySystemTokens(java.util.List<String> systemTokens) {
        if (systemTokens != null) {
            for (String systemToken : systemTokens) {
                removeAiPlusToken(systemToken);
            }
        }
    }
}








