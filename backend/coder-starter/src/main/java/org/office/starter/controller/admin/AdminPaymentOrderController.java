package org.office.starter.controller.admin;

import jakarta.persistence.criteria.Predicate;
import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.entity.Enterprise;
import org.office.starter.entity.PaymentOrder;
import org.office.starter.repository.EnterpriseRepository;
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
import jakarta.servlet.http.HttpServletResponse;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.office.starter.util.ExcelExportUtil;

/**
 * 管理后台 - 支付订单管理控制器
 */
@RestController
@RequestMapping("/v1/admin/payment-order")
public class AdminPaymentOrderController {
    
    private static final Logger logger = LoggerFactory.getLogger(AdminPaymentOrderController.class);
    
    private final PaymentOrderRepository paymentOrderRepository;
    private final EnterpriseRepository enterpriseRepository;
    private final TokenUtil tokenUtil;

    public AdminPaymentOrderController(PaymentOrderRepository paymentOrderRepository,
                                       EnterpriseRepository enterpriseRepository,
                                       TokenUtil tokenUtil) {
        this.paymentOrderRepository = paymentOrderRepository;
        this.enterpriseRepository = enterpriseRepository;
        this.tokenUtil = tokenUtil;
    }
    
    /**
     * 支付订单列表查询（支持分页）
     * GET /v1/admin/payment-order/list
     * 
     * @param orderType 订单类型，1=ICBC，2=微信，3=支付宝（可选）
     * @param payStatus 支付状态，0=未支付，1=已支付，2=已退款（可选）
     * @param userId 用户ID（可选）
     * @param outTradeNo 商户订单号模糊搜索（可选）
     * @param thirdPartyOrderId 第三方订单号模糊搜索（可选）
     * @param merchantId 商户ID模糊搜索（可选）
     * @param appId 应用ID模糊搜索（可选）
     * @param page 页码，从1开始（可选，默认1）
     * @param pageSize 每页数量（可选，默认10）
     * @param enablePagination 是否启用分页（可选，默认true）
     * @param httpRequest HTTP请求对象
     * @return 支付订单列表（分页模式返回PageResponse，非分页模式返回List）
     */
    @GetMapping("/list")
    public ApiResponse<?> getPaymentOrderList(
            @RequestParam(required = false) Integer orderType,
            @RequestParam(required = false) Integer payStatus,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String outTradeNo,
            @RequestParam(required = false) String thirdPartyOrderId,
            @RequestParam(required = false) String merchantId,
            @RequestParam(required = false) String appId,
            @RequestParam(required = false) Long filterEnterpriseId,
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @RequestParam(required = false, defaultValue = "true") Boolean enablePagination,
            HttpServletRequest httpRequest) {
        try {
            // 从token中获取enterpriseId
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            boolean isPlatformAdmin = (enterpriseId == null || enterpriseId == 0);

            // 使用Specification动态构建查询条件
            Specification<PaymentOrder> spec = (root, query, cb) -> {
                List<Predicate> predicates = new ArrayList<>();

                if (isPlatformAdmin) {
                    // 总平台管理员：支持按企业筛选
                    if (filterEnterpriseId != null) {
                        predicates.add(cb.equal(root.get("enterpriseId"), filterEnterpriseId));
                    }
                } else {
                    // 机构管理员：只看本机构
                    predicates.add(cb.equal(root.get("enterpriseId"), enterpriseId));
                }

                if (orderType != null) {
                    predicates.add(cb.equal(root.get("orderType"), orderType));
                }
                if (payStatus != null) {
                    predicates.add(cb.equal(root.get("payStatus"), payStatus));
                }
                if (userId != null) {
                    predicates.add(cb.equal(root.get("userId"), userId));
                }
                if (StringUtils.hasText(outTradeNo)) {
                    predicates.add(cb.like(root.get("outTradeNo"), "%" + outTradeNo.trim() + "%"));
                }
                if (StringUtils.hasText(thirdPartyOrderId)) {
                    predicates.add(cb.like(root.get("thirdPartyOrderId"), "%" + thirdPartyOrderId.trim() + "%"));
                }
                if (StringUtils.hasText(merchantId)) {
                    predicates.add(cb.like(root.get("merchantId"), "%" + merchantId.trim() + "%"));
                }
                if (StringUtils.hasText(appId)) {
                    predicates.add(cb.like(root.get("appId"), "%" + appId.trim() + "%"));
                }

                return cb.and(predicates.toArray(new Predicate[0]));
            };

            // 根据enablePagination参数决定是否分页
            if (enablePagination != null && !enablePagination) {
                List<PaymentOrder> orders = paymentOrderRepository.findAll(spec, Sort.by(Sort.Direction.DESC, "createdAt"));
                Map<String, String> allNameMap = buildEnterpriseNameMap(orders);
                List<Map<String, Object>> result = orders.stream().map(order -> {
                    Map<String, Object> map = orderToMap(order);
                    Long eid = order.getEnterpriseId();
                    map.put("enterpriseName", (eid == null || eid == 0) ? "总后台" : allNameMap.getOrDefault(String.valueOf(eid), "未知企业"));
                    return map;
                }).toList();
                return ApiResponse.success(result);
            } else {
                if (page == null || page < 1) page = 1;
                if (pageSize == null || pageSize < 1) pageSize = 10;

                Pageable pageable = PageRequest.of(page - 1, pageSize, Sort.by(Sort.Direction.DESC, "createdAt"));
                Page<PaymentOrder> pageResult = paymentOrderRepository.findAll(spec, pageable);

                // 批量查询企业名称（PaymentOrder.enterpriseId 对应 Enterprise.enterpriseId 业务字段）
                List<PaymentOrder> content = pageResult.getContent();
                Map<String, String> nameMap = buildEnterpriseNameMap(content);

                List<Map<String, Object>> list = content.stream().map(order -> {
                    Map<String, Object> map = orderToMap(order);
                    Long eid = order.getEnterpriseId();
                    if (eid == null || eid == 0) {
                        map.put("enterpriseName", "总后台");
                    } else {
                        map.put("enterpriseName", nameMap.getOrDefault(String.valueOf(eid), "未知企业"));
                    }
                    return map;
                }).toList();

                PageResponse<Map<String, Object>> pageResponse = new PageResponse<>(
                    pageResult.getTotalElements(), page, pageSize, list
                );
                return ApiResponse.success(pageResponse);
            }
        } catch (Exception e) {
            logger.error("查询支付订单列表失败", e);
            return ApiResponse.error(500, "查询支付订单列表失败: " + e.getMessage());
        }
    }

