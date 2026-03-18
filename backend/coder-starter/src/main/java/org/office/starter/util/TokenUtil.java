package org.office.starter.util;

import jakarta.servlet.http.HttpServletRequest;
import org.office.starter.entity.UserToken;
import org.office.starter.repository.AdminUserRepository;
import org.office.starter.repository.EnterpriseRepository;
import org.office.starter.repository.UserRepository;
import org.office.starter.service.UserTokenService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Token工具类
 * 统一处理token提取和用户信息获取
 */
@Component
public class TokenUtil {
    
    private static final Logger logger = LoggerFactory.getLogger(TokenUtil.class);
    
    private final UserTokenService tokenService;
    private final UserRepository userRepository;
    private final EnterpriseRepository enterpriseRepository;
    private final AdminUserRepository adminUserRepository;
    
    public TokenUtil(UserTokenService tokenService, UserRepository userRepository, EnterpriseRepository enterpriseRepository, AdminUserRepository adminUserRepository) {
        this.tokenService = tokenService;
        this.userRepository = userRepository;
        this.enterpriseRepository = enterpriseRepository;
        this.adminUserRepository = adminUserRepository;
    }
    
    /**
     * 从请求中提取token
     * 优先级：Authorization请求头 > Session
     * 
     * @param request HTTP请求对象
     * @return token字符串，如果不存在则返回null
     */
    public String extractToken(HttpServletRequest request) {
        // 优先从Authorization请求头获取Bearer token
        String token = extractTokenFromHeader(request);
        
        // 如果请求头没有token，则从session获取（向后兼容）
        if (token == null) {
            token = (String) request.getSession().getAttribute("token");
        }
        
        return token;
    }
    
