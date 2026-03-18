package org.office.starter.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.office.starter.entity.ServiceFeeConfig;
import org.office.starter.entity.UserBusinessProcess;
import org.office.starter.entity.PaymentOrder;
import org.office.starter.exception.BusinessProcessExistsException;
import org.office.starter.repository.ServiceFeeConfigRepository;
import org.office.starter.repository.UserBusinessProcessRepository;
import org.office.starter.repository.PaymentOrderRepository;
import org.office.starter.service.BusinessProcessService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * 业务流程管理服务实现类
 */
@Service
public class BusinessProcessServiceImpl implements BusinessProcessService {
    
    private static final Logger logger = LoggerFactory.getLogger(BusinessProcessServiceImpl.class);
    private static final ObjectMapper objectMapper = new ObjectMapper();
    
    private final ServiceFeeConfigRepository serviceFeeConfigRepository;
    private final UserBusinessProcessRepository userBusinessProcessRepository;
    private final PaymentOrderRepository paymentOrderRepository;
    
    public BusinessProcessServiceImpl(
            ServiceFeeConfigRepository serviceFeeConfigRepository,
            UserBusinessProcessRepository userBusinessProcessRepository,
            PaymentOrderRepository paymentOrderRepository) {
        this.serviceFeeConfigRepository = serviceFeeConfigRepository;
        this.userBusinessProcessRepository = userBusinessProcessRepository;
        this.paymentOrderRepository = paymentOrderRepository;
    }
    
    @Override
    @Transactional
    public UserBusinessProcess createBusinessProcess(Long enterpriseId, Long userId, String projectCode, String attach) {
        // 1. 参数验证
        if (projectCode == null || projectCode.trim().isEmpty()) {
            throw new IllegalArgumentException("项目代码不能为空");
        }
        if (enterpriseId == null) {
            throw new IllegalArgumentException("机构ID不能为空");
        }
        if (userId == null) {
            throw new IllegalArgumentException("用户ID不能为空");
        }
        
        // 2. 项目配置验证（projectCode全局唯一，直接根据code查询）
        Optional<ServiceFeeConfig> configOpt = serviceFeeConfigRepository.findByCodeAndStatus(projectCode, 1);
        
        if (configOpt.isEmpty()) {
            throw new IllegalArgumentException("项目配置不存在或未启用: " + projectCode);
        }
        
        ServiceFeeConfig config = configOpt.get();
        
        // 3. 项目配置有效性校验
        if (config.getCurrencyId() == null || config.getCurrencyId() <= 0) {
            throw new IllegalArgumentException("项目业务配置状态异常: 设定货币(currency_id)未配置或无效");
        }
        if (config.getSetCurrencyId() == null || config.getSetCurrencyId() <= 0) {
            throw new IllegalArgumentException("项目业务配置状态异常: 收款货币(set_currency_id)未配置或无效");
        }
        if (config.getPaymentMainId() == null || config.getPaymentMainId() <= 0) {
            throw new IllegalArgumentException("项目业务配置状态异常: 收款主体(payment_main_id)未配置或无效");
        }
        if (config.getPrice() == null || config.getPrice().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("项目业务配置状态异常: 价格(price)不能为负数");
        }
        
        // 4. is_once 校验：如果 is_once=1，检查用户是否已经完成过该业务流程
        Integer isOnce = config.getIsOnce();
        if (isOnce != null && isOnce == 1) {
            List<UserBusinessProcess> completedProcesses = userBusinessProcessRepository
                .findByEnterpriseIdAndUserIdAndServiceCodeAndStatusOrderByCreatedAtDesc(enterpriseId, userId, projectCode, 1);
            if (completedProcesses != null && !completedProcesses.isEmpty()) {
                throw new IllegalArgumentException("该业务只能进行一次，您已完成过该业务流程");
            }
        }
        
        // 5. is_can_many 校验：如果 is_can_many=0，检查是否已存在未完成的业务流程
        Integer isCanMany = config.getIsCanMany();
        if (isCanMany == null || isCanMany == 0) {
            Optional<UserBusinessProcess> existingProcessOpt = userBusinessProcessRepository
                .findByEnterpriseIdAndUserIdAndServiceCodeAndStatus(enterpriseId, userId, projectCode, 0);
            
            if (existingProcessOpt.isPresent()) {
                // 如果存在未完成的业务流程，抛出异常，包含已存在的业务流程
                throw new BusinessProcessExistsException(existingProcessOpt.get());
            }
        }
        
        // 6. 业务规则检查（根据project_code执行不同的业务规则检查）
        // TODO: 根据不同的project_code实现不同的业务规则检查
        // 例如：某些项目需要检查用户状态，避免重复创建业务流程
        
        // 7. 创建业务流程
        UserBusinessProcess process = new UserBusinessProcess();
        process.setEnterpriseId(enterpriseId);
        process.setUserId(userId);
        process.setServiceConfigId(config.getId());
        process.setServiceCode(projectCode);
        process.setServiceRemark(config.getRemark());
        process.setProjectCode(projectCode); // 设置项目代码
        process.setProjectId(config.getId()); // 设置项目ID
        process.setProjectRemark(config.getRemark()); // 设置项目备注
        process.setStatus(0); // 进行中
        process.setPayId(0L); // 未关联支付订单
        process.setIsExempt(config.getIsExempt());
        process.setAttach(attach);
        
        // 生成流程单号
        process.setProcessOrderNo(generateProcessOrderNo());
        
        UserBusinessProcess savedProcess = userBusinessProcessRepository.save(process);
        logger.info("创建业务流程成功: processOrderNo={}, userId={}, serviceCode={}", 
            savedProcess.getProcessOrderNo(), userId, projectCode);
        
        return savedProcess;
    }
    
