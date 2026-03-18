package org.office.starter.controller.admin;

import jakarta.persistence.criteria.Predicate;
import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.entity.OrderRefund;
import org.office.starter.entity.OrderRefundLog;
import org.office.starter.entity.PaymentOrder;
import org.office.starter.repository.OrderRefundLogRepository;
import org.office.starter.repository.OrderRefundRepository;
import org.office.starter.repository.PaymentOrderRepository;
import org.office.starter.service.icbc.IcbcService;
import org.office.starter.util.TokenUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * 管理后台 - 退款管理控制器
 */
@RestController
@RequestMapping("/v1/admin/order-refund")
public class AdminOrderRefundController {
    
    private static final Logger logger = LoggerFactory.getLogger(AdminOrderRefundController.class);
    
    private final OrderRefundRepository orderRefundRepository;
    private final OrderRefundLogRepository orderRefundLogRepository;
    private final PaymentOrderRepository paymentOrderRepository;
    private final IcbcService icbcService;
    private final TokenUtil tokenUtil;

    public AdminOrderRefundController(
            OrderRefundRepository orderRefundRepository,
            OrderRefundLogRepository orderRefundLogRepository,
            PaymentOrderRepository paymentOrderRepository,
            IcbcService icbcService,
            TokenUtil tokenUtil) {
        this.orderRefundRepository = orderRefundRepository;
        this.orderRefundLogRepository = orderRefundLogRepository;
        this.paymentOrderRepository = paymentOrderRepository;
        this.icbcService = icbcService;
        this.tokenUtil = tokenUtil;
    }
    
