package org.office.starter.controller;

import jakarta.persistence.criteria.Predicate;
import jakarta.servlet.http.HttpServletRequest;
import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.entity.OrderRefund;
import org.office.starter.entity.OrderRefundLog;
import org.office.starter.repository.OrderRefundLogRepository;
import org.office.starter.repository.OrderRefundRepository;
import org.office.starter.util.TokenUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * 企业端 - 退款查看控制器
 * 提供企业查看本企业退款列表和退款详情功能（只读）
 */
@RestController
@RequestMapping("/v1/company/order-refund")
public class CompanyOrderRefundController {

    private static final Logger logger = LoggerFactory.getLogger(CompanyOrderRefundController.class);

    private final OrderRefundRepository orderRefundRepository;
    private final OrderRefundLogRepository orderRefundLogRepository;
    private final TokenUtil tokenUtil;

    public CompanyOrderRefundController(
            OrderRefundRepository orderRefundRepository,
            OrderRefundLogRepository orderRefundLogRepository,
            TokenUtil tokenUtil) {
        this.orderRefundRepository = orderRefundRepository;
        this.orderRefundLogRepository = orderRefundLogRepository;
        this.tokenUtil = tokenUtil;
    }

    /**
     * 本企业退款列表查询（支持分页）
     * GET /v1/company/order-refund/list
     *
     * @param status 申请状态，0=取消，1=申请中，2=通过，3=拒绝（可选）
     * @param refundStatus 退款状态，0=未退款，1=成功，2=失败（可选）
     * @param userId 用户ID（可选）
     * @param page 页码，从1开始（可选，默认1）
     * @param pageSize 每页数量（可选，默认10）
     * @param httpRequest HTTP请求对象
     * @return 退款申请列表（分页）
     */
    @GetMapping("/list")
    public ApiResponse<?> getCompanyRefundList(
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) Integer refundStatus,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            HttpServletRequest httpRequest) {
        try {
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            if (enterpriseId == null || enterpriseId == 0) {
                return ApiResponse.error(403, "企业信息不存在，请重新登录");
            }

            Specification<OrderRefund> spec = (root, query, cb) -> {
                List<Predicate> predicates = new ArrayList<>();

                // 企业端只能查看本企业数据
                predicates.add(cb.equal(root.get("enterpriseId"), enterpriseId));

                if (status != null) {
                    predicates.add(cb.equal(root.get("status"), status));
                }
                if (refundStatus != null) {
                    predicates.add(cb.equal(root.get("refundStatus"), refundStatus));
                }
                if (userId != null) {
                    predicates.add(cb.equal(root.get("userId"), userId));
                }

                // 软删除过滤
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
            logger.error("查询企业退款列表失败", e);
            return ApiResponse.error(500, "查询企业退款列表失败: " + e.getMessage());
        }
    }

    /**
     * 退款详情（含操作日志）
     * GET /v1/company/order-refund/detail/{id}
     *
     * @param id 退款订单ID
     * @param httpRequest HTTP请求对象
     * @return 退款详情及操作日志
     */
    @GetMapping("/detail/{id}")
    public ApiResponse<?> getRefundDetail(@PathVariable Long id, HttpServletRequest httpRequest) {
        try {
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            if (enterpriseId == null || enterpriseId == 0) {
                return ApiResponse.error(403, "企业信息不存在，请重新登录");
            }

            Optional<OrderRefund> refundOpt = orderRefundRepository.findById(id);
            if (refundOpt.isEmpty()) {
                return ApiResponse.error(404, "退款订单不存在");
            }

            OrderRefund refund = refundOpt.get();
            if (!refund.getEnterpriseId().equals(enterpriseId)) {
                return ApiResponse.error(403, "无权访问该退款订单");
            }

            List<OrderRefundLog> logs = orderRefundLogRepository
                    .findByEnterpriseIdAndOrderRefundIdOrderByCreatedAtDesc(enterpriseId, id);

            Map<String, Object> result = new HashMap<>();
            result.put("refund", refund);
            result.put("logs", logs);

            return ApiResponse.success(result);
        } catch (Exception e) {
            logger.error("查询退款详情失败", e);
            return ApiResponse.error(500, "查询退款详情失败: " + e.getMessage());
        }
    }
}
