package org.office.starter.service.impl;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import org.office.starter.entity.*;
import org.office.starter.repository.*;
import org.office.starter.service.PaymentOrderService;
import org.office.starter.service.payment.gateway.PaymentGatewayFactory;
import org.office.starter.util.CurrencyConverter;
import org.office.starter.util.PaymentUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * 支付订单服务实现类
 */
@Service
public class PaymentOrderServiceImpl implements PaymentOrderService {
    
    private static final Logger logger = LoggerFactory.getLogger(PaymentOrderServiceImpl.class);
    private static final ObjectMapper objectMapper = new ObjectMapper();
    
    private final ServiceFeeConfigRepository serviceFeeConfigRepository;
    private final UserBusinessProcessRepository userBusinessProcessRepository;
    private final PaymentOrderRepository paymentOrderRepository;
    private final PaymentMainRepository paymentMainRepository;
    private final CurrencyRatesRepository currencyRatesRepository;
    private final PaymentGatewayFactory paymentGatewayFactory;
    private final ApplicationEventPublisher eventPublisher;
    
    public PaymentOrderServiceImpl(
            ServiceFeeConfigRepository serviceFeeConfigRepository,
            UserBusinessProcessRepository userBusinessProcessRepository,
            PaymentOrderRepository paymentOrderRepository,
            PaymentMainRepository paymentMainRepository,
            CurrencyRatesRepository currencyRatesRepository,
            PaymentGatewayFactory paymentGatewayFactory,
            ApplicationEventPublisher eventPublisher) {
        this.serviceFeeConfigRepository = serviceFeeConfigRepository;
        this.userBusinessProcessRepository = userBusinessProcessRepository;
        this.paymentOrderRepository = paymentOrderRepository;
        this.paymentMainRepository = paymentMainRepository;
        this.currencyRatesRepository = currencyRatesRepository;
        this.paymentGatewayFactory = paymentGatewayFactory;
        this.eventPublisher = eventPublisher;
    }
    
