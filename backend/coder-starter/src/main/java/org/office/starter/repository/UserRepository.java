package org.office.starter.repository;

import org.office.starter.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

/**
 * User 仓库，用于执行数据库操作。
 */
public interface UserRepository extends JpaRepository<User, Long>, JpaSpecificationExecutor<User> {
    
    /**
     * 根据手机号查询用户
     *
     * @param phone 手机号
     * @return 用户信息
     */
    Optional<User> findByPhone(String phone);
    
    /**
     * 根据邮箱查询用户
     *
     * @param email 邮箱
     * @return 用户信息
     */
    Optional<User> findByEmail(String email);
    
    /**
     * 根据用户名查询用户
     *
     * @param username 用户名
     * @return 用户信息
     */
    Optional<User> findByUsername(String username);

    /**
     * 根据企业ID查询用户列表
     *
     * @param enterpriseId 企业ID（AiPlus系统的企业ID）
     * @return 用户列表
     */
    java.util.List<User> findByEnterpriseId(String enterpriseId);

    /**
     * 根据手机号和企业ID查询用户
     *
     * @param phone 手机号
     * @param enterpriseId 企业ID（AiPlus系统的企业ID）
     * @return 用户信息
     */
    Optional<User> findByPhoneAndEnterpriseId(String phone, String enterpriseId);

    /**
     * 根据邮箱和企业ID查询用户
     *
     * @param email 邮箱
     * @param enterpriseId 企业ID（AiPlus系统的企业ID）
     * @return 用户信息
     */
    Optional<User> findByEmailAndEnterpriseId(String email, String enterpriseId);

    /**
     * 根据手机号、企业ID和用户类型查询用户
     *
     * @param phone 手机号
     * @param enterpriseId 企业ID（AiPlus系统的企业ID）
     * @param userType 用户类型
     * @return 用户信息
     */
    Optional<User> findByPhoneAndEnterpriseIdAndUserType(String phone, String enterpriseId, String userType);

    /**
     * 根据邮箱、企业ID和用户类型查询用户
     *
     * @param email 邮箱
     * @param enterpriseId 企业ID（AiPlus系统的企业ID）
     * @param userType 用户类型
     * @return 用户信息
     */
    Optional<User> findByEmailAndEnterpriseIdAndUserType(String email, String enterpriseId, String userType);

    /**
     * 根据手机号和用户类型查询用户（用于没有企业ID的情况）
     *
     * @param phone 手机号
     * @param userType 用户类型
     * @return 用户信息
     */
    Optional<User> findByPhoneAndUserType(String phone, String userType);

    /**
     * 根据邮箱和用户类型查询用户（用于没有企业ID的情况）
     *
     * @param email 邮箱
     * @param userType 用户类型
     * @return 用户信息
     */
    Optional<User> findByEmailAndUserType(String email, String userType);

    /**
     * 根据用户名、手机号、邮箱、企业ID和用户类型精确查找用户
     * 用于判断是否为完全重复的信息
     */
    @org.springframework.data.jpa.repository.Query("SELECT u FROM User u WHERE " +
           "(u.username = :username OR (u.username IS NULL AND :username IS NULL)) AND " +
           "(u.phone = :phone OR (u.phone IS NULL AND :phone IS NULL)) AND " +
           "(u.email = :email OR (u.email IS NULL AND :email IS NULL)) AND " +
           "(u.enterpriseId = :enterpriseId OR (u.enterpriseId IS NULL AND :enterpriseId IS NULL)) AND " +
           "u.userType = :userType")
    Optional<User> findExactDuplicate(
            @org.springframework.data.repository.query.Param("username") String username, 
            @org.springframework.data.repository.query.Param("phone") String phone, 
            @org.springframework.data.repository.query.Param("email") String email, 
            @org.springframework.data.repository.query.Param("enterpriseId") String enterpriseId, 
            @org.springframework.data.repository.query.Param("userType") String userType);

    /**
     * 根据手机号、邮箱和企业ID查找用户（处理 null）
     */
    @org.springframework.data.jpa.repository.Query("SELECT u FROM User u WHERE " +
           "(u.phone = :phone OR (u.phone IS NULL AND :phone IS NULL)) AND " +
           "(u.email = :email OR (u.email IS NULL AND :email IS NULL)) AND " +
           "(u.enterpriseId = :enterpriseId OR (u.enterpriseId IS NULL AND :enterpriseId IS NULL))")
    java.util.List<User> findByPhoneAndEmailAndEnterpriseId(
            @org.springframework.data.repository.query.Param("phone") String phone, 
            @org.springframework.data.repository.query.Param("email") String email, 
            @org.springframework.data.repository.query.Param("enterpriseId") String enterpriseId);

    /**
     * 根据用户名和用户类型查询用户（用于phone和email都为null的情况，如管理员登录）
     */
    Optional<User> findByUsernameAndUserType(String username, String userType);

    /**
     * 根据企业ID列表和用户类型查询用户列表
     * @param enterpriseIds 企业ID列表（字符串格式）
     * @param userType 用户类型
     * @return 用户列表
     */
    @Query("SELECT u FROM User u WHERE u.enterpriseId IN :enterpriseIds AND u.userType = :userType")
    List<User> findByEnterpriseIdInAndUserType(@Param("enterpriseIds") List<String> enterpriseIds, @Param("userType") String userType);

    /**
     * 根据ID列表查询用户
     * @param ids 用户ID列表
     * @return 用户列表
     */
    List<User> findByIdIn(List<Long> ids);
}

