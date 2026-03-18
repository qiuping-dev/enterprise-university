package org.office.starter.service.impl;

import org.office.starter.entity.UserToken;
import org.office.starter.repository.UserTokenRepository;
import org.office.starter.service.UserTokenService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

/**
 * 用户Token服务实现类 - 适配重新设计的登录表
 */
@Service
public class UserTokenServiceImpl implements UserTokenService {
    
    private final UserTokenRepository tokenRepository;
    
    public UserTokenServiceImpl(UserTokenRepository tokenRepository) {
        this.tokenRepository = tokenRepository;
    }
    
    @Override
    @Transactional
    public UserToken saveToken(String token, Map<String, String> params) {
        Optional<UserToken> existingToken = tokenRepository.findByTokenAndIsValidTrue(token);
        
        UserToken userToken;
        if (existingToken.isPresent()) {
            userToken = existingToken.get();
        } else {
            userToken = new UserToken();
            userToken.setToken(token);
        }
        
        if (params.containsKey("username")) {
            userToken.setUsername(params.get("username"));
        }
        if (params.containsKey("phone_number")) {
            userToken.setPhoneNumber(params.get("phone_number"));
        }
        if (params.containsKey("email")) {
            userToken.setEmail(params.get("email"));
        }
        if (params.containsKey("login_type")) {
            userToken.setLoginType(params.get("login_type"));
        }
        if (params.containsKey("enterprise_id")) {
            userToken.setEnterpriseId(params.get("enterprise_id"));
        }
        if (params.containsKey("enterprise_name")) {
            userToken.setEnterpriseName(params.get("enterprise_name"));
        }
        if (params.containsKey("ai_plus_token")) {
            userToken.setAiPlusToken(params.get("ai_plus_token"));
        }
        if (params.containsKey("access_token")) {
            userToken.setAccessToken(params.get("access_token"));
        }
        if (params.containsKey("refresh_token")) {
            userToken.setRefreshToken(params.get("refresh_token"));
        }
        if (params.containsKey("access_token_expire_at")) {
            userToken.setAccessTokenExpireAt(parseDateTime(params.get("access_token_expire_at")));
        }
        if (params.containsKey("refresh_token_expire_at")) {
            userToken.setRefreshTokenExpireAt(parseDateTime(params.get("refresh_token_expire_at")));
        }
        if (params.containsKey("uuid")) {
            try {
                userToken.setUuid(Integer.parseInt(params.get("uuid")));
            } catch (NumberFormatException e) {
                // 忽略无效的uuid值
            }
        }
        if (params.containsKey("source")) {
            userToken.setSource(params.get("source"));
        }
        if (params.containsKey("app")) {
            userToken.setApp(params.get("app"));
        }
        if (params.containsKey("aiplus_user_id")) {
            userToken.setAiplusUserId(params.get("aiplus_user_id"));
        }
        if (params.containsKey("account_id")) {
            try {
                userToken.setAccountId(Long.parseLong(params.get("account_id")));
            } catch (NumberFormatException e) {
                // 忽略无效的accountId值
            }
        }
        
        userToken.setLastUsedTime(LocalDateTime.now());
        userToken.setIsValid(true);
        
        return tokenRepository.save(userToken);
    }

    private LocalDateTime parseDateTime(String value) {
        try {
            return (value == null || value.trim().isEmpty()) ? null : LocalDateTime.parse(value.trim());
        } catch (Exception ignored) {
            return null;
        }
    }
    
    @Override
    public UserToken getTokenInfo(String token) {
        return tokenRepository.findByTokenAndIsValidTrue(token).orElse(null);
    }
    
    @Override
    public boolean validateToken(String token) {
        if (token == null || token.isEmpty()) {
            return false;
        }
        return tokenRepository.findByTokenAndIsValidTrue(token).isPresent();
    }
    
    @Override
    @Transactional
    public void invalidateToken(String token) {
        tokenRepository.invalidateToken(token);
    }
    
    @Override
    @Transactional
    public void updateLastUsedTime(String token) {
        tokenRepository.updateLastUsedTime(token, LocalDateTime.now());
    }
}
