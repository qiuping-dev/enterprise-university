package org.office.starter.service;

import org.office.starter.common.PageResponse;
import org.office.starter.entity.User;

import java.util.List;

/**
 * User 业务接口。
 */
public interface UserService {

    /**
     * 新增用户。
     */
    User createUser(User user);

    /**
     * 创建或更新用户（根据手机号或邮箱）
     *
     * @param username 用户名
     * @param phone 手机号
     * @param email 邮箱
     * @param userType 用户类型：scholar-学者，enterprise-企业，teacher-教师，admin-管理员
     * @return 创建或更新后的用户信息
     */
    User createOrUpdateUser(String username, String phone, String email, String userType);

    /**
     * 创建或更新用户（根据手机号或邮箱和企业ID）
     * 支持一个用户注册多个企业，通过 (phone, enterprise_id) 或 (email, enterprise_id) 唯一索引区分
     *
     * @param username 用户名
     * @param phone 手机号
     * @param email 邮箱
     * @param userType 用户类型：scholar-学者，enterprise-企业，teacher-教师，admin-管理员
     * @param enterpriseId 企业ID（AiPlus系统的企业ID，唯一），企业用户登录时必填，个人用户可为null
     * @return 创建或更新后的用户信息
     */
    User createOrUpdateUser(String username, String phone, String email, String userType, String enterpriseId);

    /**
     * 根据userId查询用户
     *
     * @param userId 用户ID（自增主键）
     * @return 用户信息，如果不存在返回null
     */
    User getUserByUserId(Long userId);

    /**
     * 根据ID查询用户。
     */
    User getUserById(Long id);

    /**
     * 根据手机号查询用户
     *
     * @param phone 手机号
     * @return 用户信息，如果不存在返回null
     */
    User getUserByPhone(String phone);

    /**
     * 根据邮箱查询用户
     *
     * @param email 邮箱
     * @return 用户信息，如果不存在返回null
     */
    User getUserByEmail(String email);

    /**
     * 查询所有用户。
     */
    List<User> getAllUsers();

    /**
     * 分页查询所有用户。
     *
     * @param page 页码，从1开始
     * @param pageSize 每页大小
     * @return 分页结果
     */
    PageResponse<User> getAllUsers(Integer page, Integer pageSize);

    /**
     * 根据用户名查询用户。
     */
    User getUserByUsername(String username);

    /**
     * 根据userId更新用户信息。
     */
    User updateUser(Long userId, User user);

    /**
     * 根据userId删除用户。
     */
    void deleteUser(Long userId);

    /**
     * 根据企业ID查询用户列表
     * 一个企业可能对应多个用户（不同手机号/邮箱注册的）
     *
     * @param enterpriseId 企业ID（AiPlus系统的企业ID）
     * @return 用户列表
     */
    List<User> getUsersByEnterpriseId(String enterpriseId);

    /**
     * 根据手机号和企业ID查询用户
     *
     * @param phone 手机号
     * @param enterpriseId 企业ID（AiPlus系统的企业ID）
     * @return 用户信息
     */
    User getUserByPhoneAndEnterpriseId(String phone, String enterpriseId);

    /**
     * 根据邮箱和企业ID查询用户
     *
     * @param email 邮箱
     * @param enterpriseId 企业ID（AiPlus系统的企业ID）
     * @return 用户信息
     */
    User getUserByEmailAndEnterpriseId(String email, String enterpriseId);

    /**
     * 根据手机号、企业ID和用户类型查询用户
     *
     * @param phone 手机号
     * @param enterpriseId 企业ID（AiPlus系统的企业ID）
     * @param userType 用户类型
     * @return 用户信息
     */
    User getUserByPhoneAndEnterpriseIdAndUserType(String phone, String enterpriseId, String userType);

    /**
     * 根据邮箱、企业ID和用户类型查询用户
     *
     * @param email 邮箱
     * @param enterpriseId 企业ID（AiPlus系统的企业ID）
     * @param userType 用户类型
     * @return 用户信息
     */
    User getUserByEmailAndEnterpriseIdAndUserType(String email, String enterpriseId, String userType);

    /**
     * 根据userId更新用户类型
     * 用于根据教师申请状态更新user表的user_type字段
     *
     * @param userId 用户ID（自增主键）
     * @param userType 新的用户类型：scholar-学者，enterprise-企业，teacher-教师，admin-管理员
     * @return 更新后的用户信息
     */
    User updateUserTypeByUserId(Long userId, String userType);
}

