package org.office.starter.repository;

import org.office.starter.entity.UserToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.List;

/**
 * UserToken仓库接口，适配重新设计的登录表
 */
public interface UserTokenRepository extends JpaRepository<UserToken, Long> {
    
    /**
     * 根据AiPlus token查找有效的token记录
     */
    Optional<UserToken> findByAiPlusTokenAndIsValidTrue(String aiPlusToken);

    /**
     * 精确查找：根据 AiPlus token、登录类型和企业ID查找有效记录
     * 修复：确保NULL值匹配的精确性，避免不同企业ID之间的错误匹配
     * - 当enterpriseId不为NULL时，只匹配enterpriseId完全相等的记录
     * - 当enterpriseId为NULL时，只匹配enterpriseId也为NULL的记录（个人账号）
     */
    @Query("SELECT ut FROM UserToken ut WHERE ut.aiPlusToken = :aiPlusToken " +
           "AND ut.loginType = :loginType " +
           "AND ((:enterpriseId IS NULL AND ut.enterpriseId IS NULL) OR " +
           "     (:enterpriseId IS NOT NULL AND ut.enterpriseId = :enterpriseId)) " +
           "AND ut.isValid = true")
    Optional<UserToken> findByAiPlusTokenAndLoginTypeAndEnterpriseIdAndIsValidTrue(
        @Param("aiPlusToken") String aiPlusToken, 
        @Param("loginType") String loginType, 
        @Param("enterpriseId") String enterpriseId);
    
    /**
     * 根据用户名、登录类型和企业ID使旧token失效
     * 修复：增加enterpriseId参数，确保只失效相同企业的token，避免误失效其他企业的token
     */
    @Modifying
    @Query("UPDATE UserToken ut SET ut.isValid = false WHERE ut.username = :username " +
           "AND ut.loginType = :loginType " +
           "AND ((:enterpriseId IS NULL AND ut.enterpriseId IS NULL) OR " +
           "     (:enterpriseId IS NOT NULL AND ut.enterpriseId = :enterpriseId)) " +
           "AND ut.isValid = true")
    void invalidateTokensByUsernameAndLoginTypeAndEnterpriseId(
        @Param("username") String username, 
        @Param("loginType") String loginType,
        @Param("enterpriseId") String enterpriseId);
    
    /**
     * 根据token查找token记录（不限制isValid状态）
     */
    Optional<UserToken> findByToken(String token);
    
    /**
     * 根据token查找有效的token记录
     */
    Optional<UserToken> findByTokenAndIsValidTrue(String token);
    
    /**
     * 使token失效
     */
    @Modifying
    @Query("UPDATE UserToken ut SET ut.isValid = false WHERE ut.token = :token")
    void invalidateToken(@Param("token") String token);
    
    /**
     * 更新最后使用时间
     */
    @Modifying
    @Query("UPDATE UserToken ut SET ut.lastUsedTime = :lastUsedTime WHERE ut.token = :token")
    void updateLastUsedTime(@Param("token") String token, @Param("lastUsedTime") LocalDateTime lastUsedTime);
    
    /**
     * 根据用户名和登录类型使旧token失效
     */
    @Modifying
    @Query("UPDATE UserToken ut SET ut.isValid = false WHERE ut.username = :username AND ut.loginType = :loginType AND ut.isValid = true")
    void invalidateTokensByUsernameAndLoginType(@Param("username") String username, @Param("loginType") String loginType);

    /**
     * 根据手机号和登录类型使旧token失效
     * 注意：使用 phone 字段名以兼容现有数据库
     */
    @Modifying
    @Query("UPDATE UserToken ut SET ut.isValid = false WHERE ut.phoneNumber = :phoneNumber AND ut.loginType = :loginType AND ut.isValid = true")
    void invalidateTokensByPhoneNumberAndLoginType(@Param("phoneNumber") String phoneNumber, @Param("loginType") String loginType);

    /**
     * 根据用户名获取所有token（包括失效的），用于清理缓存
     */
    @Query("SELECT ut FROM UserToken ut WHERE ut.username = :username")
    List<UserToken> findAllByUsername(@Param("username") String username);

    /**
     * 根据手机号获取所有token（包括失效的），用于清理缓存
     * 注意：使用 phone 字段名以兼容现有数据库
     */
    @Query("SELECT ut FROM UserToken ut WHERE ut.phoneNumber = :phoneNumber")
    List<UserToken> findAllByPhoneNumber(@Param("phoneNumber") String phoneNumber);

    @Modifying
    @Query("UPDATE UserToken ut SET ut.isValid = false WHERE ut.accountId = :accountId AND ut.source = :source AND ut.isValid = true")
    void invalidateTokensByAccountIdAndSource(@Param("accountId") Long accountId, @Param("source") String source);
}
