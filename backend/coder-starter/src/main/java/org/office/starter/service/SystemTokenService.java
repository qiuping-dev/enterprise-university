package org.office.starter.service;

import org.office.starter.dto.AiPlusLoginResponse;
import org.office.starter.dto.AdminLoginResponse;
import org.office.starter.dto.TeacherLoginResponse;
import org.office.starter.entity.UserToken;

import java.time.LocalDateTime;

/**
 * 系统Token服务接口
 */
public interface SystemTokenService {

    /**
     * 使用新 AiPlus 回调参数换发本地系统 token。
     *
     * @param app 应用标识
     * @param accessToken AiPlus access token
     * @param refreshToken AiPlus refresh token
     * @param accessTokenExpireAt access token 过期时间
     * @param refreshTokenExpireAt refresh token 过期时间
     * @return 登录响应，包含系统token和用户信息
     */
    AiPlusLoginResponse loginWithAiPlusCallback(String app,
                                                String accessToken,
                                                String refreshToken,
                                                LocalDateTime accessTokenExpireAt,
                                                LocalDateTime refreshTokenExpireAt);

    /**
     * 管理后台用户名密码登录，生成系统token
     * @param username 用户名
     * @param password 密码
     * @return 登录响应，包含系统token和用户信息
     */
    AdminLoginResponse loginWithAdminCredentials(String username, String password);
    
    /**
     * 教师手机号密码登录，生成系统token
     * @param phone 手机号
     * @param password 密码
     * @return 登录响应，包含系统token和教师信息
     */
    TeacherLoginResponse loginWithTeacherCredentials(String phone, String password);

    /**
     * 从新 AiPlus 刷新用户 token 与资料。
     *
     * @param userToken UserToken对象
     * @return 刷新后的UserToken对象
     */
    UserToken refreshUserTokenFromAiPlus(UserToken userToken);

    /**
     * 同步用户信息到user表
     * 确保不同登录类型和enterpriseId的用户创建不同的user记录
     * 
     * @param username 用户名
     * @param phone 手机号
     * @param email 邮箱
     * @param loginType 登录类型
     * @param enterpriseId 企业ID
     */
    void syncUser(String username, String phone, String email, String loginType, String enterpriseId);

    /**
     * 个人侧退出登录时，注销本地 token 并尝试同步登出 AiPlus。
     *
     * @param userToken 本地 token
     */
    void logoutUserToken(UserToken userToken);

    /**
     * 仅清理本地 token 与缓存，不直接调用 AiPlus 远程登出。
     *
     * @param userToken 本地 token
     */
    void logoutUserTokenLocally(UserToken userToken);
}















