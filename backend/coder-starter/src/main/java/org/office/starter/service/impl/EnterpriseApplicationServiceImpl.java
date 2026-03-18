package org.office.starter.service.impl;

import org.office.starter.common.EnterpriseApplicationPageResponse;
import org.office.starter.entity.EnterpriseApplication;
import org.office.starter.entity.RegistrationConfig;
import org.office.starter.entity.RegistrationRecord;
import org.office.starter.repository.EnterpriseApplicationRepository;
import org.office.starter.repository.RegistrationConfigRepository;
import org.office.starter.repository.RegistrationRecordRepository;
import org.office.starter.service.AccreditationCertificateService;
import org.office.starter.service.EnterpriseApplicationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * 企业入驻申请业务实现。
 */
@Service
public class EnterpriseApplicationServiceImpl implements EnterpriseApplicationService {

    private static final Logger logger = LoggerFactory.getLogger(EnterpriseApplicationServiceImpl.class);

    private final EnterpriseApplicationRepository repository;
    private final RegistrationConfigRepository registrationConfigRepository;
    private final RegistrationRecordRepository registrationRecordRepository;
    private final AccreditationCertificateService accreditationCertificateService;

    public EnterpriseApplicationServiceImpl(
            EnterpriseApplicationRepository repository,
            RegistrationConfigRepository registrationConfigRepository,
            RegistrationRecordRepository registrationRecordRepository,
            AccreditationCertificateService accreditationCertificateService) {
        this.repository = repository;
        this.registrationConfigRepository = registrationConfigRepository;
        this.registrationRecordRepository = registrationRecordRepository;
        this.accreditationCertificateService = accreditationCertificateService;
    }

    @Override
    public EnterpriseApplication createApplication(EnterpriseApplication application) {
        Objects.requireNonNull(application, "申请对象不能为空");
        // 设置universityName默认值（使用企业名称）
        if (application.getUniversityName() == null || application.getUniversityName().trim().isEmpty()) {
            application.setUniversityName(application.getCompanyName());
        }
        return repository.save(application);
    }