    /**
     * 从Authorization请求头提取Bearer token
     * 
     * @param request HTTP请求对象
     * @return token字符串，如果不存在则返回null
     */
    private String extractTokenFromHeader(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7); // 移除"Bearer "前缀
        }
        return null;
    }
    
    /**
     * 从请求中获取UserToken对象
     * 
     * @param request HTTP请求对象
     * @return UserToken对象，如果token无效则返回null
     */
    public UserToken getUserToken(HttpServletRequest request) {
        String token = extractToken(request);
        if (token == null) {
            return null;
        }
        
        // 验证token并获取UserToken对象
        if (!tokenService.validateToken(token)) {
            return null;
        }
        
        return tokenService.getTokenInfo(token);
    }
    
    /**
     * 从请求中获取用户ID
     * 注意：对于企业登录，返回企业表的id；对于个人登录，返回用户表的id；对于管理员登录，返回管理员表的id
     * 
     * @param request HTTP请求对象
     * @return 用户ID或企业ID或管理员ID，如果token无效或用户/企业/管理员不存在则返回null
     */
    public Long getUserId(HttpServletRequest request) {
        UserToken userToken = getUserToken(request);
        if (userToken == null) {
            return null;
        }
        
        String phone = userToken.getPhoneNumber();
        String email = userToken.getEmail();
        String enterpriseId = userToken.getEnterpriseId();
        String loginType = userToken.getLoginType();
        String username = userToken.getUsername();
        
        // 优先判断是否为管理员登录
        if ("admin".equals(loginType)) {
            // 管理员登录：在 wcu_admin_user 表中查找
            return getAdminIdFromAdminTable(username, request);
        }
        
        // 判断是企业登录还是个人登录
        boolean isEnterpriseLogin = "enterprise".equals(loginType) || 
                                    (enterpriseId != null && !enterpriseId.trim().isEmpty());
        
        if (isEnterpriseLogin) {
            // 企业登录：在 wcu_enterprise 表中查找
            return getEnterpriseIdFromEnterpriseTable(phone, email, enterpriseId, request);
        } else {
            // 个人登录：在 wcu_user 表中查找
            return getUserIdFromUserTable(phone, email, enterpriseId, request);
        }
    }
    
    /**
     * 从管理员表中获取管理员ID
     * 
     * @param username 用户名
     * @param request HTTP请求对象（用于日志）
     * @return 管理员表的id（主键），如果不存在则返回null
     */
    private Long getAdminIdFromAdminTable(String username, HttpServletRequest request) {
        try {
            if (username != null && !username.trim().isEmpty()) {
                java.util.Optional<org.office.starter.entity.AdminUser> adminUserOpt = 
                    adminUserRepository.findByUsername(username.trim());
                if (adminUserOpt.isPresent()) {
                    return adminUserOpt.get().getId();
                }
            }
        } catch (Exception e) {
            logger.warn("从管理员表查找用户失败: username={}, error={}", username, e.getMessage());
        }
        
        return null;
    }
    
    /**
     * 从企业表中获取企业ID
     * 
     * @param phone 手机号
     * @param email 邮箱
     * @param enterpriseId 企业ID（业务唯一标识）
     * @param request HTTP请求对象（用于日志）
     * @return 企业表的id（主键），如果不存在则返回null
     */
    private Long getEnterpriseIdFromEnterpriseTable(String phone, String email, String enterpriseId, HttpServletRequest request) {
        try {
            // 策略1: 优先使用 enterpriseId（业务唯一标识）
            if (enterpriseId != null && !enterpriseId.trim().isEmpty()) {
                java.util.Optional<org.office.starter.entity.Enterprise> enterpriseOpt = 
                    enterpriseRepository.findByEnterpriseId(enterpriseId);
                if (enterpriseOpt.isPresent()) {
                    return enterpriseOpt.get().getId();
                }
            }
            
            // 策略2: 使用 email + enterpriseId
            if (email != null && !email.trim().isEmpty() && enterpriseId != null && !enterpriseId.trim().isEmpty()) {
                java.util.Optional<org.office.starter.entity.Enterprise> enterpriseOpt = 
                    enterpriseRepository.findByEmailAndEnterpriseId(email, enterpriseId);
                if (enterpriseOpt.isPresent()) {
                    return enterpriseOpt.get().getId();
                }
            }
            
            // 策略3: 使用 phone + enterpriseId
            if (phone != null && !phone.trim().isEmpty() && enterpriseId != null && !enterpriseId.trim().isEmpty()) {
                java.util.Optional<org.office.starter.entity.Enterprise> enterpriseOpt = 
                    enterpriseRepository.findByPhoneAndEnterpriseId(phone, enterpriseId);
                if (enterpriseOpt.isPresent()) {
                    return enterpriseOpt.get().getId();
                }
            }
            
            // 策略4: 仅使用 email（如果enterpriseId为空）
            if (email != null && !email.trim().isEmpty() && (enterpriseId == null || enterpriseId.trim().isEmpty())) {
                java.util.Optional<org.office.starter.entity.Enterprise> enterpriseOpt = 
                    enterpriseRepository.findByEmail(email);
                if (enterpriseOpt.isPresent()) {
                    return enterpriseOpt.get().getId();
                }
            }
            
        } catch (Exception e) {
            // 查询失败，返回null
        }
        
        return null;
    }
    
    /**
     * 从用户表中获取用户ID
     * 
     * @param phone 手机号
     * @param email 邮箱
     * @param enterpriseId 企业ID（个人登录时可能为空）
     * @param request HTTP请求对象（用于日志）
     * @return 用户表的id（主键），如果不存在则返回null
     */
    private Long getUserIdFromUserTable(String phone, String email, String enterpriseId, HttpServletRequest request) {
        try {
            // 策略1: 尝试精确匹配（phone + email + enterpriseId）
            List<org.office.starter.entity.User> users = userRepository.findByPhoneAndEmailAndEnterpriseId(
                phone, email, enterpriseId
            );
            
            if (users != null && !users.isEmpty()) {
                return users.get(0).getId();
            }
            
            // 策略2: 如果精确匹配失败，尝试 phone + enterpriseId（phone通常最可靠）
            if (phone != null && !phone.trim().isEmpty() && enterpriseId != null && !enterpriseId.trim().isEmpty()) {
                java.util.Optional<org.office.starter.entity.User> userOpt = 
                    userRepository.findByPhoneAndEnterpriseId(phone, enterpriseId);
                if (userOpt.isPresent()) {
                    return userOpt.get().getId();
                }
            }
            
            // 策略3: 尝试 email + enterpriseId
            if (email != null && !email.trim().isEmpty() && enterpriseId != null && !enterpriseId.trim().isEmpty()) {
                java.util.Optional<org.office.starter.entity.User> userOpt = 
                    userRepository.findByEmailAndEnterpriseId(email, enterpriseId);
                if (userOpt.isPresent()) {
                    return userOpt.get().getId();
                }
            }
            
        } catch (Exception e) {
            // 查询失败，返回null
        }
        
        return null;
    }
    
    /**
     * 从请求中获取机构ID
     * 
     * @param request HTTP请求对象
     * @return 机构ID，如果token无效则返回0（总平台）
     */
    public Long getEnterpriseId(HttpServletRequest request) {
        UserToken userToken = getUserToken(request);
        if (userToken == null) {
            return 0L; // 默认返回0（总平台）
        }
        
        String enterpriseIdStr = userToken.getEnterpriseId();
        if (enterpriseIdStr == null || enterpriseIdStr.trim().isEmpty()) {
            return 0L; // 默认返回0（总平台）
        }
        
        try {
            return Long.parseLong(enterpriseIdStr);
        } catch (NumberFormatException e) {
            logger.warn("无效的enterpriseId: {}", enterpriseIdStr);
            return 0L;
        }
    }
    
    /**
     * 从请求中获取管理员用户ID（管理后台使用）
     * 与getUserId相同，但命名更明确表示这是管理员ID
     * 
     * @param request HTTP请求对象
     * @return 管理员用户ID，如果token无效或用户不存在则返回null
     */
    public Long getAdminUserId(HttpServletRequest request) {
        return getUserId(request);
    }
    
    /**
     * 验证token是否有效
     * 
     * @param request HTTP请求对象
     * @return true表示token有效，false表示无效
     */
    public boolean validateToken(HttpServletRequest request) {
        String token = extractToken(request);
        if (token == null) {
            return false;
        }
        return tokenService.validateToken(token);
    }
}

