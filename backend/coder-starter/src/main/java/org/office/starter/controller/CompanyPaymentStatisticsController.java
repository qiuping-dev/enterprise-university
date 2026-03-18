package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.repository.PaymentOrderRepository;
import org.office.starter.util.TokenUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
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
 * 企业端 - 支付统计控制器
 * 提供企业自身的支付统计与趋势分析接口
 * 参考管理端 AdminPaymentOrderController 实现，限定只查询本企业数据
 */
@RestController
@RequestMapping("/v1/company/payment-statistics")
public class CompanyPaymentStatisticsController {

    private static final Logger logger = LoggerFactory.getLogger(CompanyPaymentStatisticsController.class);

    private final PaymentOrderRepository paymentOrderRepository;
    private final TokenUtil tokenUtil;

    public CompanyPaymentStatisticsController(PaymentOrderRepository paymentOrderRepository,
                                              TokenUtil tokenUtil) {
        this.paymentOrderRepository = paymentOrderRepository;
        this.tokenUtil = tokenUtil;
    }

    /**
     * 支付统计概览
     * GET /v1/company/payment-statistics/statistics
     *
     * 返回本企业的支付统计数据：
     * - overview: 总收入、总订单数、已支付/未支付/已退款订单数、支付率
     * - summary: 昨日收入、本月收入
     * - by_channel: 按支付渠道分布（ICBC/微信/支付宝）
     * - by_project: 按项目分布
     */
    @GetMapping("/statistics")
    public ApiResponse<Map<String, Object>> getStatistics(HttpServletRequest httpRequest) {
        try {
            Long enterpriseId = tokenUtil.getEnterpriseId(httpRequest);
            if (enterpriseId == null || enterpriseId == 0) {
                return ApiResponse.error(403, "企业信息不存在，请重新登录");
            }

            LocalDateTime now = LocalDateTime.now();

            // ---- 1. 按支付状态分组统计 ----
            List<Object[]> statusRows = paymentOrderRepository.statsByStatus(enterpriseId);
            long totalOrders = 0, paidOrders = 0, unpaidOrders = 0, refundedOrders = 0;
            long paidAmt = 0, refundAmt = 0;
            for (Object[] row : statusRows) {
                int status = ((Number) row[0]).intValue();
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
            Long ydAmt = paymentOrderRepository.sumPaidAmount(enterpriseId, ydStart, ydEnd);

            // ---- 3. 本月收入 ----
            LocalDateTime monthStart = now.withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0).withNano(0);
            Long monthAmt = paymentOrderRepository.sumPaidAmount(enterpriseId, monthStart, now);

            Map<String, Object> summary = new HashMap<>();
            summary.put("yesterday_income", fenToYuan(ydAmt != null ? ydAmt : 0));
            summary.put("month_income", fenToYuan(monthAmt != null ? monthAmt : 0));

            // ---- 4. 按支付渠道分布 ----
            List<Object[]> channelRows = paymentOrderRepository.statsByChannel(enterpriseId);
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
            List<Object[]> projectRows = paymentOrderRepository.statsByProject(enterpriseId);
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
            logger.error("查询企业支付统计失败", e);
            return ApiResponse.error(500, "查询支付统计失败: " + e.getMessage());
        }
    }

    /**
     * 收入趋势分析
     * GET /v1/company/payment-statistics/trend
     *
     * @param startTime   开始时间（可选，默认30天前），格式 yyyy-MM-dd HH:mm:ss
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
            if (enterpriseId == null || enterpriseId == 0) {
                return ApiResponse.error(403, "企业信息不存在，请重新登录");
            }

            LocalDateTime now = LocalDateTime.now();
            LocalDateTime start = parseTime(startTime);
            LocalDateTime end = parseTime(endTime);
            if (start == null) {
                start = now.minusDays(30).withHour(0).withMinute(0).withSecond(0).withNano(0);
            }
            if (end == null) {
                end = now;
            }

            List<Object[]> rows = switch (granularity) {
                case "week" -> paymentOrderRepository.trendByWeek(enterpriseId, start, end);
                case "month" -> paymentOrderRepository.trendByMonth(enterpriseId, start, end);
                default -> paymentOrderRepository.trendByDay(enterpriseId, start, end);
            };

            List<Map<String, Object>> items = new ArrayList<>();
            long peakAmt = 0;
            String peakDate = "";

            for (Object[] row : rows) {
                Map<String, Object> item = new HashMap<>();
                String date;
                long count, amount;

                if ("week".equals(granularity)) {
                    date = row[1].toString();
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
            logger.error("查询企业收入趋势失败", e);
            return ApiResponse.error(500, "查询收入趋势失败: " + e.getMessage());
        }
    }

    // ---- 工具方法 ----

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
