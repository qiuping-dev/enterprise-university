package org.office.starter.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import org.office.starter.entity.IcbcOrder;
import org.office.starter.repository.IcbcOrderRepository;
import org.office.starter.service.icbc.IcbcService;
import org.office.starter.util.PaymentUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.BufferedReader;
import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/**
 * ICBC 支付控制器
 * 
 * @author system
 * @date 2025-01
 */
@RestController
@RequestMapping("/v1/icbc")
public class IcbcController {
    
    private static final Logger logger = LoggerFactory.getLogger(IcbcController.class);
    private static final ObjectMapper objectMapper = new ObjectMapper();
    
    @Autowired
    private IcbcService icbcService;
    
    @Autowired
    private IcbcOrderRepository icbcOrderRepository;
    
    /**
     * 生成支付二维码
     * 
     * @param token 用户token（可选）
     * @param request HTTP请求对象
     * @return 二维码信息
     */
    @PostMapping("/native")
    public ResponseEntity<Map<String, Object>> registerPayQRCode(
            @RequestParam(required = false) String token,
            HttpServletRequest request) {
        try {
            // TODO: JWT 验证逻辑，获取userId
            Long userId = getUserIdFromToken(token);
            if (userId == null) {
                return ResponseEntity.badRequest().body(createErrorResponse("用户未登录"));
            }
            
            // TODO: 从配置或环境变量获取费用
            Long total = Long.parseLong(System.getenv().getOrDefault("WECHAT_FEE", "0")) * 100;
            if (total == 0) {
                total = 100L; // 默认1元，用于测试
            }
            
            String outTradeNo = icbcService.generateOutTradeNo(userId, "");
            
            // 固定使用生产环境域名（不包含端口号）
            String domain = PaymentUtils.PAYMENT_NOTIFY_DOMAIN;
            String notifyUrl = domain + request.getContextPath() + "/v1/icbc/notify";
            
            Map<String, Object> result = icbcService.generatePayQRcode(
                outTradeNo, total, notifyUrl, request
            );
            
            if (result != null && Integer.parseInt(result.get("return_code").toString()) == 0) {
                // 创建订单
                IcbcOrder order = new IcbcOrder();
                order.setMerId(icbcService.getMerId());
                order.setAppId(icbcService.getAppId());
                order.setUserId(userId);
                order.setOutTradeNo(outTradeNo);
                order.setTotalAmt(total);
                order.setPayStatus(0); // 未支付
                icbcOrderRepository.save(order);
                
                // 返回二维码信息
                Map<String, Object> response = new HashMap<>();
                response.put("qrcode", result.get("qrcode"));
                response.put("out_trade_no", outTradeNo);
                response.put("msg_id", result.get("msg_id"));
                return ResponseEntity.ok(response);
            }
            
            return ResponseEntity.badRequest().body(createErrorResponse("生成二维码失败"));
        } catch (Exception e) {
            logger.error("Failed to generate QR code", e);
            return ResponseEntity.badRequest().body(createErrorResponse("系统错误：" + e.getMessage()));
        }
    }
    
