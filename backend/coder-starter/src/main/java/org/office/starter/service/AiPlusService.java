package org.office.starter.service;

import org.office.starter.dto.AiPlusLoginResponse;
import org.office.starter.dto.AiPlusTokenBundle;

/**
 * AiPlus服务接口
 */
public interface AiPlusService {

    /**
     * 使用授权码换取 OAuth2 token。
     *
     * @param code 授权码
     * @param redirectUri 回调地址
     * @param codeVerifier PKCE code verifier
     * @return token 组
     */
    AiPlusTokenBundle exchangeAuthorizationCode(String code, String redirectUri, String codeVerifier);

    /**
     * 根据 access token 获取个人信息。
     *
     * @param accessToken access token
     * @return 用户信息
     */
    AiPlusLoginResponse.CompanyUser getUserInfoByAccessToken(String accessToken);

    /**
     * 使用 refresh token 刷新个人侧 token。
     *
     * @param refreshToken refresh token
     * @return 新 token 组
     */
    AiPlusTokenBundle refreshAccessToken(String refreshToken);

    /**
     * 注销个人侧 token。
     *
     * @param accessToken access token
     * @param refreshToken refresh token，可为空
     */
    void logout(String accessToken, String refreshToken);
}


