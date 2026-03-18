package org.office.starter.service;

import org.office.starter.dto.AiPlusEnterpriseInfo;
import org.office.starter.dto.AiPlusLoginResponse;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 用户信息缓存服务
 * 用于缓存从AiPlus获取的用户信息和企业信息，减少API调用，提高性能
 * 缓存过期时间：10分钟
 */
@Service
public class UserInfoCacheService {
    
    /**
     * 缓存项，包含数据和过期时间
     */
    private static class CacheItem<T> {
        private final T data;
        private final LocalDateTime expireTime;
        
        public CacheItem(T data, long expireMinutes) {
            this.data = data;
            this.expireTime = LocalDateTime.now().plusMinutes(expireMinutes);
        }
        
        public T getData() {
            return data;
        }
        
        public boolean isExpired() {
            return LocalDateTime.now().isAfter(expireTime);
        }
    }
    
    // 用户信息缓存：key为系统token，value为用户信息
    private final Map<String, CacheItem<AiPlusLoginResponse.CompanyUser>> userInfoCache = new ConcurrentHashMap<>();
    
    // 企业信息缓存：key为系统token，value为企业信息
    private final Map<String, CacheItem<AiPlusEnterpriseInfo>> enterpriseInfoCache = new ConcurrentHashMap<>();
    
    // 缓存过期时间（分钟）
    private static final long CACHE_EXPIRE_MINUTES = 10;
    
    /**
     * 缓存用户信息
     * @param systemToken 系统token
     * @param userInfo 用户信息
     */
    public void cacheUserInfo(String systemToken, AiPlusLoginResponse.CompanyUser userInfo) {
        if (systemToken != null && userInfo != null) {
            userInfoCache.put(systemToken, new CacheItem<>(userInfo, CACHE_EXPIRE_MINUTES));
        }
    }
    
    /**
     * 获取缓存的用户信息
     * @param systemToken 系统token
     * @return 用户信息，如果不存在或已过期则返回null
     */
    public AiPlusLoginResponse.CompanyUser getUserInfo(String systemToken) {
        if (systemToken == null) {
            return null;
        }
        
        CacheItem<AiPlusLoginResponse.CompanyUser> item = userInfoCache.get(systemToken);
        if (item == null) {
            return null;
        }
        
        // 检查是否过期
        if (item.isExpired()) {
            userInfoCache.remove(systemToken);
            return null;
        }
        
        return item.getData();
    }
    
    /**
     * 缓存企业信息
     * @param systemToken 系统token
     * @param enterpriseInfo 企业信息
     */
    public void cacheEnterpriseInfo(String systemToken, AiPlusEnterpriseInfo enterpriseInfo) {
        if (systemToken != null && enterpriseInfo != null) {
            enterpriseInfoCache.put(systemToken, new CacheItem<>(enterpriseInfo, CACHE_EXPIRE_MINUTES));
        }
    }
    
    /**
     * 获取缓存的企业信息
     * @param systemToken 系统token
     * @return 企业信息，如果不存在或已过期则返回null
     */
    public AiPlusEnterpriseInfo getEnterpriseInfo(String systemToken) {
        if (systemToken == null) {
            return null;
        }
        
        CacheItem<AiPlusEnterpriseInfo> item = enterpriseInfoCache.get(systemToken);
        if (item == null) {
            return null;
        }
        
        // 检查是否过期
        if (item.isExpired()) {
            enterpriseInfoCache.remove(systemToken);
            return null;
        }
        
        return item.getData();
    }
    
    /**
     * 移除用户信息缓存
     * @param systemToken 系统token
     */
    public void removeUserInfo(String systemToken) {
        if (systemToken != null) {
            userInfoCache.remove(systemToken);
        }
    }
    
    /**
     * 移除企业信息缓存
     * @param systemToken 系统token
     */
    public void removeEnterpriseInfo(String systemToken) {
        if (systemToken != null) {
            enterpriseInfoCache.remove(systemToken);
        }
    }
    
    /**
     * 移除所有缓存（用户信息和企业信息）
     * @param systemToken 系统token
     */
    public void removeAll(String systemToken) {
        removeUserInfo(systemToken);
        removeEnterpriseInfo(systemToken);
    }
    
    /**
     * 批量移除缓存
     * @param systemTokens 系统token列表
     */
    public void removeAllBySystemTokens(java.util.List<String> systemTokens) {
        if (systemTokens != null) {
            for (String systemToken : systemTokens) {
                removeAll(systemToken);
            }
        }
    }
    
    /**
     * 清理所有过期的缓存项
     * 可以定期调用此方法清理过期缓存
     */
    public void cleanExpiredCache() {
        // 清理过期的用户信息缓存
        userInfoCache.entrySet().removeIf(entry -> entry.getValue().isExpired());
        
        // 清理过期的企业信息缓存
        enterpriseInfoCache.entrySet().removeIf(entry -> entry.getValue().isExpired());
    }
}













