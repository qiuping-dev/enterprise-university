package org.office.starter.service.impl;

import org.office.starter.dto.AdminLoginResponse;
import org.office.starter.dto.AiPlusLoginResponse;
import org.office.starter.dto.AiPlusTokenBundle;
import org.office.starter.dto.TeacherLoginResponse;
import org.office.starter.entity.AdminUser;
import org.office.starter.entity.Teacher;
import org.office.starter.entity.UserToken;
import org.office.starter.repository.AdminUserRepository;
import org.office.starter.service.AiPlusService;
import org.office.starter.service.AiPlusTokenCacheService;
import org.office.starter.service.SystemTokenService;
import org.office.starter.service.TeacherService;
import org.office.starter.service.UserInfoCacheService;
import org.office.starter.service.UserService;
import org.office.starter.service.UserTokenService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * 系统 Token 服务。
 */
@Service
public class SystemTokenServiceImpl implements SystemTokenService {

    private static final org.slf4j.Logger logger = org.slf4j.LoggerFactory.getLogger(SystemTokenServiceImpl.class);

    private final AiPlusService aiPlusService;
    private final AiPlusTokenCacheService aiPlusTokenCacheService;
    private final UserInfoCacheService userInfoCacheService;
    private final UserService userService;
    private final UserTokenService userTokenService;
    private final AdminUserRepository adminUserRepository;
    private final TeacherService teacherService;
    private final PasswordEncoder passwordEncoder;
    private final TransactionTemplate transactionTemplate;

    @Autowired
    @Lazy
    private SystemTokenService self;

    public SystemTokenServiceImpl(AiPlusService aiPlusService,
                                  AiPlusTokenCacheService aiPlusTokenCacheService,
                                  UserInfoCacheService userInfoCacheService,
                                  UserService userService,
                                  UserTokenService userTokenService,
                                  AdminUserRepository adminUserRepository,
                                  TeacherService teacherService,
                                  org.springframework.transaction.PlatformTransactionManager transactionManager) {
        this.aiPlusService = aiPlusService;
        this.aiPlusTokenCacheService = aiPlusTokenCacheService;
        this.userInfoCacheService = userInfoCacheService;
        this.userService = userService;
        this.userTokenService = userTokenService;
        this.adminUserRepository = adminUserRepository;
        this.teacherService = teacherService;
        this.passwordEncoder = new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder();
        this.transactionTemplate = new TransactionTemplate(transactionManager);
        this.transactionTemplate.setPropagationBehavior(TransactionTemplate.PROPAGATION_NOT_SUPPORTED);
    }

    @Override
    @Transactional
    public AiPlusLoginResponse loginWithAiPlusCallback(String app,
                                                       String accessToken,
                                                       String refreshToken,
                                                       LocalDateTime accessTokenExpireAt,
                                                       LocalDateTime refreshTokenExpireAt) {
        if (!StringUtils.hasText(accessToken)) {
            throw new IllegalArgumentException("AiPlus access token 不能为空");
        }

        AiPlusLoginResponse.CompanyUser userInfo = fetchAiPlusUserInfo(accessToken);
        String systemToken = UUID.randomUUID().toString().replace("-", "");

        persistPersonalToken(systemToken, app, userInfo, accessToken, refreshToken, accessTokenExpireAt, refreshTokenExpireAt);

        try {
            self.syncUser(userInfo.getName(), userInfo.getPhone(), userInfo.getEmail(), "personal", null);
        } catch (Exception ex) {
            logger.warn("同步个人用户失败: {}", ex.getMessage());
        }

        AiPlusLoginResponse response = new AiPlusLoginResponse();
        response.setLogin_token(systemToken);
        response.setCompany(userInfo);
        return response;
    }

    @Override
    @Transactional
    public AdminLoginResponse loginWithAdminCredentials(String username, String password) {
        Optional<AdminUser> adminUserOpt = adminUserRepository.findByUsername(username);
        if (adminUserOpt.isEmpty() || !adminUserOpt.get().getPassword().equals(password)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "用户名或密码错误");
        }

