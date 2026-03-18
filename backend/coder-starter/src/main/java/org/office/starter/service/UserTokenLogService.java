package org.office.starter.service;

import org.office.starter.entity.UserToken;

/**
 * 用户Token日志服务接口
 */
public interface UserTokenLogService {
    
    /**
     * 记录token日志
     * @param userToken UserToken对象
     */
    void logToken(UserToken userToken);
}


