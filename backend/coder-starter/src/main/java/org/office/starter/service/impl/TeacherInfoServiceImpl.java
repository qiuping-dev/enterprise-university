package org.office.starter.service.impl;

import org.office.starter.common.PageResponse;
import org.office.starter.entity.TeacherInfo;
import org.office.starter.repository.TeacherInfoRepository;
import org.office.starter.service.TeacherInfoService;
import org.office.starter.service.UserService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;

/**
 * 教师申请信息业务实现
 */
@Service
public class TeacherInfoServiceImpl implements TeacherInfoService {

    private static final Logger logger = LoggerFactory.getLogger(TeacherInfoServiceImpl.class);
    
    private final TeacherInfoRepository repository;
    private final UserService userService;

    public TeacherInfoServiceImpl(TeacherInfoRepository repository, UserService userService) {
        this.repository = repository;
        this.userService = userService;
    }

    @Override
    public TeacherInfo createTeacherInfo(TeacherInfo teacherInfo) {
        Objects.requireNonNull(teacherInfo, "申请对象不能为空");
        
        // 校验手机号不能为空
        if (teacherInfo.getPhone() == null || teacherInfo.getPhone().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "手机号不能为空");
        }
        
        // 检查是否存在相同手机号且状态为待审核(0)或通过(1)的申请
        // 如果存在，则不允许重复申请
        // 如果状态为驳回(2)，则允许重新申请
        List<Integer> restrictedStatuses = Arrays.asList(0, 1); // 待审核和通过状态
        List<TeacherInfo> existingApplications = repository.findByPhoneAndStatusIn(
            teacherInfo.getPhone(), restrictedStatuses);
        
        if (!existingApplications.isEmpty()) {
            TeacherInfo existing = existingApplications.get(0);
            String statusMessage = existing.getStatus() == 0 ? "待审核" : "已通过";
            throw new ResponseStatusException(HttpStatus.CONFLICT, 
                String.format("该手机号(%s)已有申请记录，当前状态：%s，请勿重复申请", 
                    teacherInfo.getPhone(), statusMessage));
        }
        
        // 设置初始状态为待审核
        teacherInfo.setStatus(0);
        
