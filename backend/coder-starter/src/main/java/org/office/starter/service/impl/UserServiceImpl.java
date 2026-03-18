package org.office.starter.service.impl;

import org.office.starter.common.PageResponse;
import org.office.starter.entity.User;
import org.office.starter.repository.UserRepository;
import org.office.starter.service.UserService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Objects;

/**
 * User 业务实现。
 */
@Service
public class UserServiceImpl implements UserService {

    private static final org.slf4j.Logger logger = org.slf4j.LoggerFactory.getLogger(UserServiceImpl.class);

    private final UserRepository userRepository;

    public UserServiceImpl(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public User createUser(User user) {
        Objects.requireNonNull(user, "用户对象不能为空");
        // user_id 是自增的，不需要手动设置
        return userRepository.save(user);
    }

    @Override
    @Transactional
    public User createOrUpdateUser(String username, String phone, String email, String userType) {
        return createOrUpdateUser(username, phone, email, userType, null);
    }

    @Override
    @Transactional
    public User createOrUpdateUser(String username, String phone, String email, String userType, String enterpriseId) {
        Objects.requireNonNull(userType, "用户类型不能为空");
        
        // 预处理参数
        String finalUsername = (username != null && !username.trim().isEmpty()) ? username.trim() : null;
        String finalPhone = (phone != null && !phone.trim().isEmpty()) ? phone.trim() : null;
        String finalEmail = (email != null && !email.trim().isEmpty()) ? email.trim() : null;
        // 学者(scholar)或空字符串，enterpriseId 设为 null
        String finalEnterpriseId = (enterpriseId == null || enterpriseId.trim().isEmpty() || "scholar".equals(userType)) 
                ? null : enterpriseId.trim();
        
        // 1. 先尝试完全匹配检查（包含 userType），如果找到完全一致的记录，直接返回
        User user = userRepository.findExactDuplicate(finalUsername, finalPhone, finalEmail, finalEnterpriseId, userType)
                .orElse(null);

        if (user != null) {
            // 所有关键信息完全一致，认为是同一条重复登录信息，不新增
            return user; 
        }
        
        // 2. 如果完全匹配失败，按 (phone, email, enterpriseId) 查找已有记录（不考虑 userType）
        // 这样可以找到数据库中已存在的记录，即使 userType 不同
        List<User> existingUsers = userRepository.findByPhoneAndEmailAndEnterpriseId(finalPhone, finalEmail, finalEnterpriseId);
        
        if (!existingUsers.isEmpty()) {
            // 找到已有记录，以数据库中的 userType 为准，不覆盖
            // 如果有多条记录，选择第一条（通常是最早创建的）
            user = existingUsers.get(0);
            
            // 更新其他字段（如 username），但保持数据库中的 userType 不变
            if (finalUsername != null && !finalUsername.equals(user.getUsername())) {
                user.setUsername(finalUsername);
            }
            if (finalEnterpriseId != null && !finalEnterpriseId.equals(user.getEnterpriseId())) {
                user.setEnterpriseId(finalEnterpriseId);
            }
            // 注意：不更新 userType，保持数据库中的值
            // user.setUserType(...); // 不执行此操作
            
            User savedUser = userRepository.save(user);
            return savedUser;
        }
        
        // 3. 没找到任何记录，创建新记录，使用传入的 userType
        user = new User();
        user.setUserType(userType);
        user.setUsername(finalUsername);
        user.setPhone(finalPhone);
        user.setEmail(finalEmail);
        user.setEnterpriseId(finalEnterpriseId);
        
        User savedUser = userRepository.save(user);
        return savedUser;
    }

    @Override
    public User getUserByUserId(Long userId) {
        Objects.requireNonNull(userId, "用户ID不能为空");
        return userRepository.findById(userId).orElse(null);
    }

    @Override
    public User getUserById(Long id) {
        Objects.requireNonNull(id, "用户ID不能为空");
        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "用户不存在: " + id));
    }

    @Override
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Override
    public PageResponse<User> getAllUsers(Integer page, Integer pageSize) {
        // 默认值处理
        if (page == null || page < 1) {
            page = 1;
        }
        if (pageSize == null || pageSize < 1) {
            pageSize = 10;
        }
        
        // 创建分页请求，page从0开始
        Pageable pageable = PageRequest.of(page - 1, pageSize);
        Page<User> pageResult = userRepository.findAll(pageable);
        
        return new PageResponse<>(
            pageResult.getTotalElements(),
            page,
            pageSize,
            pageResult.getContent()
        );
    }

    @Override
    public User getUserByUsername(String username) {
        Objects.requireNonNull(username, "用户名不能为空");
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "用户不存在: " + username));
    }

    @Override
    public User updateUser(Long userId, User user) {
        Objects.requireNonNull(userId, "用户ID不能为空");
        Objects.requireNonNull(user, "用户对象不能为空");
        
        User existing = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "用户不存在: " + userId));
        
        if (user.getUsername() != null) {
            existing.setUsername(user.getUsername());
        }
        if (user.getPhone() != null) {
            existing.setPhone(user.getPhone());
        }
        if (user.getEmail() != null) {
            existing.setEmail(user.getEmail());
        }
        if (user.getUserType() != null) {
            existing.setUserType(user.getUserType());
        }
        
        return userRepository.save(existing);
    }

    @Override
    public void deleteUser(Long userId) {
        Objects.requireNonNull(userId, "用户ID不能为空");
        User existing = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "用户不存在: " + userId));
        userRepository.delete(existing);
    }

    @Override
    public User getUserByPhone(String phone) {
        Objects.requireNonNull(phone, "手机号不能为空");
        return userRepository.findByPhone(phone).orElse(null);
    }

    @Override
    public User getUserByEmail(String email) {
        Objects.requireNonNull(email, "邮箱不能为空");
        return userRepository.findByEmail(email).orElse(null);
    }

    @Override
    public List<User> getUsersByEnterpriseId(String enterpriseId) {
        Objects.requireNonNull(enterpriseId, "企业ID不能为空");
        return userRepository.findByEnterpriseId(enterpriseId);
    }

    @Override
    public User getUserByPhoneAndEnterpriseId(String phone, String enterpriseId) {
        Objects.requireNonNull(phone, "手机号不能为空");
        Objects.requireNonNull(enterpriseId, "企业ID不能为空");
        return userRepository.findByPhoneAndEnterpriseId(phone, enterpriseId).orElse(null);
    }

    @Override
    public User getUserByEmailAndEnterpriseId(String email, String enterpriseId) {
        Objects.requireNonNull(email, "邮箱不能为空");
        Objects.requireNonNull(enterpriseId, "企业ID不能为空");
        return userRepository.findByEmailAndEnterpriseId(email, enterpriseId).orElse(null);
    }

    @Override
    public User getUserByPhoneAndEnterpriseIdAndUserType(String phone, String enterpriseId, String userType) {
        Objects.requireNonNull(phone, "手机号不能为空");
        Objects.requireNonNull(enterpriseId, "企业ID不能为空");
        Objects.requireNonNull(userType, "用户类型不能为空");
        return userRepository.findByPhoneAndEnterpriseIdAndUserType(phone, enterpriseId, userType).orElse(null);
    }

    @Override
    public User getUserByEmailAndEnterpriseIdAndUserType(String email, String enterpriseId, String userType) {
        Objects.requireNonNull(email, "邮箱不能为空");
        Objects.requireNonNull(enterpriseId, "企业ID不能为空");
        Objects.requireNonNull(userType, "用户类型不能为空");
        return userRepository.findByEmailAndEnterpriseIdAndUserType(email, enterpriseId, userType).orElse(null);
    }

    /**
     * 根据用户ID更新用户类型
     * 
     * 用于根据教师申请状态更新 wcu_user 表的 user_type 字段
     * 
     * 关联说明：
     * - 参数 userId 是 wcu_user.id (bigint 主键)
     * - 该方法通过主键查找用户并更新 user_type 字段
     * - 通常由 TeacherInfoService.reviewTeacherInfo 调用，用于教师申请审核通过/驳回时更新用户类型
     * 
     * @param userId wcu_user 表的主键ID (bigint)
     * @param userType 新的用户类型：scholar-学者，enterprise-企业，teacher-教师，admin-管理员
     * @return 更新后的用户信息
     * @throws ResponseStatusException 如果用户不存在，抛出 NOT_FOUND 异常
     */
    @Override
    @Transactional
    public User updateUserTypeByUserId(Long userId, String userType) {
        Objects.requireNonNull(userId, "用户ID不能为空");
        Objects.requireNonNull(userType, "用户类型不能为空");
        
        // 通过 wcu_user.id (主键) 查找用户
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, 
                        String.format("在 wcu_user 表中未找到ID为 %d 的用户", userId)));
        
        // 更新用户类型
        user.setUserType(userType);
        User savedUser = userRepository.save(user);
        
        return savedUser;
    }
}