    @Override
    public EnterpriseApplication getApplicationById(Long id) {
        Objects.requireNonNull(id, "ID不能为空");
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "申请不存在: " + id));
    }

    @Override
    public List<EnterpriseApplication> getAllApplications() {
        return repository.findAll();
    }

    @Override
    public EnterpriseApplicationPageResponse getAllApplications(Integer page, Integer pageSize, Integer status, String companyName, Long enterpriseId, Long currentUserId, Boolean skipPermissionFilter) {
        // 默认值处理
        if (page == null || page < 1) {
            page = 1;
        }
        if (pageSize == null || pageSize < 1) {
            pageSize = 10;
        }
        if (skipPermissionFilter == null) {
            skipPermissionFilter = false;
        }
        
        // 构建动态查询条件（用于分页查询）
        Specification<EnterpriseApplication> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            
            // 状态筛选
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            
            // 企业名称模糊搜索
            if (StringUtils.hasText(companyName)) {
                predicates.add(cb.like(cb.lower(root.get("companyName")), 
                    "%" + companyName.toLowerCase() + "%"));
            }
            
            // 企业ID精确匹配
            if (enterpriseId != null) {
                predicates.add(cb.equal(root.get("enterpriseId"), enterpriseId));
            }
            
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        
        // 创建分页请求，page从0开始
        Pageable pageable = PageRequest.of(page - 1, pageSize);
        Page<EnterpriseApplication> pageResult = repository.findAll(spec, pageable);
        
        // 获取当前页的企业列表
        List<EnterpriseApplication> applications = pageResult.getContent();
        
        // 如果指定了 enterpriseId 参数，说明是企业端查询自己的申请，跳过权限过滤
        // 如果 skipPermissionFilter 为 true，说明是管理员查询，跳过权限过滤
        // 只有当 enterpriseId 为 null 且 skipPermissionFilter 为 false 时，才进行权限过滤（用户端查看企业大学列表的场景）
        if (enterpriseId == null && !skipPermissionFilter && !applications.isEmpty()) {
            // 如果用户已登录，进行权限过滤
            if (currentUserId != null && currentUserId > 0) {
                applications = filterApplicationsByRegistrationStatus(applications, currentUserId);
            } else {
                // 未登录用户：只返回不需要报名的企业
                applications = filterApplicationsForUnauthenticatedUser(applications);
            }
        }
        
        // 统计各状态的数量（不考虑筛选条件，统计全部数据）
        Long pendingCount = repository.count((root, query, cb) -> cb.equal(root.get("status"), 0));
        Long approvedCount = repository.count((root, query, cb) -> cb.equal(root.get("status"), 1));
        Long rejectedCount = repository.count((root, query, cb) -> cb.equal(root.get("status"), 2));
        
        // 如果跳过了权限过滤，使用原始分页结果的总数；否则使用过滤后的数量
        long total = skipPermissionFilter ? pageResult.getTotalElements() : applications.size();
        return new EnterpriseApplicationPageResponse(
            total,
            page,
            pageSize,
            applications,
            pendingCount,
            approvedCount,
            rejectedCount
        );
    }
    
    /**
     * 根据用户报名状态过滤企业列表（已登录用户）
     * 
     * @param applications 企业申请列表
     * @param currentUserId 当前用户ID
     * @return 过滤后的企业列表
     */
    private List<EnterpriseApplication> filterApplicationsByRegistrationStatus(
            List<EnterpriseApplication> applications, Long currentUserId) {
        
        // 1. 收集所有企业的 enterpriseId
        List<Long> enterpriseIds = applications.stream()
            .map(EnterpriseApplication::getEnterpriseId)
            .filter(Objects::nonNull)
            .distinct()
            .collect(Collectors.toList());
        
        if (enterpriseIds.isEmpty()) {
            return applications;
        }
        
        // 2. 批量查询所有企业的系统报名配置
        Map<Long, RegistrationConfig> configMap = registrationConfigRepository
            .findByEnterpriseIdInAndConfigType(enterpriseIds, "system")
            .stream()
            .collect(Collectors.toMap(
                RegistrationConfig::getEnterpriseId,
                config -> config,
                (existing, replacement) -> existing // 如果有重复，保留第一个
            ));
        
        // 3. 批量查询用户的所有已通过的系统报名记录
        List<RegistrationRecord> userRecords = registrationRecordRepository
            .findByUserIdAndConfigTypeAndStatus(currentUserId, "system", 1);
        
        // 4. 收集用户已通过报名的企业ID集合
        Set<Long> approvedEnterpriseIds = userRecords.stream()
            .map(RegistrationRecord::getEnterpriseId)
            .filter(Objects::nonNull)
            .collect(Collectors.toSet());
        
        // 5. 过滤企业列表
        return applications.stream()
            .filter(app -> {
                Long appEnterpriseId = app.getEnterpriseId();
                if (appEnterpriseId == null) {
                    return false; // 没有 enterpriseId 的企业不显示
                }
                
                // 检查是否有系统报名配置
                RegistrationConfig config = configMap.get(appEnterpriseId);
                
                if (config != null) {
                    // 有配置：检查是否需要报名
                    if (config.getEnabled() == 1) {
                        // 需要报名：检查用户是否有已通过的记录
                        return approvedEnterpriseIds.contains(appEnterpriseId);
                    } else {
                        // 不需要报名（enabled=0）：允许访问
                        return true;
                    }
                } else {
                    // 没有配置：不需要报名，允许访问
                    return true;
                }
            })
            .collect(Collectors.toList());
    }
    
    /**
     * 过滤企业列表（未登录用户）
     * 只返回不需要报名的企业
     * 
     * @param applications 企业申请列表
     * @return 过滤后的企业列表
     */
    private List<EnterpriseApplication> filterApplicationsForUnauthenticatedUser(
            List<EnterpriseApplication> applications) {
        
        // 收集所有企业的 enterpriseId
        List<Long> enterpriseIds = applications.stream()
            .map(EnterpriseApplication::getEnterpriseId)
            .filter(Objects::nonNull)
            .distinct()
            .collect(Collectors.toList());
        
        if (enterpriseIds.isEmpty()) {
            return applications;
        }
        
        // 批量查询所有企业的系统报名配置
        Map<Long, RegistrationConfig> configMap = registrationConfigRepository
            .findByEnterpriseIdInAndConfigType(enterpriseIds, "system")
            .stream()
            .collect(Collectors.toMap(
                RegistrationConfig::getEnterpriseId,
                config -> config,
                (existing, replacement) -> existing
            ));
        
        // 只返回不需要报名的企业（没有配置或 enabled=0）
        return applications.stream()
            .filter(app -> {
                Long appEnterpriseId = app.getEnterpriseId();
                if (appEnterpriseId == null) {
                    return false;
                }
                
                RegistrationConfig config = configMap.get(appEnterpriseId);
                
                // 没有配置或 enabled=0：不需要报名，允许访问
                return config == null || config.getEnabled() != 1;
            })
            .collect(Collectors.toList());
    }

    @Override
    public EnterpriseApplication updateApplication(Long id, EnterpriseApplication application) {
        Objects.requireNonNull(id, "ID不能为空");
        Objects.requireNonNull(application, "申请对象不能为空");
        
        EnterpriseApplication existing = getApplicationById(id);
        
        // 更新基本资料字段
        if (application.getCompanyName() != null) {
            existing.setCompanyName(application.getCompanyName());
        }
        if (application.getRegistrationNumber() != null) {
            existing.setRegistrationNumber(application.getRegistrationNumber());
        }
        if (application.getRegistrationCountry() != null) {
            existing.setRegistrationCountry(application.getRegistrationCountry());
        }
        if (application.getAddress() != null) {
            existing.setAddress(application.getAddress());
        }
        if (application.getContactPerson() != null) {
            existing.setContactPerson(application.getContactPerson());
        }
        if (application.getContactPhone() != null) {
            existing.setContactPhone(application.getContactPhone());
        }
        if (application.getContactEmail() != null) {
            existing.setContactEmail(application.getContactEmail());
        }
        if (application.getCompanyIntro() != null) {
            existing.setCompanyIntro(application.getCompanyIntro());
        }
        if (application.getUniversityGoals() != null) {
            existing.setUniversityGoals(application.getUniversityGoals());
        }
        // 设置universityName（如果为空则使用企业名称）
        if (application.getUniversityName() != null && !application.getUniversityName().trim().isEmpty()) {
            existing.setUniversityName(application.getUniversityName());
        } else if (application.getCompanyName() != null) {
            existing.setUniversityName(application.getCompanyName());
        }
        
        // 更新企业资质信用字段
        if (application.getCertifications() != null) {
            existing.setCertifications(application.getCertifications());
        }
        if (application.getIntellectualPropertyUrl() != null) {
            existing.setIntellectualPropertyUrl(application.getIntellectualPropertyUrl());
        }
        if (application.getLegalRepIdCardUrl() != null) {
            existing.setLegalRepIdCardUrl(application.getLegalRepIdCardUrl());
        }
        if (application.getCreditReportUrl() != null) {
            existing.setCreditReportUrl(application.getCreditReportUrl());
        }
        
        // 更新拟认证的课程情况字段
        if (application.getCourseField() != null) {
            existing.setCourseField(application.getCourseField());
        }
        if (application.getCourseIntro() != null) {
            existing.setCourseIntro(application.getCourseIntro());
        }
        if (application.getHasAudienceRequirement() != null) {
            existing.setHasAudienceRequirement(application.getHasAudienceRequirement());
        }
        if (application.getAudienceRequirement() != null) {
            existing.setAudienceRequirement(application.getAudienceRequirement());
        }
        
        // 更新第三方认证字段
        if (application.getThirdPartyCertStatus() != null) {
            existing.setThirdPartyCertStatus(application.getThirdPartyCertStatus());
        }
        if (application.getThirdPartyCertName() != null) {
            existing.setThirdPartyCertName(application.getThirdPartyCertName());
        }
        
        // 更新动机字段
        if (application.getJoinReason() != null) {
            existing.setJoinReason(application.getJoinReason());
        }
        
        // 更新协议签署字段
        if (application.getCooperationAgreementUrl() != null) {
            existing.setCooperationAgreementUrl(application.getCooperationAgreementUrl());
        }
        if (application.getConfidentialityAgreementUrl() != null) {
            existing.setConfidentialityAgreementUrl(application.getConfidentialityAgreementUrl());
        }
        if (application.getCommitmentLetterUrl() != null) {
            existing.setCommitmentLetterUrl(application.getCommitmentLetterUrl());
        }
        
        // 更新承诺声明字段
        if (application.getConfirmStatement() != null) {
            existing.setConfirmStatement(application.getConfirmStatement());
        }
        
        // 更新用户ID（UUID字符串）
        if (application.getUserId() != null) {
            existing.setUserId(application.getUserId());
        }
        // 更新企业ID
        if (application.getEnterpriseId() != null) {
            existing.setEnterpriseId(application.getEnterpriseId());
        }
        
        // 更新时重置状态为0（待审核），表示重新提交需要重新审核
        existing.setStatus(0);
        // 清空审核意见，因为重新提交后需要重新审核
        existing.setReviewComments(null);

        return repository.save(existing);
    }

    @Override
    public void deleteApplication(Long id) {
        Objects.requireNonNull(id, "ID不能为空");
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "申请不存在: " + id);
        }
        repository.deleteById(id);
    }

    @Override
    public EnterpriseApplication reviewApplication(Long id, Integer status, String reason) {
        EnterpriseApplication existing = getApplicationById(id);
        existing.setStatus(status);
        existing.setReviewComments(reason);
        EnterpriseApplication saved = repository.save(existing);

        // 审核通过 → 自动生成认证证书（PDF生成+上传OSS）
        if (status == 1) {
            try {
                accreditationCertificateService.generateCertificate(saved);
            } catch (Exception e) {
                // 证书生成失败不影响审核结果，可后续通过 regeneratePdf 重试
                logger.error("审核通过但认证证书生成失败: appId={}", id, e);
            }
        }

        return saved;
    }

    @Override
    public Integer getStatusByRegistrationNumber(String registrationNumber) {
        Objects.requireNonNull(registrationNumber, "统一社会信用代码不能为空");
        return repository.findByRegistrationNumber(registrationNumber)
                .map(EnterpriseApplication::getStatus)
                .orElse(-1);
    }

    @Override
    public String getCompanyNameByEnterpriseId(Long enterpriseId) {
        Objects.requireNonNull(enterpriseId, "企业ID不能为空");
        return repository.findFirstByEnterpriseIdOrderByStatusDescCreatedAtDesc(enterpriseId)
                .map(EnterpriseApplication::getCompanyName)
                .orElse(null);
    }

    @Override
    public List<Map<String, Object>> getApprovedCompanies() {
        // 查询所有状态为1（通过）的企业申请
        Specification<EnterpriseApplication> spec = (root, query, cb) -> 
            cb.equal(root.get("status"), 1);
        
        List<EnterpriseApplication> applications = repository.findAll(spec);
        
        // 转换为只包含 id 和 companyName 的 Map 列表
        return applications.stream()
            .map(app -> {
                Map<String, Object> company = new java.util.HashMap<>();
                company.put("id", app.getId());
                company.put("companyName", app.getCompanyName());
                return company;
            })
            .collect(Collectors.toList());
    }
}