    /**
     * 支付回调接口
     * ICBC支付网关会调用此接口通知支付结果
     * 
     * @param request HTTP请求对象
     * @return 成功返回"success"，失败返回"fail"
     */
    @PostMapping("/notify")
    public ResponseEntity<String> notify(HttpServletRequest request) {
        try {
            // 读取请求体（URL编码的查询字符串）
            String queryString = readRequestBody(request);
            
            // 解析参数
            Map<String, String> params = parseQueryString(queryString);
            String bizContentStr = params.get("biz_content");
            
            if (bizContentStr == null || bizContentStr.isEmpty()) {
                logger.error("ICBC notify: biz_content is empty");
                return ResponseEntity.ok("fail");
            }
            
            // 解析JSON
            Map<String, Object> responseBizContent = parseJson(bizContentStr);
            
            if (responseBizContent != null && 
                Integer.parseInt(responseBizContent.get("return_code").toString()) == 0) {
                
                // 获取商户订单号
                String outTradeNo = (String) responseBizContent.get("out_trade_no");
                if (outTradeNo == null || outTradeNo.isEmpty()) {
                    logger.error("ICBC notify: out_trade_no is empty");
                    return ResponseEntity.ok("fail");
                }
                
                // 查询订单
                Optional<IcbcOrder> orderOpt = icbcOrderRepository.findByOutTradeNo(outTradeNo);
                if (orderOpt.isEmpty()) {
                    logger.error("ICBC notify: order not found, out_trade_no={}", outTradeNo);
                    return ResponseEntity.ok("fail");
                }
                
                IcbcOrder order = orderOpt.get();
                
                // 如果订单已支付，直接返回成功（避免重复处理）
                if (order.getPayStatus() != null && order.getPayStatus() == 1) {
                    logger.info("ICBC notify: order already paid, out_trade_no={}", outTradeNo);
                    return ResponseEntity.ok("success");
                }
                
                // 更新订单状态
                order.setPayStatus(1); // 已支付
                order.setOrderId((String) responseBizContent.get("order_id"));
                
                // 解析支付时间
                String payTimeStr = (String) responseBizContent.get("pay_time");
                if (payTimeStr != null && !payTimeStr.isEmpty()) {
                    try {
                        LocalDateTime payTime = LocalDateTime.parse(
                            payTimeStr, 
                            DateTimeFormatter.ofPattern("yyyyMMddHHmmss")
                        );
                        order.setPayTime(payTime);
                    } catch (Exception e) {
                        logger.warn("Failed to parse pay_time: {}", payTimeStr, e);
                        order.setPayTime(LocalDateTime.now());
                    }
                } else {
                    order.setPayTime(LocalDateTime.now());
                }
                
                icbcOrderRepository.save(order);
                
                // TODO: 触发支付完成事件，处理后续业务逻辑
                // eventPublisher.publishEvent(new PaymentCompletedEvent(order.getId()));
                
                logger.info("ICBC notify: payment success, out_trade_no={}", outTradeNo);
                return ResponseEntity.ok("success");
            }
            
            logger.error("ICBC notify: return_code is not 0, response={}", responseBizContent);
            return ResponseEntity.ok("fail");
        } catch (Exception e) {
            logger.error("ICBC notify error", e);
            return ResponseEntity.ok("fail");
        }
    }
    
    /**
     * 读取请求体内容
     */
    private String readRequestBody(HttpServletRequest request) throws IOException {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader reader = request.getReader()) {
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
        }
        return sb.toString();
    }
    
    /**
     * 解析查询字符串
     */
    private Map<String, String> parseQueryString(String queryString) {
        Map<String, String> params = new HashMap<>();
        if (queryString == null || queryString.isEmpty()) {
            return params;
        }
        
        // URL解码
        try {
            queryString = java.net.URLDecoder.decode(queryString, "UTF-8");
        } catch (Exception e) {
            logger.warn("Failed to decode query string", e);
        }
        
        // 解析参数
        String[] pairs = queryString.split("&");
        for (String pair : pairs) {
            String[] keyValue = pair.split("=", 2);
            if (keyValue.length == 2) {
                params.put(keyValue[0], keyValue[1]);
            }
        }
        
        return params;
    }
    
    /**
     * 解析JSON字符串
     */
    private Map<String, Object> parseJson(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<Map<String, Object>>() {});
        } catch (Exception e) {
            logger.error("Failed to parse JSON", e);
            return null;
        }
    }
    
    /**
     * 从token获取用户ID（需要根据实际JWT实现）
     */
    private Long getUserIdFromToken(String token) {
        // TODO: 实现JWT解析逻辑
        // 这里需要根据实际的token验证逻辑来实现
        if (token == null || token.isEmpty()) {
            return null;
        }
        // 临时返回1，实际应该解析token获取userId
        return 1L;
    }
    
    /**
     * 创建错误响应
     */
    private Map<String, Object> createErrorResponse(String message) {
        Map<String, Object> response = new HashMap<>();
        response.put("error", message);
        return response;
    }
}