    @Override
    @Transactional
    public Map<String, Object> generatePayQRCode(Long enterpriseId, Long userId, String projectCode, 
                                                 Integer orderType, HttpServletRequest request) {
        // 1. 参数验证
        if (projectCode == null || projectCode.trim().isEmpty()) {
            throw new IllegalArgumentException("项目代码不能为空");
        }
        
        if (orderType == null) {
            orderType = 1; // 默认ICBC
        }
        
        if (orderType < 1 || orderType > 3) {
            throw new IllegalArgumentException("订单类型无效: " + orderType);
        }
        
        // 2. 项目配置验证（projectCode全局唯一，直接根据code查询）
        Optional<ServiceFeeConfig> configOpt = serviceFeeConfigRepository.findByCodeAndStatus(projectCode, 1);
        
        if (configOpt.isEmpty()) {
            throw new IllegalArgumentException("项目配置不存在或未启用: " + projectCode);
        }
        
        ServiceFeeConfig config = configOpt.get();
        
        // 项目配置有效性校验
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
        if (config.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("项目价格必须大于0");
        }
        
        // 3. 业务流程检查
        Optional<UserBusinessProcess> processOpt = userBusinessProcessRepository
            .findByEnterpriseIdAndUserIdAndServiceCodeAndStatus(enterpriseId, userId, projectCode, 0);
        
        if (processOpt.isEmpty()) {
            throw new IllegalArgumentException("业务流程不存在或状态不正确");
        }
        
        UserBusinessProcess process = processOpt.get();
        
        // 4. 基于工行接口的特殊性，每次请求都需要创建新的工行支付单来输出支付二维码
        // 注意：旧的未支付订单会保留在数据库中，但不会被使用
        // 业务流程的pay_id会被更新为最新的订单ID
        logger.info("创建新的支付订单: enterpriseId={}, userId={}, projectCode={}, orderType={}, processId={}", 
            enterpriseId, userId, projectCode, orderType, process.getId());
        
        // 5. 使用 PaymentUtils 统一创建支付订单
        PaymentUtils.PaymentRequest paymentRequest = new PaymentUtils.PaymentRequest();
        paymentRequest.setEnterpriseId(enterpriseId);
        paymentRequest.setUserId(userId);
        paymentRequest.setServiceCode(projectCode);
        paymentRequest.setOrderType(orderType);
        paymentRequest.setProcessId(process.getId());  // 关联业务流程
        paymentRequest.setMergeProjectId(config.getMergeProjectId());  // 传递捆绑项目ID
        
        // 调用 PaymentUtils 创建支付订单（使用 PaymentGatewayFactory）
        PaymentUtils.PaymentResponse paymentResponse = PaymentUtils.createPayment(
            paymentRequest,
            paymentGatewayFactory,
            paymentOrderRepository,
            paymentMainRepository,
            serviceFeeConfigRepository,
            currencyRatesRepository,
            request
        );
        
        if (!paymentResponse.isSuccess()) {
            throw new RuntimeException("创建支付订单失败: " + paymentResponse.getErrorMessage());
        }
        
        // 更新业务流程的pay_id
        process.setPayId(paymentResponse.getOrderId());
        userBusinessProcessRepository.save(process);
        
        // 查询订单获取支付金额
        Optional<PaymentOrder> orderOpt = paymentOrderRepository.findById(paymentResponse.getOrderId());
        BigDecimal payPrice = null;
        if (orderOpt.isPresent()) {
            PaymentOrder order = orderOpt.get();
            // 将分转换为元
            payPrice = new BigDecimal(order.getTotalAmt()).divide(new BigDecimal("100"), 2, java.math.RoundingMode.HALF_UP);
        } else {
            // 如果订单不存在，从配置计算（考虑汇率转换）
            BigDecimal amount = config.getPrice();
            if (config.getCurrencyId() != null && config.getCurrencyId() > 0 
                && config.getSetCurrencyId() != null && config.getSetCurrencyId() > 0
                && !config.getCurrencyId().equals(config.getSetCurrencyId())) {
                // 需要进行汇率转换
                try {
                    amount = CurrencyConverter.convertByCurrencyId(
                        config.getPrice(),
                        config.getCurrencyId(),
                        config.getSetCurrencyId(),
                        currencyRatesRepository
                    );
                } catch (Exception e) {
                    logger.warn("汇率转换失败，使用原金额: {}", e.getMessage());
                }
            }
            payPrice = amount;
        }
        
        // 构建返回结果
        Map<String, Object> result = buildResponse(process, config, paymentResponse.getOutTradeNo(),
            paymentResponse.getQrcode(), paymentResponse.getMsgId(), paymentResponse.getOrderId(), payPrice);
        
        logger.info("生成支付二维码成功: outTradeNo={}, userId={}, serviceCode={}", 
            paymentResponse.getOutTradeNo(), userId, process.getServiceCode());
        
        return result;
    }
    
    @Override
    @Transactional
    public boolean handlePaymentCallback(Long enterpriseId, Map<String, Object> callbackData) {
        try {
            // 1. 获取商户订单号
            String outTradeNo = (String) callbackData.get("out_trade_no");
            if (outTradeNo == null || outTradeNo.isEmpty()) {
                logger.error("支付回调：商户订单号为空");
                return false;
            }
            
            // 2. 使用 PaymentUtils 工具类处理支付回调
            PaymentUtils.OrderStatusUpdateResult result = PaymentUtils.handlePaymentCallback(
                enterpriseId, outTradeNo, callbackData, paymentOrderRepository);
            
            // 3. 处理结果
            if (result.isOrderNotFound()) {
                // 订单不存在，返回true避免重复回调
                return true;
            }
            
            if (result.isAlreadyPaid()) {
                // 订单已支付，返回true避免重复回调
                return true;
            }
            
            if (!result.isSuccess()) {
                // 处理失败
                logger.error("支付回调处理失败: outTradeNo={}, error={}", outTradeNo, result.getErrorMessage());
                return false;
            }
            
            // 4. 保存订单（PaymentUtils已更新订单对象，这里只需要保存）
            PaymentOrder order = result.getOrder();
            paymentOrderRepository.save(order);
            
            // 5. 触发支付完成事件
            eventPublisher.publishEvent(new org.office.starter.event.PaymentCompletedEvent(
                this, order.getId(), order.getTotalAmt()));
            
            logger.info("支付回调处理成功: outTradeNo={}, orderId={}, payStatus={}", 
                outTradeNo, order.getId(), order.getPayStatus());
            
            return true;
        } catch (Exception e) {
            logger.error("支付回调处理失败", e);
            return false;
        }
    }
    
