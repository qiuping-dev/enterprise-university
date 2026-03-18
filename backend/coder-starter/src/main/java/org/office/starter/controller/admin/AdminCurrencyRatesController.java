package org.office.starter.controller.admin;

import jakarta.persistence.criteria.Predicate;
import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.entity.CurrencyRates;
import org.office.starter.entity.CurrencyRatesLog;
import org.office.starter.repository.CurrencyRatesRepository;
import org.office.starter.repository.CurrencyRatesLogRepository;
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
import com.fasterxml.jackson.databind.ObjectMapper;

import jakarta.servlet.http.HttpServletRequest;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * 管理后台 - 货币汇率管理控制器
 */
@RestController
@RequestMapping("/v1/admin/currency-rates")
public class AdminCurrencyRatesController {
    
    private static final Logger logger = LoggerFactory.getLogger(AdminCurrencyRatesController.class);
    
    private final CurrencyRatesRepository currencyRatesRepository;
    private final CurrencyRatesLogRepository currencyRatesLogRepository;
    private final TokenUtil tokenUtil;
    private final ObjectMapper objectMapper;
    
    public AdminCurrencyRatesController(
            CurrencyRatesRepository currencyRatesRepository,
            CurrencyRatesLogRepository currencyRatesLogRepository,
            TokenUtil tokenUtil) {
        this.currencyRatesRepository = currencyRatesRepository;
        this.currencyRatesLogRepository = currencyRatesLogRepository;
        this.tokenUtil = tokenUtil;
        this.objectMapper = new ObjectMapper();
    }
    
