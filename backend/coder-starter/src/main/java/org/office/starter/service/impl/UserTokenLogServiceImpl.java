package org.office.starter.service.impl;

import org.office.starter.entity.UserToken;
import org.office.starter.entity.UserTokenLog;
import org.office.starter.repository.UserTokenLogRepository;
import org.office.starter.service.UserTokenLogService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * 用户Token日志服务实现类
 */
@Service
public class UserTokenLogServiceImpl implements UserTokenLogService {
    
    private static final Logger logger = LoggerFactory.getLogger(UserTokenLogServiceImpl.class);
    
    private final UserTokenLogRepository logRepository;
    
    public UserTokenLogServiceImpl(UserTokenLogRepository logRepository) {
        this.logRepository = logRepository;
    }
    
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void logToken(UserToken userToken) {
        try {
            if (userToken == null || userToken.getToken() == null) {
                return;
            }
            
            // 先查询是否已存在该token的日志记录
            Optional<UserTokenLog> existingLog = logRepository.findByToken(userToken.getToken());
            
            if (existingLog.isPresent()) {
                // 如果已存在，只更新最后使用时间
                LocalDateTime lastUsedTime = userToken.getLastUsedTime() != null 
                    ? userToken.getLastUsedTime() 
                    : LocalDateTime.now();
                logRepository.updateLastUsedTime(userToken.getToken(), lastUsedTime);
                logger.debug("更新token日志的最后使用时间: token={}", 
                    userToken.getToken().substring(0, Math.min(10, userToken.getToken().length())) + "...");
            } else {
                // 如果不存在，创建新记录
                UserTokenLog log = new UserTokenLog();
                log.setToken(userToken.getToken());
                log.setAiPlusToken(userToken.getAiPlusToken());
                log.setUsername(userToken.getUsername());
                log.setPhoneNumber(userToken.getPhoneNumber());
                log.setEmail(userToken.getEmail());
                log.setLoginType(userToken.getLoginType());
                log.setEnterpriseId(userToken.getEnterpriseId());
                log.setEnterpriseName(userToken.getEnterpriseName());
                log.setCreateTime(userToken.getCreateTime() != null ? userToken.getCreateTime() : LocalDateTime.now());
                log.setLastUsedTime(userToken.getLastUsedTime() != null ? userToken.getLastUsedTime() : LocalDateTime.now());
                log.setIsValid(userToken.getIsValid() != null ? userToken.getIsValid() : true);
                log.setUuid(userToken.getUuid());
                
                logRepository.save(log);
            }
        } catch (Exception e) {
            // 日志记录失败不影响主流程，只记录错误日志
            logger.error("记录token日志失败: {}", e.getMessage(), e);
        }
    }
}