    /**
     * 获取企业简易列表（用于下拉筛选）
     * GET /v1/admin/payment-order/enterprise-options
     */
    @GetMapping("/enterprise-options")
    public ApiResponse<List<Map<String, Object>>> getEnterpriseOptions(HttpServletRequest httpRequest) {
        try {
            List<Map<String, Object>> options = new ArrayList<>();

            // 添加"总后台"选项
            Map<String, Object> platformOption = new HashMap<>();
            platformOption.put("id", 0);
            platformOption.put("name", "总后台");
            options.add(platformOption);

            // 查询所有企业（id 使用业务 enterpriseId，与 PaymentOrder.enterpriseId 对应）
            List<Enterprise> enterprises = enterpriseRepository.findAll();
            for (Enterprise e : enterprises) {
                // 只添加 enterpriseId 为数字的企业（PaymentOrder.enterpriseId 是 Long 类型）
                try {
                    long eid = Long.parseLong(e.getEnterpriseId());
                    Map<String, Object> item = new HashMap<>();
                    item.put("id", eid);
                    item.put("name", e.getName());
                    options.add(item);
                } catch (NumberFormatException ignored) {
                    // 跳过非数字 enterpriseId（如 LOCAL-59）
                }
            }

            return ApiResponse.success(options);
        } catch (Exception e) {
            logger.error("查询企业列表失败", e);
            return ApiResponse.error(500, "查询企业列表失败: " + e.getMessage());
        }
    }