        AdminUser adminUser = adminUserOpt.get();
        if (!Boolean.TRUE.equals(adminUser.getEnabled())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "用户已被禁用");
        }

        String systemToken = UUID.randomUUID().toString().replace("-", "");
        Map<String, String> tokenParams = new LinkedHashMap<>();
        tokenParams.put("username", adminUser.getUsername());
        tokenParams.put("login_type", "admin");
        userTokenService.saveToken(systemToken, tokenParams);

        AdminLoginResponse response = new AdminLoginResponse();
        response.setLogin_token(systemToken);
        AdminLoginResponse.AdminUserInfo userInfo = new AdminLoginResponse.AdminUserInfo();
        userInfo.setId(adminUser.getId());
        userInfo.setUsername(adminUser.getUsername());
        userInfo.setNickname(adminUser.getNickname());
        response.setUser(userInfo);
        return response;
    }

    @Override
    @Transactional
    public TeacherLoginResponse loginWithTeacherCredentials(String phone, String password) {
        Teacher teacher = teacherService.getTeacherByPhone(phone);
        if (teacher == null || !passwordEncoder.matches(password, teacher.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "手机号或密码错误");
        }

        String systemToken = UUID.randomUUID().toString().replace("-", "");
        Map<String, String> tokenParams = new LinkedHashMap<>();
        tokenParams.put("username", teacher.getPhone());
        tokenParams.put("phone_number", teacher.getPhone());
        tokenParams.put("login_type", "teacher");
        if (teacher.getId() != null) {
            tokenParams.put("uuid", String.valueOf(teacher.getId()));
        }
        userTokenService.saveToken(systemToken, tokenParams);

        try {
            self.syncUser(teacher.getPhone(), teacher.getPhone(), null, "teacher", null);
        } catch (Exception ex) {
            logger.warn("教师登录同步用户失败: {}", ex.getMessage());
        }

        TeacherLoginResponse response = new TeacherLoginResponse();
        response.setLogin_token(systemToken);
        TeacherLoginResponse.TeacherInfo teacherInfo = new TeacherLoginResponse.TeacherInfo();
        teacherInfo.setId(teacher.getId());
        teacherInfo.setPhone(teacher.getPhone());
        response.setTeacher(teacherInfo);
        return response;
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void syncUser(String username, String phone, String email, String loginType, String enterpriseId) {
        if (!StringUtils.hasText(username) || "admin".equals(loginType)) {
            return;
        }
        if ("enterprise".equals(loginType) && StringUtils.hasText(enterpriseId)) {
            return;
        }
        try {
            String userType;
            if ("teacher".equals(loginType)) {
                userType = "teacher";
            } else if ("enterprise".equals(loginType)) {
                userType = "enterprise";
            } else {
                userType = "scholar";
            }
            userService.createOrUpdateUser(username, phone, email, userType, enterpriseId);
        } catch (Exception ex) {
            logger.error("同步用户失败: {}", ex.getMessage(), ex);
        }
    }

    @Override
    @Transactional
    public UserToken refreshUserTokenFromAiPlus(UserToken userToken) {
        if (userToken == null || !StringUtils.hasText(userToken.getToken())) {
            return userToken;
        }
        String accessToken = resolveAccessToken(userToken);
        String refreshToken = userToken.getRefreshToken();

        try {
            if (isAccessTokenExpired(userToken) && StringUtils.hasText(refreshToken)) {
                AiPlusTokenBundle refreshed = aiPlusService.refreshAccessToken(refreshToken);
                accessToken = refreshed.getAccessToken();
                refreshToken = refreshed.getRefreshToken();
                userToken.setAccessToken(accessToken);
                userToken.setAiPlusToken(accessToken);
                userToken.setRefreshToken(refreshToken);
                userToken.setAccessTokenExpireAt(refreshed.getAccessTokenExpireAt());
                userToken.setRefreshTokenExpireAt(refreshed.getRefreshTokenExpireAt());
            }

            AiPlusLoginResponse.CompanyUser userInfo = fetchAiPlusUserInfo(accessToken);
            persistPersonalToken(
                    userToken.getToken(),
                    userToken.getApp(),
                    userInfo,
                    accessToken,
                    refreshToken,
                    userToken.getAccessTokenExpireAt(),
                    userToken.getRefreshTokenExpireAt()
            );
            try {
                self.syncUser(userInfo.getName(), userInfo.getPhone(), userInfo.getEmail(), "personal", null);
            } catch (Exception ex) {
                logger.warn("刷新后同步用户失败: {}", ex.getMessage());
            }
            return userTokenService.getTokenInfo(userToken.getToken());
        } catch (Exception ex) {
            logger.error("刷新用户 token 失败: {}", ex.getMessage(), ex);
            throw new RuntimeException("刷新个人登录态失败: " + ex.getMessage(), ex);
        }
    }

    @Override
    @Transactional
    public void logoutUserToken(UserToken userToken) {
        if (userToken == null || !StringUtils.hasText(userToken.getToken())) {
            return;
        }
        String accessToken = resolveAccessToken(userToken);
        aiPlusService.logout(accessToken, userToken.getRefreshToken());
        logoutUserTokenLocally(userToken);
    }

    @Override
    @Transactional
    public void logoutUserTokenLocally(UserToken userToken) {
        if (userToken == null || !StringUtils.hasText(userToken.getToken())) {
            return;
        }
        aiPlusTokenCacheService.removeAiPlusToken(userToken.getToken());
        userInfoCacheService.removeAll(userToken.getToken());
        userTokenService.invalidateToken(userToken.getToken());
    }

    private AiPlusLoginResponse.CompanyUser fetchAiPlusUserInfo(String accessToken) {
        return transactionTemplate.execute(status -> aiPlusService.getUserInfoByAccessToken(accessToken));
    }

    private void persistPersonalToken(String systemToken,
                                      String app,
                                      AiPlusLoginResponse.CompanyUser userInfo,
                                      String accessToken,
                                      String refreshToken,
                                      LocalDateTime accessTokenExpireAt,
                                      LocalDateTime refreshTokenExpireAt) {
        aiPlusTokenCacheService.cacheAiPlusToken(systemToken, accessToken);
        userInfoCacheService.cacheUserInfo(systemToken, userInfo);

        Map<String, String> tokenParams = new LinkedHashMap<>();
        tokenParams.put("username", userInfo.getName());
        tokenParams.put("phone_number", userInfo.getPhone());
        tokenParams.put("email", userInfo.getEmail());
        tokenParams.put("login_type", "personal");
        tokenParams.put("source", "AI_PLUS");
        tokenParams.put("app", app);
        tokenParams.put("ai_plus_token", accessToken);
        tokenParams.put("access_token", accessToken);
        tokenParams.put("refresh_token", refreshToken);
        tokenParams.put("access_token_expire_at", formatDateTime(accessTokenExpireAt));
        tokenParams.put("refresh_token_expire_at", formatDateTime(refreshTokenExpireAt));
        if (userInfo.getId() != null) {
            tokenParams.put("uuid", String.valueOf(userInfo.getId()));
            tokenParams.put("aiplus_user_id", String.valueOf(userInfo.getId()));
        }
        if (StringUtils.hasText(userInfo.getAi_plus_no())) {
            tokenParams.put("aiplus_user_id", userInfo.getAi_plus_no());
        }
        userTokenService.saveToken(systemToken, tokenParams);
    }

    private boolean isAccessTokenExpired(UserToken userToken) {
        return userToken.getAccessTokenExpireAt() != null
                && userToken.getAccessTokenExpireAt().isBefore(LocalDateTime.now().plusMinutes(1));
    }

    private String resolveAccessToken(UserToken userToken) {
        if (StringUtils.hasText(userToken.getAccessToken())) {
            return userToken.getAccessToken();
        }
        return userToken.getAiPlusToken();
    }

    private String formatDateTime(LocalDateTime value) {
        return value == null ? null : value.toString();
    }
}
