package org.office.starter.controller.admin;

import jakarta.persistence.criteria.Predicate;
import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.entity.ServiceFeeConfig;
import org.office.starter.repository.ServiceFeeConfigRepository;
import org.office.starter.util.TokenUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * 管理后台 - 服务业务收费配置管理控制器
 */
@RestController
@RequestMapping("/v1/admin/service-fee-config")
public class AdminServiceFeeConfigController {
    
    private static final Logger logger = LoggerFactory.getLogger(AdminServiceFeeConfigController.class);
    
    private final ServiceFeeConfigRepository serviceFeeConfigRepository;
    private final TokenUtil tokenUtil;
    
    public AdminServiceFeeConfigController(ServiceFeeConfigRepository serviceFeeConfigRepository, TokenUtil tokenUtil) {
        this.serviceFeeConfigRepository = serviceFeeConfigRepository;
        this.tokenUtil = tokenUtil;
    }
    
    /**
     * 服务业务收费配置列表查询（支持分页）
     * GET /v1/admin/service-fee-config/list
     * 
     * @param projectCode 项目代码模糊搜索（可选）
     * @param title 标题模糊搜索（可选）
     * @param status 状态，0=关闭，1=开放（可选）
     * @param page 页码，从1开始（可选，默认1）
     * @param pageSize 每页数量（可选，默认10）
     * @param enablePagination 是否启用分页（可选，默认true）
     * @param httpRequest HTTP请求对象
     * @return 收费配置列表（分页模式返回PageResponse，非分页模式返回List）
     */
    @GetMapping("/list")
    public ApiResponse<?> getServiceFeeConfigList(
            @RequestParam(required = false) String projectCode,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @RequestParam(required = false, defaultValue = "true") Boolean enablePagination,
            HttpServletRequest httpRequest) {
        try {
            // 从token中获取enterpriseId
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            
            // 使用Specification动态构建查询条件
            Specification<ServiceFeeConfig> spec = (root, query, cb) -> {
                List<Predicate> predicates = new ArrayList<>();
                
                // enterpriseId条件：必须匹配
                predicates.add(cb.equal(root.get("enterpriseId"), enterpriseId));
                
                // projectCode模糊搜索条件
                if (StringUtils.hasText(projectCode)) {
                    predicates.add(cb.like(root.get("code"), "%" + projectCode.trim() + "%"));
                }
                
                // title模糊搜索条件
                if (StringUtils.hasText(title)) {
                    predicates.add(cb.like(root.get("title"), "%" + title.trim() + "%"));
                }
                
                // status精确匹配条件
                if (status != null) {
                    predicates.add(cb.equal(root.get("status"), status));
                }
                
                // 软删除过滤：只查询未删除的记录
                predicates.add(cb.isNull(root.get("deletedAt")));
                
                return cb.and(predicates.toArray(new Predicate[0]));
            };
            
            // 根据enablePagination参数决定是否分页
            if (enablePagination != null && !enablePagination) {
                // 不分页模式：返回所有匹配的记录（按sort升序）
                List<ServiceFeeConfig> configs = serviceFeeConfigRepository.findAll(spec);
                return ApiResponse.success(configs);
            } else {
                // 分页模式：返回分页结果
                // 参数校验和默认值处理
                if (page == null || page < 1) {
                    page = 1;
                }
                if (pageSize == null || pageSize < 1) {
                    pageSize = 10;
                }
                
                // 创建分页请求，page从0开始，按sort升序
                Pageable pageable = PageRequest.of(page - 1, pageSize);
                Page<ServiceFeeConfig> pageResult = serviceFeeConfigRepository.findAll(spec, pageable);
                
                PageResponse<ServiceFeeConfig> pageResponse = new PageResponse<>(
                    pageResult.getTotalElements(),
                    page,
                    pageSize,
                    pageResult.getContent()
                );
                
                return ApiResponse.success(pageResponse);
            }
        } catch (Exception e) {
            logger.error("查询服务业务收费配置列表失败", e);
            return ApiResponse.error(500, "查询服务业务收费配置列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取服务业务收费配置详情
     * GET /api/v1/admin/service-fee-config/{id}
     * 
     * @param id 服务业务收费配置ID
     * @param httpRequest HTTP请求对象
     * @return 服务业务收费配置详情
     */
    @GetMapping("/{id}")
    public ApiResponse<ServiceFeeConfig> getServiceFeeConfig(@PathVariable Long id, 
                                                             HttpServletRequest httpRequest) {
        try {
            // 从token中获取enterpriseId
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            
            Optional<ServiceFeeConfig> configOpt = serviceFeeConfigRepository.findById(id);
            if (configOpt.isEmpty()) {
                return ApiResponse.error(404, "服务业务收费配置不存在");
            }
            
            ServiceFeeConfig config = configOpt.get();
            
            // 权限验证：总平台（enterpriseId = 0）可以访问所有机构，普通机构只能访问本机构
            if (enterpriseId == null || enterpriseId != 0) {
                // 普通机构：验证机构ID是否匹配
                if (!config.getEnterpriseId().equals(enterpriseId)) {
                    return ApiResponse.error(403, "无权访问该服务业务收费配置");
                }
            }
            // 总平台（enterpriseId = 0）：允许访问所有机构的配置，无需验证
            
            // 检查是否已删除
            if (config.getDeletedAt() != null) {
                return ApiResponse.error(404, "服务业务收费配置已删除");
            }
            
            return ApiResponse.success(config);
        } catch (Exception e) {
            logger.error("获取服务业务收费配置详情失败: id={}", id, e);
            return ApiResponse.error(500, "获取服务业务收费配置详情失败: " + e.getMessage());
        }
    }
    
    /**
     * 创建或更新服务业务收费配置
     * POST /api/v1/admin/service-fee-config/save
     * 
     * @param request 请求体，包含服务业务收费配置信息
     * @param httpRequest HTTP请求对象
     * @return 保存后的服务业务收费配置信息
     */
    @PostMapping("/save")
    @Transactional
    public ApiResponse<ServiceFeeConfig> saveServiceFeeConfig(@RequestBody ServiceFeeConfigRequest request, 
                                                              HttpServletRequest httpRequest) {
        try {
            // 从token中获取enterpriseId
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            
            ServiceFeeConfig config;
            
            if (request.getId() != null) {
                // 更新现有记录
                Optional<ServiceFeeConfig> existingOpt = serviceFeeConfigRepository.findById(request.getId());
                if (existingOpt.isEmpty()) {
                    return ApiResponse.error(404, "服务业务收费配置不存在");
                }
                config = existingOpt.get();
                
                // 验证机构ID是否匹配
                if (!config.getEnterpriseId().equals(enterpriseId)) {
                    return ApiResponse.error(403, "无权操作该服务业务收费配置");
                }
                
                // 检查是否已删除
                if (config.getDeletedAt() != null) {
                    return ApiResponse.error(400, "服务业务收费配置已删除，无法更新");
                }
            } else {
                // 创建新记录
                config = new ServiceFeeConfig();
                config.setEnterpriseId(enterpriseId);
            }
            
            // 验证必填字段
            if (request.getTitle() == null || request.getTitle().trim().isEmpty()) {
                return ApiResponse.error(400, "标题不能为空");
            }
            if (request.getPrice() == null || request.getPrice().compareTo(BigDecimal.ZERO) < 0) {
                return ApiResponse.error(400, "价格不能为空且必须大于等于0");
            }
            if (request.getPaymentMainId() == null || request.getPaymentMainId() <= 0) {
                return ApiResponse.error(400, "收款主体ID不能为空");
            }
            
            // 处理 code 字段
            String codeToUse;
            if (request.getId() == null) {
                // 新增时：如果传入了 code，使用传入的值；否则自动生成
                if (request.getCode() != null && !request.getCode().trim().isEmpty()) {
                    codeToUse = request.getCode().trim();
                    // 检查传入的 code 是否已存在（同一机构下唯一）
                    Optional<ServiceFeeConfig> existingByCode = serviceFeeConfigRepository.findByEnterpriseIdAndCode(
                        enterpriseId, codeToUse);
                    if (existingByCode.isPresent() && existingByCode.get().getDeletedAt() == null) {
                        return ApiResponse.error(400, "项目代码已存在: " + codeToUse);
                    }
                } else {
                    // 自动生成唯一代码
                    codeToUse = generateUniqueCode(enterpriseId);
                }
            } else {
                // 更新时：不允许修改 code 字段，保持原有值
                codeToUse = config.getCode();
                // 如果请求中传入了 code 且与原有值不同，返回错误
                if (request.getCode() != null && !request.getCode().trim().isEmpty() 
                    && !request.getCode().trim().equals(codeToUse)) {
                    return ApiResponse.error(400, "项目代码创建后不可修改");
                }
            }
            
            // 设置字段
            config.setCode(codeToUse);
            config.setTitle(request.getTitle().trim());
            
            config.setPrice(request.getPrice());
            
            if (request.getCurrencyId() != null) {
                config.setCurrencyId(request.getCurrencyId());
            }
            
            if (request.getSetCurrencyId() != null) {
                config.setSetCurrencyId(request.getSetCurrencyId());
            }
            
            config.setPaymentMainId(request.getPaymentMainId());
            
            if (request.getMergeProjectId() != null) {
                config.setMergeProjectId(request.getMergeProjectId().trim());
            } else {
                config.setMergeProjectId(""); // 默认空字符串
            }
            
            if (request.getStatus() != null) {
                config.setStatus(request.getStatus());
            } else {
                config.setStatus(1); // 默认开放
            }
            
            if (request.getIsExempt() != null) {
                config.setIsExempt(request.getIsExempt());
            } else {
                config.setIsExempt(2); // 默认不豁免
            }
            
            if (request.getIsShow() != null) {
                config.setIsShow(request.getIsShow());
            } else {
                config.setIsShow(1); // 默认显示
            }

            if (request.getIsOnce() != null) {
                config.setIsOnce(request.getIsOnce());
            } else {
                config.setIsOnce(0); // 默认否
            }

            if (request.getIsCanMany() != null) {
                config.setIsCanMany(request.getIsCanMany());
            } else {
                config.setIsCanMany(0); // 默认否
            }

            if (request.getSort() != null) {
                config.setSort(request.getSort());
            } else {
                config.setSort(0); // 默认排序为0
            }
            
            if (request.getRemark() != null) {
                config.setRemark(request.getRemark().trim());
            }
            
            // 恢复软删除（如果之前被删除）
            if (config.getDeletedAt() != null && request.getId() != null) {
                config.setDeletedAt(null);
            }
            
            ServiceFeeConfig saved = serviceFeeConfigRepository.save(config);
            
            logger.info("服务业务收费配置保存成功: id={}, code={}, title={}", 
                saved.getId(), saved.getCode(), saved.getTitle());
            
            return ApiResponse.success(saved);
            
        } catch (Exception e) {
            logger.error("保存服务业务收费配置失败", e);
            return ApiResponse.error(500, "保存服务业务收费配置失败: " + e.getMessage());
        }
    }
    
    /**
     * 删除服务业务收费配置（软删除）
     * DELETE /api/v1/admin/service-fee-config/{id}
     * 
     * @param id 服务业务收费配置ID
     * @param httpRequest HTTP请求对象
     * @return 删除结果
     */
    @DeleteMapping("/{id}")
    @Transactional
    public ApiResponse<String> deleteServiceFeeConfig(@PathVariable Long id, 
                                                      HttpServletRequest httpRequest) {
        try {
            // 从token中获取enterpriseId
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            
            Optional<ServiceFeeConfig> configOpt = serviceFeeConfigRepository.findById(id);
            if (configOpt.isEmpty()) {
                return ApiResponse.error(404, "服务业务收费配置不存在");
            }
            
            ServiceFeeConfig config = configOpt.get();
            
            // 验证机构ID是否匹配
            if (!config.getEnterpriseId().equals(enterpriseId)) {
                return ApiResponse.error(403, "无权删除该服务业务收费配置");
            }
            
            // 检查是否已删除
            if (config.getDeletedAt() != null) {
                return ApiResponse.error(400, "服务业务收费配置已删除");
            }
            
            // 软删除：设置删除时间
            config.setDeletedAt(LocalDateTime.now());
            serviceFeeConfigRepository.save(config);
            
            logger.info("服务业务收费配置删除成功: id={}, code={}", id, config.getCode());
            
            return ApiResponse.success("服务业务收费配置已删除");
        } catch (Exception e) {
            logger.error("删除服务业务收费配置失败: id={}", id, e);
            return ApiResponse.error(500, "删除服务业务收费配置失败: " + e.getMessage());
        }
    }
    
    /**
     * 服务业务收费配置保存请求DTO
     */
    public static class ServiceFeeConfigRequest {
        private Long id;
        private String code;
        private String title;
        private BigDecimal price;
        private Long currencyId;
        private Long setCurrencyId;
        private Long paymentMainId;
        private String mergeProjectId;
        private Integer status;
        private Integer isExempt;
        private Integer isShow;
        private Integer isOnce;
        private Integer isCanMany;
        private Integer sort;
        private String remark;
        
        public Long getId() {
            return id;
        }
        
        public void setId(Long id) {
            this.id = id;
        }
        
        public String getCode() {
            return code;
        }
        
        public void setCode(String code) {
            this.code = code;
        }
        
        public String getTitle() {
            return title;
        }
        
        public void setTitle(String title) {
            this.title = title;
        }
        
        public BigDecimal getPrice() {
            return price;
        }
        
        public void setPrice(BigDecimal price) {
            this.price = price;
        }
        
        public Long getCurrencyId() {
            return currencyId;
        }
        
        public void setCurrencyId(Long currencyId) {
            this.currencyId = currencyId;
        }
        
        public Long getSetCurrencyId() {
            return setCurrencyId;
        }
        
        public void setSetCurrencyId(Long setCurrencyId) {
            this.setCurrencyId = setCurrencyId;
        }
        
        public Long getPaymentMainId() {
            return paymentMainId;
        }
        
        public void setPaymentMainId(Long paymentMainId) {
            this.paymentMainId = paymentMainId;
        }
        
        public String getMergeProjectId() {
            return mergeProjectId;
        }
        
        public void setMergeProjectId(String mergeProjectId) {
            this.mergeProjectId = mergeProjectId;
        }
        
        public Integer getStatus() {
            return status;
        }
        
        public void setStatus(Integer status) {
            this.status = status;
        }
        
        public Integer getIsExempt() {
            return isExempt;
        }
        
        public void setIsExempt(Integer isExempt) {
            this.isExempt = isExempt;
        }
        
        public Integer getIsShow() {
            return isShow;
        }
        
        public void setIsShow(Integer isShow) {
            this.isShow = isShow;
        }

        public Integer getIsOnce() {
            return isOnce;
        }

        public void setIsOnce(Integer isOnce) {
            this.isOnce = isOnce;
        }

        public Integer getIsCanMany() {
            return isCanMany;
        }

        public void setIsCanMany(Integer isCanMany) {
            this.isCanMany = isCanMany;
        }

        public Integer getSort() {
            return sort;
        }
        
        public void setSort(Integer sort) {
            this.sort = sort;
        }
        
        public String getRemark() {
            return remark;
        }
        
        public void setRemark(String remark) {
            this.remark = remark;
        }
    }
    
    /**
     * 生成唯一的项目代码
     * 格式：SVC + YYYYMMDD + 6位随机数
     * 
     * @param enterpriseId 机构ID
     * @return 唯一的项目代码
     */
    private String generateUniqueCode(Long enterpriseId) {
        String datePrefix = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String prefix = "SVC" + datePrefix;
        int maxAttempts = 100; // 最多尝试100次
        int attempt = 0;
        
        while (attempt < maxAttempts) {
            // 生成6位随机数
            int randomNum = (int)(Math.random() * 1000000);
            String code = prefix + String.format("%06d", randomNum);
            
            // 检查是否已存在
            Optional<ServiceFeeConfig> existing = serviceFeeConfigRepository.findByEnterpriseIdAndCode(
                enterpriseId, code);
            
            if (existing.isEmpty() || existing.get().getDeletedAt() != null) {
                // 不存在或已删除，可以使用
                return code;
            }
            
            attempt++;
        }
        
        // 如果100次都冲突，使用时间戳作为后缀
        long timestamp = System.currentTimeMillis();
        return prefix + String.format("%06d", timestamp % 1000000);
    }
    
}