    /**
     * 退款申请列表查询（支持分页）
     * GET /v1/admin/order-refund/list
     * 
     * @param status 申请状态，0=取消，1=申请中，2=通过，3=拒绝（可选）
     * @param refundStatus 退款状态，0=未退款，1=成功，2=失败（可选）
     * @param userId 用户ID（可选）
     * @param refundNo 退款单号模糊搜索（可选）
     * @param remark 申请备注模糊搜索（可选）
     * @param page 页码，从1开始（可选，默认1）
     * @param pageSize 每页数量（可选，默认10）
     * @param enablePagination 是否启用分页（可选，默认true）
     * @param httpRequest HTTP请求对象
     * @return 退款申请列表（分页模式返回PageResponse，非分页模式返回List）
     */
    @GetMapping("/list")
    public ApiResponse<?> getOrderRefundList(
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) Integer refundStatus,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String refundNo,
            @RequestParam(required = false) String remark,
            @RequestParam(name = "enterpriseId", required = false) Long enterpriseIdParam,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @RequestParam(required = false, defaultValue = "true") Boolean enablePagination,
            HttpServletRequest httpRequest) {
        try {
            // 从token中获取enterpriseId
            Long enterpriseIdFromToken = tokenUtil.getEnterpriseId(httpRequest);

            // 使用Specification动态构建查询条件
            Specification<OrderRefund> spec = (root, query, cb) -> {
                List<Predicate> predicates = new ArrayList<>();

                // enterpriseId条件：总平台(0)可查所有（支持按企业筛选），普通机构只查本机构
                if (enterpriseIdFromToken != null && enterpriseIdFromToken != 0) {
                    predicates.add(cb.equal(root.get("enterpriseId"), enterpriseIdFromToken));
                } else if (enterpriseIdParam != null) {
                    predicates.add(cb.equal(root.get("enterpriseId"), enterpriseIdParam));
                }
                
                // status精确匹配条件
                if (status != null) {
                    predicates.add(cb.equal(root.get("status"), status));
                }
                
                // refundStatus精确匹配条件
                if (refundStatus != null) {
                    predicates.add(cb.equal(root.get("refundStatus"), refundStatus));
                }
                
                // userId精确匹配条件
                if (userId != null) {
                    predicates.add(cb.equal(root.get("userId"), userId));
                }
                
                // refundNo模糊搜索条件
                if (StringUtils.hasText(refundNo)) {
                    predicates.add(cb.like(root.get("refundNo"), "%" + refundNo.trim() + "%"));
                }
                
                // remark模糊搜索条件
                if (StringUtils.hasText(remark)) {
                    predicates.add(cb.like(root.get("remark"), "%" + remark.trim() + "%"));
                }
                
                // 软删除过滤：只查询未删除的记录
                predicates.add(cb.isNull(root.get("deletedAt")));
                
                return cb.and(predicates.toArray(new Predicate[0]));
            };
            
            // 根据enablePagination参数决定是否分页
            if (enablePagination != null && !enablePagination) {
                // 不分页模式：返回所有匹配的记录（按创建时间倒序）
                List<OrderRefund> refunds = orderRefundRepository.findAll(spec, Sort.by(Sort.Direction.DESC, "createdAt"));
                return ApiResponse.success(refunds);
            } else {
                // 分页模式：返回分页结果
                // 参数校验和默认值处理
                if (page == null || page < 1) {
                    page = 1;
                }
                if (pageSize == null || pageSize < 1) {
                    pageSize = 10;
                }
                
                // 创建分页请求，page从0开始，按创建时间倒序
                Pageable pageable = PageRequest.of(page - 1, pageSize, Sort.by(Sort.Direction.DESC, "createdAt"));
                Page<OrderRefund> pageResult = orderRefundRepository.findAll(spec, pageable);
                
                PageResponse<OrderRefund> pageResponse = new PageResponse<>(
                    pageResult.getTotalElements(),
                    page,
                    pageSize,
                    pageResult.getContent()
                );
                
                return ApiResponse.success(pageResponse);
            }
        } catch (Exception e) {
            logger.error("查询退款申请列表失败", e);
            return ApiResponse.error(500, "查询退款申请列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 退款审核
     * POST /v1/admin/order-refund/review
     * 
     * @param request 审核请求
     * @param httpRequest HTTP请求对象
     * @return 审核结果
     */
    @PostMapping("/review")
    @Transactional
    public ApiResponse<String> reviewOrderRefund(
            @RequestBody ReviewRefundRequest request,
            HttpServletRequest httpRequest) {
        try {
            // 从token中获取enterpriseId和管理员ID
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            Long adminUserId = tokenUtil.getAdminUserId(httpRequest);
            
            if (request.getId() == null) {
                return ApiResponse.error(400, "退款订单ID不能为空");
            }
            
            if (request.getStatus() == null || (request.getStatus() != 2 && request.getStatus() != 3)) {
                return ApiResponse.error(400, "审核状态无效，应为2（通过）或3（拒绝）");
            }
            
            // 查询退款订单
            Optional<OrderRefund> refundOpt = orderRefundRepository.findById(request.getId());
            if (refundOpt.isEmpty()) {
                return ApiResponse.error(404, "退款订单不存在");
            }
            
            OrderRefund refund = refundOpt.get();
            
            // 验证机构ID：总平台(0)可操作所有，普通机构只能操作本机构
            if (enterpriseId != null && enterpriseId != 0
                    && !refund.getEnterpriseId().equals(enterpriseId)) {
                return ApiResponse.error(403, "无权访问该退款订单");
            }

            // 检查退款状态
            if (refund.getRefundStatus() != null && refund.getRefundStatus() == 1) {
                return ApiResponse.error(400, "该退款订单已退款成功，不允许重复退款");
            }

            // 检查申请状态：仅待审核的申请可以审核
            if (refund.getStatus() != 1) {
                return ApiResponse.error(400, "该退款申请不在待审核状态，无法审核");
            }

            // 更新审核状态
            refund.setStatus(request.getStatus());
            refund.setReviewComments(request.getReviewComments());
            refund.setReviewUserId(adminUserId);
            refund.setReviewTime(LocalDateTime.now());

            // 如果审核通过，执行退款
            if (request.getStatus() == 2) {
                // 查询支付订单
                Optional<PaymentOrder> orderOpt = paymentOrderRepository.findById(refund.getPaymentOrderId());
                if (orderOpt.isEmpty()) {
                    return ApiResponse.error(404, "支付订单不存在");
                }

                PaymentOrder order = orderOpt.get();

                // 根据订单类型调用不同的退款接口
                if (order.getOrderType() != null && order.getOrderType() == 1) {
                    // ICBC退款
                    String refundNo = generateRefundNo();
                    refund.setRefundNo(refundNo);

                    // 调用ICBC退款接口
                    String rejectAmtYuan = refund.getRefundPrice().toPlainString();
                    Map<String, Object> refundResult = icbcService.returnQRcodeScanned(
                            order.getOutTradeNo(),
                            order.getThirdPartyOrderId(),
                            refundNo,
                            rejectAmtYuan,
                            httpRequest
                    );

                    if (refundResult != null) {
                        int returnCode = -1;
                        Object returnCodeObj = refundResult.get("return_code");
                        if (returnCodeObj != null) {
                            try {
                                returnCode = Integer.parseInt(returnCodeObj.toString());
                            } catch (NumberFormatException ignored) {}
                        }

                        if (returnCode == 0) {
                            // 退款成功
                            refund.setRefundStatus(1);
                            refund.setRefundTime(LocalDateTime.now());
                            order.setPayStatus(2);
                            paymentOrderRepository.save(order);
                            saveRefundLog(enterpriseId, refund.getId(), "管理员审核通过，退款成功", adminUserId);
                        } else {
                            // ICBC返回错误
                            refund.setRefundStatus(2);
                            logger.error("ICBC退款失败: refundNo={}, return_code={}, return_msg={}",
                                    refundNo, returnCode, refundResult.get("return_msg"));
                            saveRefundLog(enterpriseId, refund.getId(),
                                    "管理员审核通过，退款失败: " + refundResult.get("return_msg"), adminUserId);
                        }
                    } else {
                        // ICBC调用异常
                        refund.setRefundStatus(2);
                        logger.error("ICBC退款调用异常，返回null: refundNo={}", refundNo);
                        saveRefundLog(enterpriseId, refund.getId(), "管理员审核通过，退款调用异常", adminUserId);
                    }
                } else {
                    return ApiResponse.error(400, "暂不支持该支付方式的退款");
                }
            } else {
                // 审核拒绝
                refund.setRefundStatus(0);
                saveRefundLog(enterpriseId, refund.getId(),
                        "管理员审核拒绝" + (request.getReviewComments() != null ? "，原因：" + request.getReviewComments() : ""),
                        adminUserId);
            }
            
            orderRefundRepository.save(refund);
            
            return ApiResponse.success("审核成功");
        } catch (Exception e) {
            logger.error("退款审核失败", e);
            return ApiResponse.error(500, "退款审核失败: " + e.getMessage());
        }
    }
    
    /**
     * 生成退款单号
     */
    private String generateRefundNo() {
        // 格式：RF + 日期（YYYYMMDD）+ 序号（6位数字）
        String date = LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("yyyyMMdd"));
        String sequence = String.format("%06d", System.currentTimeMillis() % 1000000);
        return "RF" + date + sequence;
    }
    
    /**
     * 退款详情（含操作日志）
     * GET /v1/admin/order-refund/detail/{id}
     */
    @GetMapping("/detail/{id}")
    public ApiResponse<?> getOrderRefundDetail(@PathVariable Long id, HttpServletRequest httpRequest) {
        try {
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);

            Optional<OrderRefund> refundOpt = orderRefundRepository.findById(id);
            if (refundOpt.isEmpty()) {
                return ApiResponse.error(404, "退款订单不存在");
            }

            OrderRefund refund = refundOpt.get();
            // 总平台(0)可查所有，普通机构只能查本机构
            if (enterpriseId != null && enterpriseId != 0
                    && !refund.getEnterpriseId().equals(enterpriseId)) {
                return ApiResponse.error(403, "无权访问该退款订单");
            }

            List<OrderRefundLog> logs = orderRefundLogRepository
                    .findByOrderRefundIdOrderByCreatedAtDesc(id);

            Map<String, Object> result = new HashMap<>();
            result.put("refund", refund);
            result.put("logs", logs);

            return ApiResponse.success(result);
        } catch (Exception e) {
            logger.error("查询退款详情失败", e);
            return ApiResponse.error(500, "查询退款详情失败: " + e.getMessage());
        }
    }

    /**
     * 记录退款操作日志
     */
    private void saveRefundLog(Long enterpriseId, Long orderRefundId, String content, Long operatorId) {
        OrderRefundLog log = new OrderRefundLog();
        log.setEnterpriseId(enterpriseId);
        log.setOrderRefundId(orderRefundId);
        log.setContent(content);
        log.setOperatorId(operatorId);
        orderRefundLogRepository.save(log);
    }

    /**
     * 退款审核请求DTO
     */
    public static class ReviewRefundRequest {
        private Long id;
        private Integer status; // 2=通过，3=拒绝
        private String reviewComments;
        
        public Long getId() {
            return id;
        }
        
        public void setId(Long id) {
            this.id = id;
        }
        
        public Integer getStatus() {
            return status;
        }
        
        public void setStatus(Integer status) {
            this.status = status;
        }
        
        public String getReviewComments() {
            return reviewComments;
        }
        
        public void setReviewComments(String reviewComments) {
            this.reviewComments = reviewComments;
        }
    }
}

