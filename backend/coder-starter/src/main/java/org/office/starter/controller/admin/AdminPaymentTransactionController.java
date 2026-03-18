package org.office.starter.controller.admin;

import jakarta.persistence.criteria.Predicate;
import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.entity.PaymentOrder;
import org.office.starter.repository.PaymentOrderRepository;
import org.office.starter.util.TokenUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 管理后台 - 支付流水管理控制器
 *
 * 数据来源：wcu_payment_order（支付订单表）
 * 支付流水本质上就是订单的财务视角展示，直接从订单表查询，
 * 避免两张表数据不一致的问题。
 */
@RestController
@RequestMapping("/v1/admin/payment-transaction")
public class AdminPaymentTransactionController {

    private static final Logger logger = LoggerFactory.getLogger(AdminPaymentTransactionController.class);
    private static final String[] ORDER_TYPE_NAMES = {"", "ICBC工行", "微信支付", "支付宝"};

    private final PaymentOrderRepository paymentOrderRepository;
    private final TokenUtil tokenUtil;

    public AdminPaymentTransactionController(PaymentOrderRepository paymentOrderRepository,
                                             TokenUtil tokenUtil) {
        this.paymentOrderRepository = paymentOrderRepository;
        this.tokenUtil = tokenUtil;
    }

    /**
     * 支付流水列表（从订单表查询）
     * GET /v1/admin/payment-transaction/list
     *
     * @param type 类型筛选：1=收入（已支付），2=支出（已退款），不传=全部
     * @param userId 用户ID（可选）
     * @param paymentNumber 订单号模糊搜索（可选）
     * @param startTime 开始时间（可选）
     * @param endTime 结束时间（可选）
     * @param page 页码，从1开始
     * @param pageSize 每页数量
     * @param enablePagination 是否分页
     */
    @GetMapping("/list")
    public ApiResponse<?> getPaymentTransactionList(
            @RequestParam(required = false) Integer type,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String paymentNumber,
            @RequestParam(required = false) String startTime,
            @RequestParam(required = false) String endTime,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @RequestParam(required = false, defaultValue = "true") Boolean enablePagination,
            HttpServletRequest httpRequest) {
        try {
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);

            // 解析时间范围
            final LocalDateTime startDateTime = parseTime(startTime);
            final LocalDateTime endDateTime = parseTime(endTime);

            // 构建查询条件
            Specification<PaymentOrder> spec = (root, query, cb) -> {
                List<Predicate> predicates = new ArrayList<>();

                // enterpriseId条件：0=总平台管理员，查看所有机构数据；>0=机构管理员，只看本机构
                if (enterpriseId != null && enterpriseId > 0) {
                    predicates.add(cb.equal(root.get("enterpriseId"), enterpriseId));
                }

                // type 映射: 1=收入(已支付) 2=支出(已退款) 不传=全部
                if (type != null) {
                    if (type == 1) {
                        predicates.add(cb.equal(root.get("payStatus"), 1));
                    } else if (type == 2) {
                        predicates.add(cb.equal(root.get("payStatus"), 2));
                    }
                    // type==3 (豁免) 订单表无此概念，返回空
                    if (type == 3) {
                        predicates.add(cb.equal(root.get("id"), -1L));
                    }
                }

                if (userId != null) {
                    predicates.add(cb.equal(root.get("userId"), userId));
                }

                // paymentNumber 搜索订单号
                if (StringUtils.hasText(paymentNumber)) {
                    predicates.add(cb.like(root.get("outTradeNo"), "%" + paymentNumber.trim() + "%"));
                }

                if (startDateTime != null) {
                    predicates.add(cb.greaterThanOrEqualTo(root.get("createdAt"), startDateTime));
                }
                if (endDateTime != null) {
                    predicates.add(cb.lessThanOrEqualTo(root.get("createdAt"), endDateTime));
                }

                return cb.and(predicates.toArray(new Predicate[0]));
            };

            if (enablePagination != null && !enablePagination) {
                List<PaymentOrder> orders = paymentOrderRepository.findAll(spec, Sort.by(Sort.Direction.DESC, "createdAt"));
                List<Map<String, Object>> result = orders.stream().map(this::orderToFlowMap).toList();
                return ApiResponse.success(result);
            } else {
                if (page == null || page < 1) page = 1;
                if (pageSize == null || pageSize < 1) pageSize = 10;

                Pageable pageable = PageRequest.of(page - 1, pageSize, Sort.by(Sort.Direction.DESC, "createdAt"));
                Page<PaymentOrder> pageResult = paymentOrderRepository.findAll(spec, pageable);

                List<Map<String, Object>> list = pageResult.getContent().stream()
                    .map(this::orderToFlowMap).toList();

                PageResponse<Map<String, Object>> pageResponse = new PageResponse<>(
                    pageResult.getTotalElements(), page, pageSize, list
                );

                return ApiResponse.success(pageResponse);
            }
        } catch (Exception e) {
            logger.error("查询支付流水列表失败", e);
            return ApiResponse.error(500, "查询支付流水列表失败: " + e.getMessage());
        }
    }

    /**
     * 支付流水统计（从订单表查询）
     * GET /v1/admin/payment-transaction/statistics
     *
     * 前端字段：总记录数、收入笔数、支出笔数、豁免笔数
     */
    @GetMapping("/statistics")
    public ApiResponse<Map<String, Object>> getPaymentTransactionStatistics(HttpServletRequest httpRequest) {
        try {
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            boolean isPlatformAdmin = (enterpriseId == null || enterpriseId == 0);

            // 从订单表按状态分组统计
            List<Object[]> statusRows = isPlatformAdmin
                ? paymentOrderRepository.statsByStatusAll()
                : paymentOrderRepository.statsByStatus(enterpriseId);

            long totalCount = 0, incomeCount = 0, expenseCount = 0;
            long totalIncomeFen = 0, totalExpenseFen = 0;

            for (Object[] row : statusRows) {
                int status = ((Number) row[0]).intValue();
                long count = ((Number) row[1]).longValue();
                long amt = ((Number) row[2]).longValue();
                totalCount += count;
                switch (status) {
                    case 1 -> { incomeCount = count; totalIncomeFen = amt; }   // 已支付 = 收入
                    case 2 -> { expenseCount = count; totalExpenseFen = amt; }  // 已退款 = 支出
                }
            }

            BigDecimal totalIncome = fenToYuan(totalIncomeFen);
            BigDecimal totalExpense = fenToYuan(totalExpenseFen);
            BigDecimal totalFlow = totalIncome.add(totalExpense);

            // 昨日数据
            LocalDateTime now = LocalDateTime.now();
            LocalDateTime ydStart = now.minusDays(1).withHour(0).withMinute(0).withSecond(0).withNano(0);
            LocalDateTime ydEnd = now.minusDays(1).withHour(23).withMinute(59).withSecond(59);
            Long ydFen = isPlatformAdmin
                ? paymentOrderRepository.sumPaidAmountAll(ydStart, ydEnd)
                : paymentOrderRepository.sumPaidAmount(enterpriseId, ydStart, ydEnd);
            BigDecimal yesterdayIncome = fenToYuan(ydFen != null ? ydFen : 0L);

            // 本月范围
            LocalDateTime monthStart = now.withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0).withNano(0);
            LocalDateTime monthEnd = now.withDayOfMonth(now.toLocalDate().lengthOfMonth())
                .withHour(23).withMinute(59).withSecond(59);

            Map<String, Object> statistics = new HashMap<>();
            // 笔数统计（前端用这些字段）
            statistics.put("total_count", totalCount);
            statistics.put("income_count", incomeCount);
            statistics.put("expense_count", expenseCount);
            statistics.put("exempt_count", 0);
            // 金额统计（兼容旧字段名）
            statistics.put("total_income", totalIncome);
            statistics.put("total_expense", totalExpense);
            statistics.put("total_flow", totalFlow);
            statistics.put("yesterday_income", yesterdayIncome);
            statistics.put("yesterday_expense", BigDecimal.ZERO);
            statistics.put("month_start", monthStart.format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
            statistics.put("month_end", monthEnd.format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));

            return ApiResponse.success(statistics);
        } catch (Exception e) {
            logger.error("查询支付流水统计失败", e);
            return ApiResponse.error(500, "查询支付流水统计失败: " + e.getMessage());
        }
    }

    // ---- 工具方法 ----

    /**
     * 将 PaymentOrder 转换为流水展示格式（匹配前端字段）
     */
    private Map<String, Object> orderToFlowMap(PaymentOrder order) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", order.getId());
        map.put("paymentNumber", order.getOutTradeNo());               // 流水号 = 订单号
        map.put("userId", order.getUserId());
        map.put("enterpriseId", order.getEnterpriseId());

        // 类型：payStatus 1=已支付→收入(1), 2=已退款→支出(2), 0=未支付→未支付(0)
        int type = 0;
        String typeName = "未支付";
        if (order.getPayStatus() != null) {
            switch (order.getPayStatus()) {
                case 1 -> { type = 1; typeName = "收入"; }
                case 2 -> { type = 2; typeName = "支出"; }
            }
        }
        map.put("type", type);
        map.put("typeName", typeName);

        // 金额：分转元
        BigDecimal amount = fenToYuan(order.getTotalAmt() != null ? order.getTotalAmt() : 0L);
        map.put("fee", amount);
        map.put("putAmount", amount);

        // 支付方式
        int orderType = order.getOrderType() != null ? order.getOrderType() : 0;
        map.put("payType", orderType);
        map.put("payTypeName", orderType > 0 && orderType < ORDER_TYPE_NAMES.length
            ? ORDER_TYPE_NAMES[orderType] : "未知");

        // 时间
        map.put("createtime", order.getCreatedAt());
        map.put("paytime", order.getPayTime());

        // 附加信息
        map.put("projectId", order.getProjectId());
        map.put("processId", order.getProcessId());
        map.put("orderId", order.getId());
        map.put("remark", order.getRemark());

        return map;
    }

    private LocalDateTime parseTime(String str) {
        if (str != null && !str.trim().isEmpty()) {
            try {
                return LocalDateTime.parse(str, DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
            } catch (Exception e) { /* fall through */ }
        }
        return null;
    }

    private BigDecimal fenToYuan(long fen) {
        return BigDecimal.valueOf(fen).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
    }

}
