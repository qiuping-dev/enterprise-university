package org.office.starter.service;

import org.office.starter.entity.UserToken;

import java.util.Map;

/**
 * 用户Token服务接口
 */
public interface UserTokenService {
    
    /**
     * 保存或更新token
     * @param token AiPlus返回的token
     * @param params 回调参数（包含token和其他参数）
     * @return 保存的UserToken对象
     */
    UserToken saveToken(String token, Map<String, String> params);
    
    /**
     * 根据token获取用户信息
     * @param token token值
     * @return UserToken对象，如果不存在或已失效则返回null
     */
    UserToken getTokenInfo(String token);
    
    /**
     * 验证token是否有效
     * @param token token值
     * @return true表示有效，false表示无效
     */
    boolean validateToken(String token);
    
    /**
     * 使token失效（登出）
     * @param token token值
     */
    void invalidateToken(String token);
    
    /**
     * 更新token的最后使用时间
     * @param token token值
     */
    void updateLastUsedTime(String token);
}