    @Override
    public List<UserBusinessProcess> getBusinessProcessList(Long enterpriseId, Long userId, String projectCode) {
        List<UserBusinessProcess> processes;
        
        if (projectCode != null && !projectCode.trim().isEmpty()) {
            processes = userBusinessProcessRepository.findByEnterpriseIdAndUserIdAndServiceCodeOrderByCreatedAtDesc(
                enterpriseId, userId, projectCode);
        } else {
            processes = userBusinessProcessRepository.findByEnterpriseIdAndUserIdOrderByCreatedAtDesc(
                enterpriseId, userId);
        }
        
        // 关联查询支付订单信息
        for (UserBusinessProcess process : processes) {
            if (process.getPayId() != null && process.getPayId() > 0) {
                Optional<PaymentOrder> orderOpt = paymentOrderRepository.findById(process.getPayId());
                if (orderOpt.isPresent()) {
                    PaymentOrder order = orderOpt.get();
                    // 支付订单信息可以通过DTO返回，这里先不处理
                }
            }
        }
        
        return processes;
    }
    
    @Override
    public Optional<UserBusinessProcess> getBusinessProcessByOrderNo(Long enterpriseId, String processOrderNo) {
        return userBusinessProcessRepository.findByProcessOrderNo(processOrderNo)
            .filter(process -> process.getEnterpriseId().equals(enterpriseId));
    }
    
    @Override
    public Map<String, Object> checkBusinessProcessStatus(Long enterpriseId, Long userId, String processOrderNo) {
        Map<String, Object> result = new HashMap<>();
        
        // 1. 查询业务流程
        Optional<UserBusinessProcess> processOpt = getBusinessProcessByOrderNo(enterpriseId, processOrderNo);
        
        if (processOpt.isEmpty()) {
            result.put("is_finished", false);
            result.put("message", "业务流程不存在");
            return result;
        }
        
        UserBusinessProcess process = processOpt.get();
        
        // 2. 验证权限
        if (!process.getUserId().equals(userId)) {
            result.put("is_finished", false);
            result.put("message", "无权访问该业务流程");
            return result;
        }
        
        // 3. 检查完成状态
        boolean isFinished = false;
        
        // 检查业务流程状态
        if (process.getStatus() != null && process.getStatus() == 1) {
            isFinished = true;
        }
        
        // 检查支付状态
        if (!isFinished && process.getPayId() != null && process.getPayId() > 0) {
            Optional<PaymentOrder> orderOpt = paymentOrderRepository.findById(process.getPayId());
            if (orderOpt.isPresent()) {
                PaymentOrder order = orderOpt.get();
                if (order.getPayStatus() != null && order.getPayStatus() == 1) {
                    isFinished = true;
                }
            }
        }
        
        result.put("isFinished", isFinished);
        result.put("status", process.getStatus());
        result.put("processOrderNo", process.getProcessOrderNo());
        result.put("serviceCode", process.getServiceCode());
        
        // 4. 特殊业务处理（根据project_code返回额外信息）
        // TODO: 根据不同的project_code返回不同的业务信息
        // 例如：注册业务完成后，可能需要返回额外的认证信息
        
        return result;
    }
    
    @Override
    @Transactional
    public boolean finishBusinessProcess(UserBusinessProcess businessProcess) {
        if (businessProcess == null || businessProcess.getId() == null) {
            return false;
        }
        
        businessProcess.setStatus(1); // 已完成
        userBusinessProcessRepository.save(businessProcess);
        
        logger.info("完成业务流程: processOrderNo={}, userId={}", 
            businessProcess.getProcessOrderNo(), businessProcess.getUserId());
        
        return true;
    }
    
    @Override
    public String generateProcessOrderNo() {
        // 格式：日期（YYYYMMDD）+ 序号（6位数字）
        // 序号需要从数据库获取，这里先使用时间戳的后6位作为临时方案
        String date = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String sequence = String.format("%06d", System.currentTimeMillis() % 1000000);
        return date + sequence;
    }
}