    @Override
    public Optional<PaymentOrder> getPaymentOrderByOutTradeNo(Long enterpriseId, String outTradeNo) {
        return paymentOrderRepository.findByEnterpriseIdAndOutTradeNo(enterpriseId, outTradeNo);
    }
    
    @Override
    public Optional<PaymentOrder> getPaymentOrderByOutTradeNo(String outTradeNo) {
        return paymentOrderRepository.findByOutTradeNo(outTradeNo);
    }
    
    @Override
    public Optional<PaymentOrder> getPaymentOrderByProcessId(Long enterpriseId, Long processId) {
        return paymentOrderRepository.findByEnterpriseIdAndProcessId(enterpriseId, processId);
    }
    
    /**
     * 解析extra_data JSON字符串
     */
    private Map<String, Object> parseExtraData(String extraDataJson) {
        if (extraDataJson == null || extraDataJson.trim().isEmpty()) {
            return new HashMap<>();
        }
        
        try {
            return objectMapper.readValue(extraDataJson, new TypeReference<Map<String, Object>>() {});
        } catch (Exception e) {
            logger.warn("解析extra_data失败", e);
            return new HashMap<>();
        }
    }
    
    /**
     * 构建返回结果
     */
    private Map<String, Object> buildResponse(UserBusinessProcess process, ServiceFeeConfig config,
                                             String outTradeNo, Object qrcode, Object msgId, Long orderId, BigDecimal payPrice) {
        Map<String, Object> result = new HashMap<>();
        
        // 业务流程信息
        Map<String, Object> processInfo = new HashMap<>();
        processInfo.put("process_order_no", process.getProcessOrderNo());
        processInfo.put("service_code", process.getServiceCode());
        processInfo.put("service_remark", process.getServiceRemark());
        processInfo.put("status", process.getStatus());
        processInfo.put("created_at", process.getCreatedAt());
        result.put("process_info", processInfo);
        
        // 业务配置信息
        Map<String, Object> configInfo = new HashMap<>();
        configInfo.put("title", config.getTitle());
        configInfo.put("code", config.getCode());
        configInfo.put("price", config.getPrice());
        configInfo.put("remark", config.getRemark());
        
        // 查询币种信息
        Optional<CurrencyRates> currencyOpt = currencyRatesRepository.findById(config.getCurrencyId());
        Optional<CurrencyRates> payCurrencyOpt = currencyRatesRepository.findById(config.getSetCurrencyId());
        
        if (currencyOpt.isPresent()) {
            CurrencyRates currency = currencyOpt.get();
            Map<String, Object> currencyInfo = new HashMap<>();
            currencyInfo.put("currency", currency.getCurrency());
            currencyInfo.put("currency_code", currency.getCurrencyCode());
            configInfo.put("currency", currencyInfo);
        }
        
        String payCurrencyCode = null;
        String payCurrency = null;
        if (payCurrencyOpt.isPresent()) {
            CurrencyRates payCurrencyObj = payCurrencyOpt.get();
            Map<String, Object> payCurrencyInfo = new HashMap<>();
            payCurrencyInfo.put("currency", payCurrencyObj.getCurrency());
            payCurrencyInfo.put("currency_code", payCurrencyObj.getCurrencyCode());
            configInfo.put("pay_currency", payCurrencyInfo);
            payCurrencyCode = payCurrencyObj.getCurrencyCode();
            payCurrency = payCurrencyObj.getCurrency();
        }
        
        result.put("config_info", configInfo);
        
        // 支付信息
        Map<String, Object> payInfo = new HashMap<>();
        payInfo.put("qrcode", qrcode);
        payInfo.put("out_trade_no", outTradeNo);
        payInfo.put("msg_id", msgId != null ? msgId : "");
        payInfo.put("order_id", orderId);
        // 添加货币信息和支付金额
        if (payCurrencyCode != null) {
            payInfo.put("currency_code", payCurrencyCode);
        }
        if (payCurrency != null) {
            payInfo.put("currency", payCurrency);
        }
        if (payPrice != null) {
            payInfo.put("pay_price", payPrice);
        }
        result.put("pay_info", payInfo);
        
        return result;
    }
}

