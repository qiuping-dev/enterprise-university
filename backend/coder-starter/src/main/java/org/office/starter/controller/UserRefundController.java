package org.office.starter.controller;

import jakarta.persistence.criteria.Predicate;
import jakarta.servlet.http.HttpServletRequest;
import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.entity.OrderRefund;
import org.office.starter.entity.OrderRefundLog;
import org.office.starter.entity.PaymentOrder;
import org.office.starter.repository.OrderRefundLogRepository;
import org.office.starter.repository.OrderRefundRepository;
import org.office.starter.repository.PaymentOrderRepository;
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

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * 用户端 - 退款控制器
 * 提供用户发起退款申请、查看退款列表、取消退款申请功能
 */
@RestController
@RequestMapping("/v1/registration-record/refund")
public class UserRefundController {

    private static final Logger logger = LoggerFactory.getLogger(UserRefundController.class);

    private final OrderRefundRepository orderRefundRepository;
    private final OrderRefundLogRepository orderRefundLogRepository;
    private final PaymentOrderRepository paymentOrderRepository;
    private final TokenUtil tokenUtil;

    public UserRefundController(
            OrderRefundRepository orderRefundRepository,
            OrderRefundLogRepository orderRefundLogRepository,
            PaymentOrderRepository paymentOrderRepository,
            TokenUtil tokenUtil) {
        this.orderRefundRepository = orderRefundRepository;
        this.orderRefundLogRepository = orderRefundLogRepository;
        this.paymentOrderRepository = paymentOrderRepository;
        this.tokenUtil = tokenUtil;
    }

