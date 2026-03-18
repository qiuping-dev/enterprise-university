package org.office.starter.controller.admin;

import jakarta.persistence.criteria.Predicate;
import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.entity.PaymentMain;
import org.office.starter.repository.PaymentMainRepository;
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
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * 管理后台 - 收款主体管理控制器
 */
@RestController
@RequestMapping("/v1/admin/payment-main")
public class AdminPaymentMainController {
    
    private static final Logger logger = LoggerFactory.getLogger(AdminPaymentMainController.class);
    
    private final PaymentMainRepository paymentMainRepository;
    private final TokenUtil tokenUtil;
    
    public AdminPaymentMainController(PaymentMainRepository paymentMainRepository, TokenUtil tokenUtil) {
        this.paymentMainRepository = paymentMainRepository;
        this.tokenUtil = tokenUtil;
    }
    
    /**
     * 收款主体列表查询（支持分页）
     * GET /api/v1/admin/payment-main/list
     * 
     * @param enterpriseIdParam 机构ID搜索（可选）
     *                          - 当token中的enterpriseId=0（总平台）时：可传此参数查询指定机构，不传则查询所有机构
     *                          - 当token中的enterpriseId!=0（普通机构）时：此参数无效，强制查询本机构
     * @param code 代码模糊搜索（可选）
     * @param name 名称关键词模糊搜索（可选）
     * @param icbcAppId ICBC应用ID模糊搜索（可选）
     * @param icbcMerId ICBC商户ID模糊搜索（可选）
     * @param status 状态搜索（可选，0=禁用，1=启用）
     * @param remark 备注模糊搜索（可选）
     * @param page 页码，从1开始（可选，默认1）
     * @param pageSize 每页数量（可选，默认10）
     * @param enablePagination 是否启用分页（可选，默认true）
     * @param httpRequest HTTP请求对象
     * @return 收款主体列表（分页模式返回PageResponse，非分页模式返回List）
     */
    @GetMapping("/list")
    public ApiResponse<?> getPaymentMainList(
            @RequestParam(name = "enterpriseId", required = false) Long enterpriseIdParam,
            @RequestParam(required = false) String code,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String icbcAppId,
            @RequestParam(required = false) String icbcMerId,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) String remark,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @RequestParam(required = false, defaultValue = "true") Boolean enablePagination,
            HttpServletRequest httpRequest) {
        try {
            // 从token中获取enterpriseId
            Long enterpriseIdFromToken = tokenUtil.getEnterpriseId(httpRequest);
            logger.info("查询收款主体列表 - token中的enterpriseId: {}, 请求参数enterpriseId: {}, code: {}, name: {}, icbcAppId: {}, icbcMerId: {}, status: {}, remark: {}, page: {}, pageSize: {}, enablePagination: {}", 
                enterpriseIdFromToken, enterpriseIdParam, code, name, icbcAppId, icbcMerId, status, remark, page, pageSize, enablePagination);
            
            // 权限控制逻辑
            Long finalEnterpriseId;
            if (enterpriseIdFromToken == null || enterpriseIdFromToken == 0) {
                // 总平台（enterpriseId = 0）：可以查询所有机构，也可以指定机构查询
                // 如果提供了enterpriseIdParam，使用它；否则传null查询所有机构
                finalEnterpriseId = enterpriseIdParam;
                logger.info("总平台用户，最终使用的enterpriseId: {}", finalEnterpriseId);
            } else {
                // 普通机构（enterpriseId != 0）：只能查询本机构，忽略enterpriseIdParam参数
                finalEnterpriseId = enterpriseIdFromToken;
                if (enterpriseIdParam != null && !enterpriseIdParam.equals(enterpriseIdFromToken)) {
                    logger.warn("普通机构用户尝试跨机构查询，已忽略enterpriseIdParam参数: tokenEnterpriseId={}, paramEnterpriseId={}", 
                        enterpriseIdFromToken, enterpriseIdParam);
                }
                logger.info("普通机构用户，强制使用token中的enterpriseId: {}", finalEnterpriseId);
            }
            
            // 使用Specification动态构建查询条件
            Specification<PaymentMain> spec = (root, query, cb) -> {
                List<Predicate> predicates = new ArrayList<>();
                
                // enterpriseId条件：如果finalEnterpriseId不为null，则必须匹配
                if (finalEnterpriseId != null) {
                    predicates.add(cb.equal(root.get("enterpriseId"), finalEnterpriseId));
                }
                // 如果finalEnterpriseId为null（总平台查询所有机构），则不添加此条件
                
                // code模糊搜索条件
                if (StringUtils.hasText(code)) {
                    predicates.add(cb.like(root.get("code"), "%" + code.trim() + "%"));
                }
                
                // name模糊搜索条件
                if (StringUtils.hasText(name)) {
                    predicates.add(cb.like(root.get("name"), "%" + name.trim() + "%"));
                }
                
                // icbcAppId模糊搜索条件
                if (StringUtils.hasText(icbcAppId)) {
                    predicates.add(cb.like(root.get("icbcAppId"), "%" + icbcAppId.trim() + "%"));
                }
                
                // icbcMerId模糊搜索条件
                if (StringUtils.hasText(icbcMerId)) {
                    predicates.add(cb.like(root.get("icbcMerId"), "%" + icbcMerId.trim() + "%"));
                }
                
                // status精确匹配条件
                if (status != null) {
                    predicates.add(cb.equal(root.get("status"), status));
                }
                
                // remark模糊搜索条件
                if (StringUtils.hasText(remark)) {
                    predicates.add(cb.like(root.get("remark"), "%" + remark.trim() + "%"));
                }
                
                // 软删除过滤：只查询未删除的记录
                predicates.add(cb.isNull(root.get("deletedAt")));
                
                return cb.and(predicates.toArray(new Predicate[0]));
            };
            
            logger.info("查询参数 - enterpriseId: {}, code: {}, name: {}, icbcAppId: {}, icbcMerId: {}, status: {}, remark: {}", 
                finalEnterpriseId, code, name, icbcAppId, icbcMerId, status, remark);
            
            // 根据enablePagination参数决定是否分页
            if (enablePagination != null && !enablePagination) {
                // 不分页模式：返回所有匹配的记录
                List<PaymentMain> paymentMains = paymentMainRepository.findAll(spec);
                logger.info("不分页查询结果数量: {}", paymentMains != null ? paymentMains.size() : 0);
                // 转换为响应DTO，隐藏私钥
                List<PaymentMainResponse> responseList = paymentMains.stream()
                    .map(this::toResponse)
                    .toList();
                return ApiResponse.success(responseList);
            } else {
                // 分页模式：返回分页结果
                // 参数校验和默认值处理
                if (page == null || page < 1) {
                    page = 1;
                }
                if (pageSize == null || pageSize < 1) {
                    pageSize = 10;
                }
                
                // 创建分页请求，page从0开始
                Pageable pageable = PageRequest.of(page - 1, pageSize);
                Page<PaymentMain> pageResult = paymentMainRepository.findAll(spec, pageable);
                
                // 转换为响应DTO，隐藏私钥
                List<PaymentMainResponse> responseList = pageResult.getContent().stream()
                    .map(this::toResponse)
                    .toList();
                
                PageResponse<PaymentMainResponse> pageResponse = new PageResponse<>(
                    pageResult.getTotalElements(),
                    page,
                    pageSize,
                    responseList
                );
                
                logger.info("分页查询结果 - 总数: {}, 当前页: {}, 每页数量: {}, 实际返回数量: {}", 
                    pageResult.getTotalElements(), page, pageSize, responseList.size());
                
                return ApiResponse.success(pageResponse);
            }
        } catch (Exception e) {
            logger.error("查询收款主体列表失败", e);
            return ApiResponse.error(500, "查询收款主体列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取收款主体详情
     * GET /api/v1/admin/payment-main/{id}
     * 
     * @param id 收款主体ID
     * @param httpRequest HTTP请求对象
     * @return 收款主体详情（不包含私钥）
     */
    @GetMapping("/{id}")
    public ApiResponse<PaymentMainResponse> getPaymentMain(@PathVariable Long id, 
                                                    HttpServletRequest httpRequest) {
        try {
            // 从token中获取enterpriseId
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            
            Optional<PaymentMain> paymentMainOpt = paymentMainRepository.findById(id);
            if (paymentMainOpt.isEmpty()) {
                return ApiResponse.error(404, "收款主体不存在");
            }
            
            PaymentMain paymentMain = paymentMainOpt.get();
            
            // 权限验证：总平台（enterpriseId = 0）可以访问所有机构，普通机构只能访问本机构
            if (enterpriseId == null || enterpriseId != 0) {
                // 普通机构：验证机构ID是否匹配
                if (!paymentMain.getEnterpriseId().equals(enterpriseId)) {
                    return ApiResponse.error(403, "无权访问该收款主体");
                }
            }
            // 总平台（enterpriseId = 0）：允许访问所有机构的收款主体，无需验证
            
            // 转换为响应DTO，隐藏私钥
            return ApiResponse.success(toResponse(paymentMain));
        } catch (Exception e) {
            logger.error("获取收款主体详情失败: id={}", id, e);
            return ApiResponse.error(500, "获取收款主体详情失败: " + e.getMessage());
        }
    }
    
    /**
     * 创建或更新收款主体
     * POST /api/v1/admin/payment-main/save
     * 
     * @param request 请求体，包含收款主体信息
     * @param httpRequest HTTP请求对象
     * @return 保存后的收款主体信息
     */
    @PostMapping("/save")
    @Transactional
    public ApiResponse<PaymentMain> savePaymentMain(@RequestBody PaymentMainRequest request, 
                                                    HttpServletRequest httpRequest) {
        try {
            // 从token中获取enterpriseId
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            
            PaymentMain paymentMain;
            
            if (request.getId() != null) {
                // 更新现有记录
                Optional<PaymentMain> existingOpt = paymentMainRepository.findById(request.getId());
                if (existingOpt.isEmpty()) {
                    return ApiResponse.error(404, "收款主体不存在");
                }
                paymentMain = existingOpt.get();
                
                // 验证机构ID是否匹配
                if (!paymentMain.getEnterpriseId().equals(enterpriseId)) {
                    return ApiResponse.error(403, "无权操作该收款主体");
                }
            } else {
                // 创建新记录
                paymentMain = new PaymentMain();
                paymentMain.setEnterpriseId(enterpriseId);
            }
            
            // 验证必填字段
            if (request.getCode() == null || request.getCode().trim().isEmpty()) {
                return ApiResponse.error(400, "主体代码不能为空");
            }
            if (request.getName() == null || request.getName().trim().isEmpty()) {
                return ApiResponse.error(400, "主体名称不能为空");
            }
            if (request.getIcbcAppId() == null || request.getIcbcAppId().trim().isEmpty()) {
                return ApiResponse.error(400, "ICBC应用ID不能为空");
            }
            if (request.getIcbcMerId() == null || request.getIcbcMerId().trim().isEmpty()) {
                return ApiResponse.error(400, "ICBC商户ID不能为空");
            }
            if (request.getPublicKey() == null || request.getPublicKey().trim().isEmpty()) {
                return ApiResponse.error(400, "公钥不能为空");
            }
            if (request.getPrivateKey() == null || request.getPrivateKey().trim().isEmpty()) {
                return ApiResponse.error(400, "私钥不能为空");
            }
            
            // 检查主体代码是否已存在（同一机构下唯一）
            Optional<PaymentMain> existingByCode = paymentMainRepository.findByEnterpriseIdAndCode(
                enterpriseId, request.getCode().trim());
            
            if (request.getId() == null) {
                // 新增时检查
                if (existingByCode.isPresent()) {
                    return ApiResponse.error(400, "主体代码已存在: " + request.getCode());
                }
            } else {
                // 更新时检查是否与其他记录冲突
                if (existingByCode.isPresent() && !existingByCode.get().getId().equals(request.getId())) {
                    return ApiResponse.error(400, "主体代码已被其他记录使用: " + request.getCode());
                }
            }
            
            // 设置字段
            paymentMain.setCode(request.getCode().trim());
            paymentMain.setName(request.getName().trim());
            paymentMain.setIcbcAppId(request.getIcbcAppId().trim());
            paymentMain.setIcbcMerId(request.getIcbcMerId().trim());
            paymentMain.setPublicKey(request.getPublicKey().trim());
            paymentMain.setPrivateKey(request.getPrivateKey().trim());
            
            if (request.getStatus() != null) {
                paymentMain.setStatus(request.getStatus());
            } else {
                paymentMain.setStatus(1); // 默认启用
            }
            
            if (request.getRemark() != null) {
                paymentMain.setRemark(request.getRemark().trim());
            }
            
            PaymentMain saved = paymentMainRepository.save(paymentMain);
            
            logger.info("收款主体保存成功: id={}, code={}, name={}", 
                saved.getId(), saved.getCode(), saved.getName());
            
            return ApiResponse.success(saved);
            
        } catch (Exception e) {
            logger.error("保存收款主体失败", e);
            return ApiResponse.error(500, "保存收款主体失败: " + e.getMessage());
        }
    }
    
    /**
     * 收款主体保存请求DTO
     */
    public static class PaymentMainRequest {
        private Long id;
        private String code;
        private String name;
        private String icbcAppId;
        private String icbcMerId;
        private String publicKey;
        private String privateKey;
        private Integer status;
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
        
        public String getName() {
            return name;
        }
        
        public void setName(String name) {
            this.name = name;
        }
        
        public String getIcbcAppId() {
            return icbcAppId;
        }
        
        public void setIcbcAppId(String icbcAppId) {
            this.icbcAppId = icbcAppId;
        }
        
        public String getIcbcMerId() {
            return icbcMerId;
        }
        
        public void setIcbcMerId(String icbcMerId) {
            this.icbcMerId = icbcMerId;
        }
        
        public String getPublicKey() {
            return publicKey;
        }
        
        public void setPublicKey(String publicKey) {
            this.publicKey = publicKey;
        }
        
        public String getPrivateKey() {
            return privateKey;
        }
        
        public void setPrivateKey(String privateKey) {
            this.privateKey = privateKey;
        }
        
        public Integer getStatus() {
            return status;
        }
        
        public void setStatus(Integer status) {
            this.status = status;
        }
        
        public String getRemark() {
            return remark;
        }
        
        public void setRemark(String remark) {
            this.remark = remark;
        }
    }
    
    /**
     * 收款主体响应DTO（隐藏私钥）
     */
    public static class PaymentMainResponse {
        private Long id;
        private Long enterpriseId;
        private String code;
        private String name;
        private String icbcAppId;
        private String icbcMerId;
        private String publicKey;
        private Integer status;
        private String remark;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        
        public PaymentMainResponse() {}
        
        public PaymentMainResponse(PaymentMain paymentMain) {
            this.id = paymentMain.getId();
            this.enterpriseId = paymentMain.getEnterpriseId();
            this.code = paymentMain.getCode();
            this.name = paymentMain.getName();
            this.icbcAppId = paymentMain.getIcbcAppId();
            this.icbcMerId = paymentMain.getIcbcMerId();
            this.publicKey = paymentMain.getPublicKey();
            this.status = paymentMain.getStatus();
            this.remark = paymentMain.getRemark();
            this.createdAt = paymentMain.getCreatedAt();
            this.updatedAt = paymentMain.getUpdatedAt();
        }
        
        // Getters and Setters
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        
        public Long getEnterpriseId() { return enterpriseId; }
        public void setEnterpriseId(Long enterpriseId) { this.enterpriseId = enterpriseId; }
        
        public String getCode() { return code; }
        public void setCode(String code) { this.code = code; }
        
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        
        public String getIcbcAppId() { return icbcAppId; }
        public void setIcbcAppId(String icbcAppId) { this.icbcAppId = icbcAppId; }
        
        public String getIcbcMerId() { return icbcMerId; }
        public void setIcbcMerId(String icbcMerId) { this.icbcMerId = icbcMerId; }
        
        public String getPublicKey() { return publicKey; }
        public void setPublicKey(String publicKey) { this.publicKey = publicKey; }
        
        public Integer getStatus() { return status; }
        public void setStatus(Integer status) { this.status = status; }
        
        public String getRemark() { return remark; }
        public void setRemark(String remark) { this.remark = remark; }
        
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
        
        public LocalDateTime getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    }
    
    /**
     * 将PaymentMain转换为响应DTO（隐藏私钥）
     */
    private PaymentMainResponse toResponse(PaymentMain paymentMain) {
        return new PaymentMainResponse(paymentMain);
    }
    
}