        return repository.save(teacherInfo);
    }

    @Override
    public TeacherInfo getTeacherInfoById(Integer id) {
        Objects.requireNonNull(id, "ID不能为空");
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "申请不存在: " + id));
    }

    @Override
    public List<TeacherInfo> getAllTeacherInfos() {
        return repository.findAll();
    }

    @Override
    public PageResponse<TeacherInfo> getAllTeacherInfos(Integer page, Integer pageSize, Integer status, String phone, String email) {
        // 默认值处理
        if (page == null || page < 1) {
            page = 1;
        }
        if (pageSize == null || pageSize < 1) {
            pageSize = 10;
        }
        
        // 构建动态查询条件（用于分页查询）
        Specification<TeacherInfo> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            
            // 状态筛选
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            
            // 手机号模糊搜索
            if (StringUtils.hasText(phone)) {
                predicates.add(cb.like(root.get("phone"), "%" + phone + "%"));
            }
            
            // 邮箱模糊搜索
            if (StringUtils.hasText(email)) {
                predicates.add(cb.like(cb.lower(root.get("email")), 
                    "%" + email.toLowerCase() + "%"));
            }
            
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        
        // 创建分页请求，page从0开始
        Pageable pageable = PageRequest.of(page - 1, pageSize);
        Page<TeacherInfo> pageResult = repository.findAll(spec, pageable);
        
        return new PageResponse<>(
            pageResult.getTotalElements(),
            page,
            pageSize,
            pageResult.getContent()
        );
    }

    @Override
    public TeacherInfo updateTeacherInfo(Integer id, TeacherInfo teacherInfo) {
        Objects.requireNonNull(id, "ID不能为空");
        Objects.requireNonNull(teacherInfo, "申请对象不能为空");
        
        TeacherInfo existing = getTeacherInfoById(id);
        
        // 更新字段
        existing.setFullName(teacherInfo.getFullName());
        existing.setGender(teacherInfo.getGender());
        existing.setAge(teacherInfo.getAge());
        existing.setPhone(teacherInfo.getPhone());
        existing.setEmail(teacherInfo.getEmail());
        existing.setTeachingYears(teacherInfo.getTeachingYears());
        existing.setSubject(teacherInfo.getSubject());
        existing.setEducation(teacherInfo.getEducation());
        existing.setSchool(teacherInfo.getSchool());
        existing.setIntroduction(teacherInfo.getIntroduction());
        existing.setTeacherCertUrl(teacherInfo.getTeacherCertUrl());
        existing.setEduCertUrl(teacherInfo.getEduCertUrl());
        if (teacherInfo.getProfCertUrl() != null) {
            existing.setProfCertUrl(teacherInfo.getProfCertUrl());
        }
        if (teacherInfo.getAchievementCertUrl() != null) {
            existing.setAchievementCertUrl(teacherInfo.getAchievementCertUrl());
        }
        
        // 更新时重置状态为0（待审核），表示重新提交需要重新审核
        existing.setStatus(0);
        // 清空审核意见，因为重新提交后需要重新审核
        existing.setReviewComments(null);
        // 重置豁免状态为0（未审核），因为重新提交后需要重新审核
        existing.setExemption(0);

        return repository.save(existing);
    }

    @Override
    public void deleteTeacherInfo(Integer id) {
        Objects.requireNonNull(id, "ID不能为空");
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "申请不存在: " + id);
        }
        repository.deleteById(id);
    }

    /**
     * 审核教师申请
     * 
     * 表关联说明：
     * - wcu_teacher_info.user_id (varchar(100)) 存储 wcu_user.id (bigint) 的字符串形式
     * - 两个表没有外键关联，需要通过 wcu_teacher_info.user_id 查找 wcu_user.id 来更新用户类型
     * - 当审核通过(status=1)时，将 wcu_user.user_type 更新为 "teacher"
     * - 当审核驳回(status=2)时，将 wcu_user.user_type 恢复为 "scholar"
     * 
     * @param id 教师申请ID
     * @param status 审核状态：0-待审核，1-通过，2-驳回
     * @param reviewComments 审核意见
     * @param exemption 豁免状态：0-未审核，1-豁免，2-不豁免
     * @return 更新后的教师申请信息
     */
    @Override
    @Transactional
    public TeacherInfo reviewTeacherInfo(Integer id, Integer status, String reviewComments, Integer exemption) {
        TeacherInfo existing = getTeacherInfoById(id);
        existing.setStatus(status);
        existing.setReviewComments(reviewComments);
        // 如果提供了豁免状态，则更新；否则保持原值
        if (exemption != null) {
            existing.setExemption(exemption);
        }
        
        // 根据审核状态更新 wcu_user 表的 user_type 字段
        // 关联关系：wcu_teacher_info.user_id (varchar) -> wcu_user.id (bigint)
        // 注意：两个表没有外键约束，需要通过 user_id 字段手动关联
        if (existing.getUserId() != null && !existing.getUserId().trim().isEmpty()) {
            try {
                // 将 wcu_teacher_info.user_id (varchar) 转换为 wcu_user.id (bigint)
                Long userId = Long.parseLong(existing.getUserId().trim());
                String newUserType = null;
                
                if (status != null && status == 1) {
                    // 审核通过：将 wcu_user.user_type 设置为 "teacher"
                    newUserType = "teacher";
                    logger.info("教师申请通过，更新用户类型: teacherInfoId={}, userId={}, newUserType={}", 
                            id, userId, newUserType);
                    userService.updateUserTypeByUserId(userId, newUserType);
                } else if (status != null && status == 2) {
                    // 审核驳回：将 wcu_user.user_type 恢复为 "scholar"
                    newUserType = "scholar";
                    logger.info("教师申请驳回，恢复用户类型: teacherInfoId={}, userId={}, newUserType={}", 
                            id, userId, newUserType);
                    userService.updateUserTypeByUserId(userId, newUserType);
                }
                // status=0（待审核）或其他状态：不更新 user_type，保持原值
            } catch (NumberFormatException e) {
                logger.error("更新用户类型失败: userId格式错误 - teacherInfoId={}, userId={}", 
                        id, existing.getUserId(), e);
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                        String.format("教师申请中的用户ID格式错误，无法更新用户类型。教师申请ID: %d, 用户ID: %s", 
                                id, existing.getUserId()));
            } catch (ResponseStatusException e) {
                logger.error("更新用户类型失败: 用户不存在或业务异常 - teacherInfoId={}, userId={}, error={}", 
                        id, existing.getUserId(), e.getMessage());
                if (e.getStatusCode() == HttpStatus.NOT_FOUND) {
                    throw new ResponseStatusException(HttpStatus.NOT_FOUND, 
                            String.format("无法更新用户类型：在 wcu_user 表中未找到ID为 %s 的用户。请检查教师申请中的用户ID是否正确。", 
                                    existing.getUserId()));
                }
                throw e;
            } catch (Exception e) {
                logger.error("更新用户类型失败: 未知异常 - teacherInfoId={}, userId={}", 
                        id, existing.getUserId(), e);
                throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, 
                        String.format("更新用户类型时发生系统错误: %s", e.getMessage()), e);
            }
        } else {
            logger.warn("教师申请审核时 user_id 为空，无法更新用户类型: teacherInfoId={}", id);
        }
        
        return repository.save(existing);
    }
    

    @Override
    public TeacherInfo getTeacherInfoByUserId(String userId) {
        Objects.requireNonNull(userId, "用户ID不能为空");
        return repository.findFirstByUserIdOrderByCreatedAtDesc(userId)
                .orElse(null);
    }
}