    /**
     * 货币汇率列表查询（支持分页）
     * GET /v1/admin/currency-rates/list
     * 
     * @param currency 币种名称模糊搜索（可选）
     * @param currencyCode 币种代码模糊搜索（可选）
     * @param status 状态筛选，1=启用，0=禁用（可选）
     * @param page 页码，从1开始（可选，默认1）
     * @param pageSize 每页数量（可选，默认10）
     * @param enablePagination 是否启用分页（可选，默认true）
     * @param httpRequest HTTP请求对象
     * @return 货币汇率列表（分页模式返回PageResponse，非分页模式返回List）
     */
    @GetMapping("/list")
    public ApiResponse<?> getCurrencyRatesList(
            @RequestParam(required = false) String currency,
            @RequestParam(required = false) String currencyCode,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @RequestParam(required = false, defaultValue = "true") Boolean enablePagination,
            HttpServletRequest httpRequest) {
        try {
            // 使用Specification动态构建查询条件
            Specification<CurrencyRates> spec = (root, query, cb) -> {
                List<Predicate> predicates = new ArrayList<>();
                
                // currency模糊搜索条件
                if (StringUtils.hasText(currency)) {
                    predicates.add(cb.like(root.get("currency"), "%" + currency.trim() + "%"));
                }
                
                // currencyCode模糊搜索条件
                if (StringUtils.hasText(currencyCode)) {
                    predicates.add(cb.like(root.get("currencyCode"), "%" + currencyCode.trim() + "%"));
                }
                
                // status精确匹配条件
                if (status != null) {
                    predicates.add(cb.equal(root.get("status"), status));
                }
                
                return cb.and(predicates.toArray(new Predicate[0]));
            };
            
            // 根据enablePagination参数决定是否分页
            if (enablePagination != null && !enablePagination) {
                // 不分页模式：返回所有匹配的记录（按ID升序）
                List<CurrencyRates> currencyRates = currencyRatesRepository.findAll(spec);
                return ApiResponse.success(currencyRates);
            } else {
                // 分页模式：返回分页结果
                // 参数校验和默认值处理
                if (page == null || page < 1) {
                    page = 1;
                }
                if (pageSize == null || pageSize < 1) {
                    pageSize = 10;
                }
                
                // 创建分页请求，page从0开始，按ID升序
                Pageable pageable = PageRequest.of(page - 1, pageSize);
                Page<CurrencyRates> pageResult = currencyRatesRepository.findAll(spec, pageable);
                
                PageResponse<CurrencyRates> pageResponse = new PageResponse<>(
                    pageResult.getTotalElements(),
                    page,
                    pageSize,
                    pageResult.getContent()
                );
                
                return ApiResponse.success(pageResponse);
            }
        } catch (Exception e) {
            logger.error("查询货币汇率列表失败", e);
            return ApiResponse.error(500, "查询货币汇率列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取货币汇率详情
     * GET /v1/admin/currency-rates/{id}
     * 
     * @param id 货币汇率ID
     * @param httpRequest HTTP请求对象
     * @return 货币汇率详情
     */
    @GetMapping("/{id}")
    public ApiResponse<CurrencyRates> getCurrencyRate(
            @PathVariable Long id,
            HttpServletRequest httpRequest) {
        try {
            Optional<CurrencyRates> rateOpt = currencyRatesRepository.findById(id);
            if (rateOpt.isEmpty()) {
                return ApiResponse.error(404, "货币汇率不存在");
            }
            
            return ApiResponse.success(rateOpt.get());
        } catch (Exception e) {
            logger.error("查询货币汇率详情失败", e);
            return ApiResponse.error(500, "查询货币汇率详情失败: " + e.getMessage());
        }
    }
    
    /**
     * 创建或更新货币汇率
     * POST /v1/admin/currency-rates/save
     * 
     * @param request 货币汇率请求对象
     * @param httpRequest HTTP请求对象
     * @return 保存后的货币汇率信息
     */
    @PostMapping("/save")
    @Transactional
    public ApiResponse<CurrencyRates> saveCurrencyRate(
            @RequestBody SaveCurrencyRateRequest request,
            HttpServletRequest httpRequest) {
        try {
            // 记录接收到的原始请求数据（用于调试）
            logger.debug("接收到保存货币汇率请求: currency={}, currencyCode={}, rate={}, status={}", 
                    request.getCurrency(), request.getCurrencyCode(), request.getRate(), request.getStatus());
            
            // 从token中获取enterpriseId和操作人信息
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            Long operatorId = tokenUtil.getAdminUserId(httpRequest);
            
            CurrencyRates currencyRate;
            CurrencyRates beforeData = null; // 用于记录变更前的数据
            String operationType; // 操作类型：CREATE或UPDATE
            
            if (request.getId() != null) {
                // 更新现有记录
                Optional<CurrencyRates> existingOpt = currencyRatesRepository.findById(request.getId());
                if (existingOpt.isEmpty()) {
                    return ApiResponse.error(404, "货币汇率不存在");
                }
                currencyRate = existingOpt.get();
                // 保存变更前的数据（深拷贝）
                beforeData = cloneCurrencyRate(currencyRate);
                operationType = "UPDATE";
            } else {
                // 创建新记录
                currencyRate = new CurrencyRates();
                operationType = "CREATE";
            }
            
            // 验证必填字段
            if (request.getCurrency() == null || request.getCurrency().trim().isEmpty()) {
                return ApiResponse.error(400, "币种名称不能为空");
            }
            if (request.getCurrencyCode() == null || request.getCurrencyCode().trim().isEmpty()) {
                logger.warn("币种代码为空，请求数据: {}", request);
                return ApiResponse.error(400, "币种代码不能为空");
            }
            if (request.getRate() == null) {
                return ApiResponse.error(400, "汇率不能为空");
            }
            
            logger.debug("接收到的请求数据: currency={}, currencyCode={}, rate={}, status={}", 
                    request.getCurrency(), request.getCurrencyCode(), request.getRate(), request.getStatus());
            
            // 检查币种代码是否已存在（新增时）
            if (request.getId() == null) {
                Optional<CurrencyRates> existingByCode = currencyRatesRepository.findByCurrencyCode(request.getCurrencyCode());
                if (existingByCode.isPresent()) {
                    return ApiResponse.error(400, "币种代码已存在: " + request.getCurrencyCode());
                }
            } else {
                // 更新时，检查币种代码是否与其他记录冲突
                Optional<CurrencyRates> existingByCode = currencyRatesRepository.findByCurrencyCode(request.getCurrencyCode());
                if (existingByCode.isPresent() && !existingByCode.get().getId().equals(request.getId())) {
                    return ApiResponse.error(400, "币种代码已被其他记录使用: " + request.getCurrencyCode());
                }
            }
            
            // 设置字段（去除前后空格）
            currencyRate.setCurrency(request.getCurrency().trim());
            currencyRate.setCurrencyCode(request.getCurrencyCode().trim().toUpperCase()); // 币种代码统一转为大写
            currencyRate.setRate(request.getRate());
            if (request.getStatus() != null) {
                currencyRate.setStatus(request.getStatus());
            } else {
                currencyRate.setStatus(1); // 默认启用
            }
            
            logger.debug("准备保存货币汇率: currency={}, currencyCode={}, rate={}, status={}", 
                    currencyRate.getCurrency(), currencyRate.getCurrencyCode(), 
                    currencyRate.getRate(), currencyRate.getStatus());
            
            CurrencyRates saved = currencyRatesRepository.save(currencyRate);
            
            // 记录变更日志
            try {
                saveCurrencyRateLog(saved, beforeData, operationType, operatorId, null);
            } catch (Exception e) {
                logger.warn("保存货币汇率变更日志失败: {}", e.getMessage());
                // 日志记录失败不影响主流程，只记录警告
            }
            
            logger.info("货币汇率保存成功: id={}, currencyCode={}", saved.getId(), saved.getCurrencyCode());
            return ApiResponse.success(saved);
        } catch (Exception e) {
            logger.error("保存货币汇率失败", e);
            // 记录详细的异常信息以便调试
            String errorMessage = e.getMessage();
            if (e.getCause() != null) {
                errorMessage += " (原因: " + e.getCause().getMessage() + ")";
            }
            return ApiResponse.error(500, "保存货币汇率失败: " + errorMessage);
        }
    }
    
    /**
     * 删除货币汇率（软删除：设置为禁用状态）
     * DELETE /v1/admin/currency-rates/{id}
     * 
     * @param id 货币汇率ID
     * @param httpRequest HTTP请求对象
     * @return 删除结果
     */
    @DeleteMapping("/{id}")
    @Transactional
    public ApiResponse<String> deleteCurrencyRate(
            @PathVariable Long id,
            HttpServletRequest httpRequest) {
        try {
            Optional<CurrencyRates> rateOpt = currencyRatesRepository.findById(id);
            if (rateOpt.isEmpty()) {
                return ApiResponse.error(404, "货币汇率不存在");
            }
            
            CurrencyRates currencyRate = rateOpt.get();
            // 保存变更前的数据（用于日志）
            CurrencyRates beforeData = cloneCurrencyRate(currencyRate);
            
            // 软删除：设置为禁用状态
            currencyRate.setStatus(0);
            CurrencyRates saved = currencyRatesRepository.save(currencyRate);
            
            // 记录删除日志
            Long operatorId = tokenUtil.getAdminUserId(httpRequest);
            try {
                saveCurrencyRateLog(saved, beforeData, "DELETE", operatorId, "软删除：设置为禁用状态");
            } catch (Exception e) {
                logger.warn("保存货币汇率删除日志失败: {}", e.getMessage());
            }
            
            return ApiResponse.success("货币汇率已禁用");
        } catch (Exception e) {
            logger.error("删除货币汇率失败", e);
            return ApiResponse.error(500, "删除货币汇率失败: " + e.getMessage());
        }
    }
    
    /**
     * 保存货币汇率变更日志
     * 
     * @param afterData 变更后的数据
     * @param beforeData 变更前的数据（更新和删除时提供，新增时为null）
     * @param operationType 操作类型：CREATE、UPDATE、DELETE
     * @param operatorId 操作人ID
     * @param remark 备注说明
     */
    private void saveCurrencyRateLog(CurrencyRates afterData, CurrencyRates beforeData, 
                                    String operationType, Long operatorId, String remark) {
        try {
            CurrencyRatesLog log = new CurrencyRatesLog();
            log.setCurrencyRateId(afterData != null ? afterData.getId() : (beforeData != null ? beforeData.getId() : 0L));
            log.setOperationType(operationType);
            log.setOperatorId(operatorId);
            log.setRemark(remark);
            
            // 将对象转换为JSON字符串
            if (beforeData != null) {
                log.setBeforeData(objectToJson(beforeData));
            }
            if (afterData != null) {
                log.setAfterData(objectToJson(afterData));
            }
            
            currencyRatesLogRepository.save(log);
            logger.debug("货币汇率变更日志已保存: currencyRateId={}, operationType={}", 
                    log.getCurrencyRateId(), operationType);
        } catch (Exception e) {
            logger.error("保存货币汇率变更日志失败", e);
            throw e;
        }
    }
    
    /**
     * 克隆货币汇率对象（深拷贝）
     * 
     * @param source 源对象
     * @return 克隆后的对象
     */
    private CurrencyRates cloneCurrencyRate(CurrencyRates source) {
        if (source == null) {
            return null;
        }
        CurrencyRates clone = new CurrencyRates();
        clone.setId(source.getId());
        clone.setCurrency(source.getCurrency());
        clone.setCurrencyCode(source.getCurrencyCode());
        clone.setRate(source.getRate());
        clone.setStatus(source.getStatus());
        clone.setCreatedAt(source.getCreatedAt());
        clone.setUpdatedAt(source.getUpdatedAt());
        return clone;
    }
    
    /**
     * 将对象转换为JSON字符串
     * 
     * @param obj 要转换的对象
     * @return JSON字符串
     */
    private String objectToJson(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            logger.error("对象转JSON失败", e);
            return "{}";
        }
    }
    
    /**
     * 保存货币汇率请求DTO
     */
    public static class SaveCurrencyRateRequest {
        private Long id; // 如果提供，则为更新；如果不提供，则为新增
        
        private String currency; // 币种名称（必填）
        
        private String currencyCode; // 币种代码（必填）
        
        private BigDecimal rate; // 汇率（必填）
        
        private Integer status; // 状态：1=启用，0=禁用（可选，默认1）
        
        public Long getId() {
            return id;
        }
        
        public void setId(Long id) {
            this.id = id;
        }
        
        public String getCurrency() {
            return currency;
        }
        
        public void setCurrency(String currency) {
            this.currency = currency;
        }
        
        public String getCurrencyCode() {
            return currencyCode;
        }
        
        public void setCurrencyCode(String currencyCode) {
            this.currencyCode = currencyCode;
        }
        
        public BigDecimal getRate() {
            return rate;
        }
        
        public void setRate(BigDecimal rate) {
            this.rate = rate;
        }
        
        public Integer getStatus() {
            return status;
        }
        
        public void setStatus(Integer status) {
            this.status = status;
        }
        
        @Override
        public String toString() {
            return "SaveCurrencyRateRequest{" +
                    "id=" + id +
                    ", currency='" + currency + '\'' +
                    ", currencyCode='" + currencyCode + '\'' +
                    ", rate=" + rate +
                    ", status=" + status +
                    '}';
        }
    }
}