    /**
     * 支付统计（基于订单表）
     * GET /v1/admin/payment-order/statistics
     *
     * @param startTime 开始时间（可选，默认当月1日）
     * @param endTime   结束时间（可选，默认当前时间）
     */
    @GetMapping("/statistics")
    public ApiResponse<Map<String, Object>> getStatistics(
            @RequestParam(required = false) String startTime,
            @RequestParam(required = false) String endTime,
            HttpServletRequest httpRequest) {
        try {
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            boolean isPlatformAdmin = (enterpriseId == null || enterpriseId == 0);
            LocalDateTime now = LocalDateTime.now();

            // ---- 1. 按支付状态分组统计 ----
            List<Object[]> statusRows = isPlatformAdmin
                ? paymentOrderRepository.statsByStatusAll()
                : paymentOrderRepository.statsByStatus(enterpriseId);
            long totalOrders = 0, paidOrders = 0, unpaidOrders = 0, refundedOrders = 0;
            long paidAmt = 0, refundAmt = 0;
            for (Object[] row : statusRows) {
                Integer status = ((Number) row[0]).intValue();
                long count = ((Number) row[1]).longValue();
                long amt = ((Number) row[2]).longValue();
                totalOrders += count;
                switch (status) {
                    case 0 -> unpaidOrders = count;
                    case 1 -> { paidOrders = count; paidAmt = amt; }
                    case 2 -> { refundedOrders = count; refundAmt = amt; }
                }
            }

            Map<String, Object> overview = new HashMap<>();
            overview.put("total_income", fenToYuan(paidAmt));
            overview.put("total_orders", totalOrders);
            overview.put("paid_orders", paidOrders);
            overview.put("unpaid_orders", unpaidOrders);
            overview.put("refunded_orders", refundedOrders);
            overview.put("paid_amount", fenToYuan(paidAmt));
            overview.put("refund_amount", fenToYuan(refundAmt));
            overview.put("pay_rate", totalOrders > 0
                ? BigDecimal.valueOf(paidOrders * 100.0 / totalOrders)
                    .setScale(1, RoundingMode.HALF_UP) : BigDecimal.ZERO);

            // ---- 2. 昨日收入 ----
            LocalDateTime ydStart = now.minusDays(1).withHour(0).withMinute(0).withSecond(0).withNano(0);
            LocalDateTime ydEnd = now.minusDays(1).withHour(23).withMinute(59).withSecond(59);
            Long ydAmt = isPlatformAdmin
                ? paymentOrderRepository.sumPaidAmountAll(ydStart, ydEnd)
                : paymentOrderRepository.sumPaidAmount(enterpriseId, ydStart, ydEnd);

            // ---- 3. 本月收入 ----
            LocalDateTime monthStart = now.withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0).withNano(0);
            Long monthAmt = isPlatformAdmin
                ? paymentOrderRepository.sumPaidAmountAll(monthStart, now)
                : paymentOrderRepository.sumPaidAmount(enterpriseId, monthStart, now);

            Map<String, Object> summary = new HashMap<>();
            summary.put("yesterday_income", fenToYuan(ydAmt != null ? ydAmt : 0));
            summary.put("month_income", fenToYuan(monthAmt != null ? monthAmt : 0));

            // ---- 4. 按支付渠道分布 ----
            List<Object[]> channelRows = isPlatformAdmin
                ? paymentOrderRepository.statsByChannelAll()
                : paymentOrderRepository.statsByChannel(enterpriseId);
            String[] channelNames = {"", "ICBC工行", "微信支付", "支付宝"};
            List<Map<String, Object>> byChannel = new ArrayList<>();
            for (Object[] row : channelRows) {
                int ch = ((Number) row[0]).intValue();
                Map<String, Object> item = new HashMap<>();
                item.put("channel", ch);
                item.put("channel_name", ch > 0 && ch < channelNames.length ? channelNames[ch] : "未知");
                item.put("count", ((Number) row[1]).longValue());
                item.put("amount", fenToYuan(((Number) row[2]).longValue()));
                byChannel.add(item);
            }

            // ---- 5. 按项目分布 ----
            List<Object[]> projectRows = isPlatformAdmin
                ? paymentOrderRepository.statsByProjectAll()
                : paymentOrderRepository.statsByProject(enterpriseId);
            List<Map<String, Object>> byProject = new ArrayList<>();
            for (Object[] row : projectRows) {
                Map<String, Object> item = new HashMap<>();
                item.put("project_id", row[0]);
                item.put("project_name", row[1] != null ? row[1] : "未关联项目");
                item.put("count", ((Number) row[2]).longValue());
                item.put("amount", fenToYuan(((Number) row[3]).longValue()));
                byProject.add(item);
            }

            // ---- 组装结果 ----
            Map<String, Object> result = new HashMap<>();
            result.put("overview", overview);
            result.put("summary", summary);
            result.put("by_channel", byChannel);
            result.put("by_project", byProject);

            return ApiResponse.success(result);
        } catch (Exception e) {
            logger.error("查询支付统计失败", e);
            return ApiResponse.error(500, "查询支付统计失败: " + e.getMessage());
        }
    }

    /**
     * 收入趋势
     * GET /v1/admin/payment-order/trend
     *
     * @param startTime   开始时间（可选，默认30天前）
     * @param endTime     结束时间（可选，默认当前时间）
     * @param granularity 粒度：day（默认）、week、month
     */
    @GetMapping("/trend")
    public ApiResponse<Map<String, Object>> getTrend(
            @RequestParam(required = false) String startTime,
            @RequestParam(required = false) String endTime,
            @RequestParam(required = false, defaultValue = "day") String granularity,
            HttpServletRequest httpRequest) {
        try {
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            boolean isPlatformAdmin = (enterpriseId == null || enterpriseId == 0);
            LocalDateTime now = LocalDateTime.now();
            LocalDateTime start = parseTime(startTime);
            LocalDateTime end = parseTime(endTime);
            if (start == null) {
                start = now.minusDays(30).withHour(0).withMinute(0).withSecond(0).withNano(0);
            }
            if (end == null) {
                end = now;
            }

            List<Object[]> rows;
            if (isPlatformAdmin) {
                rows = switch (granularity) {
                    case "week" -> paymentOrderRepository.trendByWeekAll(start, end);
                    case "month" -> paymentOrderRepository.trendByMonthAll(start, end);
                    default -> paymentOrderRepository.trendByDayAll(start, end);
                };
            } else {
                rows = switch (granularity) {
                    case "week" -> paymentOrderRepository.trendByWeek(enterpriseId, start, end);
                    case "month" -> paymentOrderRepository.trendByMonth(enterpriseId, start, end);
                    default -> paymentOrderRepository.trendByDay(enterpriseId, start, end);
                };
            }

            List<Map<String, Object>> items = new ArrayList<>();
            long peakAmt = 0;
            String peakDate = "";

            for (Object[] row : rows) {
                Map<String, Object> item = new HashMap<>();
                String date;
                long count, amount;

                if ("week".equals(granularity)) {
                    date = row[1].toString(); // week_start
                    count = ((Number) row[2]).longValue();
                    amount = ((Number) row[3]).longValue();
                } else {
                    date = row[0].toString();
                    count = ((Number) row[1]).longValue();
                    amount = ((Number) row[2]).longValue();
                }

                item.put("date", date);
                item.put("count", count);
                item.put("amount", fenToYuan(amount));
                items.add(item);

                if (amount > peakAmt) {
                    peakAmt = amount;
                    peakDate = date;
                }
            }

            Map<String, Object> result = new HashMap<>();
            result.put("granularity", granularity);
            result.put("items", items);
            result.put("peak_date", peakDate);
            result.put("peak_amount", fenToYuan(peakAmt));

            return ApiResponse.success(result);
        } catch (Exception e) {
            logger.error("查询趋势失败", e);
            return ApiResponse.error(500, "查询趋势失败: " + e.getMessage());
        }
    }

    /**
     * 导出支付订单Excel
     * GET /v1/admin/payment-order/export
     * 支持与列表查询相同的筛选条件
     */
    @GetMapping("/export")
    public void exportPaymentOrders(
            @RequestParam(required = false) Integer orderType,
            @RequestParam(required = false) Integer payStatus,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String outTradeNo,
            @RequestParam(required = false) String thirdPartyOrderId,
            @RequestParam(required = false) String merchantId,
            @RequestParam(required = false) String appId,
            @RequestParam(required = false) Long filterEnterpriseId,
            HttpServletRequest httpRequest,
            HttpServletResponse response) {
        try {
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            boolean isPlatformAdmin = (enterpriseId == null || enterpriseId == 0);

            Specification<PaymentOrder> spec = (root, query, cb) -> {
                List<Predicate> predicates = new ArrayList<>();
                if (isPlatformAdmin) {
                    if (filterEnterpriseId != null) {
                        predicates.add(cb.equal(root.get("enterpriseId"), filterEnterpriseId));
                    }
                } else {
                    predicates.add(cb.equal(root.get("enterpriseId"), enterpriseId));
                }
                if (orderType != null) predicates.add(cb.equal(root.get("orderType"), orderType));
                if (payStatus != null) predicates.add(cb.equal(root.get("payStatus"), payStatus));
                if (userId != null) predicates.add(cb.equal(root.get("userId"), userId));
                if (StringUtils.hasText(outTradeNo)) predicates.add(cb.like(root.get("outTradeNo"), "%" + outTradeNo.trim() + "%"));
                if (StringUtils.hasText(thirdPartyOrderId)) predicates.add(cb.like(root.get("thirdPartyOrderId"), "%" + thirdPartyOrderId.trim() + "%"));
                if (StringUtils.hasText(merchantId)) predicates.add(cb.like(root.get("merchantId"), "%" + merchantId.trim() + "%"));
                if (StringUtils.hasText(appId)) predicates.add(cb.like(root.get("appId"), "%" + appId.trim() + "%"));
                return cb.and(predicates.toArray(new Predicate[0]));
            };

            List<PaymentOrder> orders = paymentOrderRepository.findAll(spec, Sort.by(Sort.Direction.DESC, "createdAt"));
            Map<String, String> nameMap = buildEnterpriseNameMap(orders);

            String[] orderTypeNames = {"", "ICBC工行", "微信支付", "支付宝"};
            String[] payStatusNames = {"未支付", "已支付", "已退款"};

            String[] headers = {"ID", "企业名称", "商户订单号", "第三方订单号", "订单类型", "金额(元)", "支付状态", "用户ID", "商户ID", "应用ID", "备注", "支付时间", "创建时间"};
            List<Object[]> rows = new ArrayList<>();
            for (PaymentOrder order : orders) {
                Long eid = order.getEnterpriseId();
                String eName = (eid == null || eid == 0) ? "总后台" : nameMap.getOrDefault(String.valueOf(eid), "未知企业");
                int ot = order.getOrderType() != null ? order.getOrderType() : 0;
                int ps = order.getPayStatus() != null ? order.getPayStatus() : 0;

                rows.add(new Object[]{
                    order.getId(),
                    eName,
                    order.getOutTradeNo(),
                    order.getThirdPartyOrderId(),
                    ot > 0 && ot < orderTypeNames.length ? orderTypeNames[ot] : "未知",
                    fenToYuan(order.getTotalAmt() != null ? order.getTotalAmt() : 0L),
                    ps >= 0 && ps < payStatusNames.length ? payStatusNames[ps] : "未知",
                    order.getUserId(),
                    order.getMerchantId(),
                    order.getAppId(),
                    order.getRemark(),
                    order.getPayTime(),
                    order.getCreatedAt()
                });
            }

            String fileName = "支付订单_" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss"));
            ExcelExportUtil.export(response, fileName, "支付订单", headers, rows);
        } catch (Exception e) {
            logger.error("导出支付订单失败", e);
            response.setStatus(500);
        }
    }

    // ---- 工具方法 ----

    /**
     * 批量查询企业名称（PaymentOrder.enterpriseId 对应 Enterprise.enterpriseId 业务字段）
     * @return Map<enterpriseId字符串, 企业名称>
     */
    private Map<String, String> buildEnterpriseNameMap(List<PaymentOrder> orders) {
        List<String> bizEids = orders.stream()
            .map(PaymentOrder::getEnterpriseId)
            .filter(eid -> eid != null && eid > 0)
            .distinct()
            .map(String::valueOf)
            .toList();

        Map<String, String> nameMap = new HashMap<>();
        if (!bizEids.isEmpty()) {
            enterpriseRepository.findByEnterpriseIdIn(bizEids)
                .forEach(e -> nameMap.put(e.getEnterpriseId(), e.getName()));
        }
        return nameMap;
    }

    /**
     * 将 PaymentOrder 转换为 Map（保留所有原始字段 + 可扩展）
     */
    private Map<String, Object> orderToMap(PaymentOrder order) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", order.getId());
        map.put("enterpriseId", order.getEnterpriseId());
        map.put("orderType", order.getOrderType());
        map.put("merchantId", order.getMerchantId());
        map.put("appId", order.getAppId());
        map.put("userId", order.getUserId());
        map.put("outTradeNo", order.getOutTradeNo());
        map.put("thirdPartyOrderId", order.getThirdPartyOrderId());
        map.put("totalAmt", order.getTotalAmt());
        map.put("attach", order.getAttach());
        map.put("remark", order.getRemark());
        map.put("processId", order.getProcessId());
        map.put("projectId", order.getProjectId());
        map.put("mergeProjectId", order.getMergeProjectId());
        map.put("payStatus", order.getPayStatus());
        map.put("payTime", order.getPayTime());
        map.put("createdAt", order.getCreatedAt());
        map.put("updatedAt", order.getUpdatedAt());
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