    /**
     * 我的支付订单列表
     * GET /v1/registration-record/refund/my-orders
     *
     * @param httpRequest HTTP请求对象
     * @return 当前用户的支付订单列表
     */
    @GetMapping("/my-orders")
    public ApiResponse<?> getMyPaymentOrders(HttpServletRequest httpRequest) {
        try {
            Long userId = tokenUtil.getUserId(httpRequest);

            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }

            List<PaymentOrder> orders = paymentOrderRepository
                    .findByUserIdOrderByCreatedAtDesc(userId);

            return ApiResponse.success(orders);
        } catch (Exception e) {
            logger.error("查询支付订单列表失败", e);
            return ApiResponse.error(500, "查询支付订单列表失败: " + e.getMessage());
        }
    }

    /**
     * 发起退款申请
     * POST /v1/registration-record/refund/apply
     *
     * @param request 退款申请请求
     * @param httpRequest HTTP请求对象
     * @return 申请结果
     */
    @PostMapping("/apply")
    @Transactional
    public ApiResponse<String> applyRefund(@RequestBody RefundApplyRequest request,
                                           HttpServletRequest httpRequest) {
        try {
            Long userId = tokenUtil.getUserId(httpRequest);

            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            if (request.getPaymentOrderId() == null) {
                return ApiResponse.error(400, "支付订单ID不能为空");
            }
            if (!StringUtils.hasText(request.getRemark())) {
                return ApiResponse.error(400, "退款原因不能为空");
            }

            // 查询支付订单
            Optional<PaymentOrder> orderOpt = paymentOrderRepository.findById(request.getPaymentOrderId());
            if (orderOpt.isEmpty()) {
                return ApiResponse.error(404, "支付订单不存在");
            }

            PaymentOrder order = orderOpt.get();

            // 校验订单归属：只需验证 userId，订单可能跨企业
            if (!order.getUserId().equals(userId)) {
                return ApiResponse.error(403, "无权操作该订单");
            }

            // 校验支付状态：仅已支付的订单可申请退款
            if (order.getPayStatus() == null || order.getPayStatus() != 1) {
                return ApiResponse.error(400, "该订单不是已支付状态，无法申请退款");
            }

            // 使用订单自身的 enterpriseId
            Long orderEnterpriseId = order.getEnterpriseId();

            // 防重复申请：检查是否已有申请中或已通过的退款记录
            List<OrderRefund> activeRefunds = orderRefundRepository
                    .findByEnterpriseIdAndPaymentOrderIdAndStatusIn(
                            orderEnterpriseId, request.getPaymentOrderId(), List.of(1, 2));
            if (!activeRefunds.isEmpty()) {
                return ApiResponse.error(400, "该订单已有进行中的退款申请，请勿重复提交");
            }

            // 创建退款申请
            OrderRefund refund = new OrderRefund();
            refund.setEnterpriseId(orderEnterpriseId);
            refund.setPaymentOrderId(order.getId());
            refund.setPaymentTransactionId(0L);
            refund.setUserId(userId);
            // 退款金额：支付订单金额（分转元）
            refund.setRefundPrice(BigDecimal.valueOf(order.getTotalAmt())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP));
            refund.setRefundNo("");
            refund.setStatus(1); // 申请中
            refund.setRefundStatus(0); // 未退款
            refund.setRemark(request.getRemark());
            orderRefundRepository.save(refund);

            // 记录退款日志
            saveRefundLog(orderEnterpriseId, refund.getId(), "用户发起退款申请，原因：" + request.getRemark(), userId);

            return ApiResponse.success("退款申请提交成功");
        } catch (Exception e) {
            logger.error("发起退款申请失败", e);
            return ApiResponse.error(500, "发起退款申请失败: " + e.getMessage());
        }
    }

    /**
     * 我的退款列表
     * GET /v1/registration-record/refund/list
     *
     * @param page 页码，从1开始（可选，默认1）
     * @param pageSize 每页数量（可选，默认10）
     * @param httpRequest HTTP请求对象
     * @return 退款申请列表（分页）
     */
    @GetMapping("/list")
    public ApiResponse<?> getMyRefundList(
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            HttpServletRequest httpRequest) {
        try {
            Long userId = tokenUtil.getUserId(httpRequest);

            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }

            // 用户查自己的退款记录，只按 userId 过滤
            Specification<OrderRefund> spec = (root, query, cb) -> {
                List<Predicate> predicates = new ArrayList<>();
                predicates.add(cb.equal(root.get("userId"), userId));
                predicates.add(cb.isNull(root.get("deletedAt")));
                return cb.and(predicates.toArray(new Predicate[0]));
            };

            if (page == null || page < 1) {
                page = 1;
            }
            if (pageSize == null || pageSize < 1) {
                pageSize = 10;
            }

            Pageable pageable = PageRequest.of(page - 1, pageSize, Sort.by(Sort.Direction.DESC, "createdAt"));
            Page<OrderRefund> pageResult = orderRefundRepository.findAll(spec, pageable);

            PageResponse<OrderRefund> pageResponse = new PageResponse<>(
                    pageResult.getTotalElements(),
                    page,
                    pageSize,
                    pageResult.getContent()
            );

            return ApiResponse.success(pageResponse);
        } catch (Exception e) {
            logger.error("查询退款列表失败", e);
            return ApiResponse.error(500, "查询退款列表失败: " + e.getMessage());
        }
    }

    /**
     * 取消退款申请
     * POST /v1/registration-record/refund/cancel
     *
     * @param request 取消请求
     * @param httpRequest HTTP请求对象
     * @return 取消结果
     */
    @PostMapping("/cancel")
    @Transactional
    public ApiResponse<String> cancelRefund(@RequestBody RefundCancelRequest request,
                                            HttpServletRequest httpRequest) {
        try {
            Long userId = tokenUtil.getUserId(httpRequest);

            if (userId == null) {
                return ApiResponse.error(401, "用户未登录");
            }
            if (request.getId() == null) {
                return ApiResponse.error(400, "退款订单ID不能为空");
            }

            Optional<OrderRefund> refundOpt = orderRefundRepository.findById(request.getId());
            if (refundOpt.isEmpty()) {
                return ApiResponse.error(404, "退款订单不存在");
            }

            OrderRefund refund = refundOpt.get();

            // 校验归属：只验证 userId
            if (!refund.getUserId().equals(userId)) {
                return ApiResponse.error(403, "无权操作该退款申请");
            }

            // 仅申请中的退款可以取消
            if (refund.getStatus() != 1) {
                return ApiResponse.error(400, "该退款申请不在申请中状态，无法取消");
            }

            refund.setStatus(0); // 取消
            orderRefundRepository.save(refund);

            saveRefundLog(refund.getEnterpriseId(), refund.getId(), "用户取消退款申请", userId);

            return ApiResponse.success("退款申请已取消");
        } catch (Exception e) {
            logger.error("取消退款申请失败", e);
            return ApiResponse.error(500, "取消退款申请失败: " + e.getMessage());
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
     * 退款申请请求DTO
     */
    public static class RefundApplyRequest {
        private Long paymentOrderId;
        private String remark;

        public Long getPaymentOrderId() {
            return paymentOrderId;
        }

        public void setPaymentOrderId(Long paymentOrderId) {
            this.paymentOrderId = paymentOrderId;
        }

        public String getRemark() {
            return remark;
        }

        public void setRemark(String remark) {
            this.remark = remark;
        }
    }

    /**
     * 取消退款请求DTO
     */
    public static class RefundCancelRequest {
        private Long id;

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }
    }
}
