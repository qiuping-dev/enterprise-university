package org.office.starter.util;

import org.office.starter.entity.CurrencyRates;
import org.office.starter.repository.CurrencyRatesRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Optional;

/**
 * 货币汇率转换工具类
 * 提供统一的货币转换功能，支持不同币种之间的金额转换
 * 
 * 使用方式：
 * <pre>
 * // 方式1：通过币种代码转换
 * BigDecimal result = CurrencyConverter.convert(
 *     amount, "CNY", "USD", currencyRatesRepository);
 * 
 * // 方式2：通过币种ID转换
 * BigDecimal result = CurrencyConverter.convertByCurrencyId(
 *     amount, sourceCurrencyId, targetCurrencyId, currencyRatesRepository);
 * 
 * // 方式3：通过CurrencyRates对象转换
 * BigDecimal result = CurrencyConverter.convert(
 *     amount, sourceCurrency, targetCurrency);
 * </pre>
 * 
 * @author system
 * @date 2025-01
 */
public class CurrencyConverter {
    
    private static final Logger logger = LoggerFactory.getLogger(CurrencyConverter.class);
    
    /**
     * 默认精度（小数位数）
     */
    private static final int DEFAULT_SCALE = 2;
    
    /**
     * 默认舍入模式
     */
    private static final RoundingMode DEFAULT_ROUNDING_MODE = RoundingMode.HALF_UP;
    
    /**
     * 通过币种代码转换货币金额
     * 
     * @param amount 源金额
     * @param sourceCurrencyCode 源币种代码（如：CNY、USD）
     * @param targetCurrencyCode 目标币种代码（如：CNY、USD）
     * @param currencyRatesRepository 汇率Repository
     * @return 转换后的金额
     * @throws IllegalArgumentException 如果币种代码无效或汇率不存在
     */
    public static BigDecimal convert(
            BigDecimal amount,
            String sourceCurrencyCode,
            String targetCurrencyCode,
            CurrencyRatesRepository currencyRatesRepository) {
        
        if (amount == null) {
            throw new IllegalArgumentException("金额不能为空");
        }
        
        if (sourceCurrencyCode == null || sourceCurrencyCode.trim().isEmpty()) {
            throw new IllegalArgumentException("源币种代码不能为空");
        }
        
        if (targetCurrencyCode == null || targetCurrencyCode.trim().isEmpty()) {
            throw new IllegalArgumentException("目标币种代码不能为空");
        }
        
        // 如果源币种和目标币种相同，直接返回
        if (sourceCurrencyCode.trim().equalsIgnoreCase(targetCurrencyCode.trim())) {
            return amount.setScale(DEFAULT_SCALE, DEFAULT_ROUNDING_MODE);
        }
        
        // 查询源币种汇率
        Optional<CurrencyRates> sourceCurrencyOpt = currencyRatesRepository
            .findByCurrencyCodeAndStatus(sourceCurrencyCode.trim().toUpperCase(), 1);
        
        if (sourceCurrencyOpt.isEmpty()) {
            throw new IllegalArgumentException("源币种汇率不存在或未启用: " + sourceCurrencyCode);
        }
        
        // 查询目标币种汇率
        Optional<CurrencyRates> targetCurrencyOpt = currencyRatesRepository
            .findByCurrencyCodeAndStatus(targetCurrencyCode.trim().toUpperCase(), 1);
        
        if (targetCurrencyOpt.isEmpty()) {
            throw new IllegalArgumentException("目标币种汇率不存在或未启用: " + targetCurrencyCode);
        }
        
        CurrencyRates sourceCurrency = sourceCurrencyOpt.get();
        CurrencyRates targetCurrency = targetCurrencyOpt.get();
        
        return convert(amount, sourceCurrency, targetCurrency);
    }
    
    /**
     * 通过币种ID转换货币金额
     * 
     * @param amount 源金额
     * @param sourceCurrencyId 源币种ID
     * @param targetCurrencyId 目标币种ID
     * @param currencyRatesRepository 汇率Repository
     * @return 转换后的金额
     * @throws IllegalArgumentException 如果币种ID无效或汇率不存在
     */
    public static BigDecimal convertByCurrencyId(
            BigDecimal amount,
            Long sourceCurrencyId,
            Long targetCurrencyId,
            CurrencyRatesRepository currencyRatesRepository) {
        
        if (amount == null) {
            throw new IllegalArgumentException("金额不能为空");
        }
        
        if (sourceCurrencyId == null || sourceCurrencyId <= 0) {
            throw new IllegalArgumentException("源币种ID无效: " + sourceCurrencyId);
        }
        
        if (targetCurrencyId == null || targetCurrencyId <= 0) {
            throw new IllegalArgumentException("目标币种ID无效: " + targetCurrencyId);
        }
        
        // 如果源币种和目标币种相同，直接返回
        if (sourceCurrencyId.equals(targetCurrencyId)) {
            return amount.setScale(DEFAULT_SCALE, DEFAULT_ROUNDING_MODE);
        }
        
        // 查询源币种汇率
        Optional<CurrencyRates> sourceCurrencyOpt = currencyRatesRepository.findById(sourceCurrencyId);
        
        if (sourceCurrencyOpt.isEmpty()) {
            throw new IllegalArgumentException("源币种汇率不存在: ID=" + sourceCurrencyId);
        }
        
        CurrencyRates sourceCurrency = sourceCurrencyOpt.get();
        if (sourceCurrency.getStatus() == null || sourceCurrency.getStatus() != 1) {
            throw new IllegalArgumentException("源币种汇率未启用: ID=" + sourceCurrencyId);
        }
        
        // 查询目标币种汇率
        Optional<CurrencyRates> targetCurrencyOpt = currencyRatesRepository.findById(targetCurrencyId);
        
        if (targetCurrencyOpt.isEmpty()) {
            throw new IllegalArgumentException("目标币种汇率不存在: ID=" + targetCurrencyId);
        }
        
        CurrencyRates targetCurrency = targetCurrencyOpt.get();
        if (targetCurrency.getStatus() == null || targetCurrency.getStatus() != 1) {
            throw new IllegalArgumentException("目标币种汇率未启用: ID=" + targetCurrencyId);
        }
        
        return convert(amount, sourceCurrency, targetCurrency);
    }
    
    /**
     * 通过CurrencyRates对象转换货币金额
     * 
     * @param amount 源金额
     * @param sourceCurrency 源币种汇率对象
     * @param targetCurrency 目标币种汇率对象
     * @return 转换后的金额
     * @throws IllegalArgumentException 如果参数无效
     */
    public static BigDecimal convert(
            BigDecimal amount,
            CurrencyRates sourceCurrency,
            CurrencyRates targetCurrency) {
        
        if (amount == null) {
            throw new IllegalArgumentException("金额不能为空");
        }
        
        if (sourceCurrency == null) {
            throw new IllegalArgumentException("源币种汇率对象不能为空");
        }
        
        if (targetCurrency == null) {
            throw new IllegalArgumentException("目标币种汇率对象不能为空");
        }
        
        // 如果源币种和目标币种相同，直接返回
        if (sourceCurrency.getId() != null && targetCurrency.getId() != null 
            && sourceCurrency.getId().equals(targetCurrency.getId())) {
            return amount.setScale(DEFAULT_SCALE, DEFAULT_ROUNDING_MODE);
        }
        
        // 获取汇率值
        BigDecimal sourceRate = sourceCurrency.getRate();
        BigDecimal targetRate = targetCurrency.getRate();
        
        if (sourceRate == null || sourceRate.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("源币种汇率无效: " + sourceCurrency.getCurrencyCode());
        }
        
        if (targetRate == null || targetRate.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("目标币种汇率无效: " + targetCurrency.getCurrencyCode());
        }
        
        // 转换公式：目标金额 = 源金额 * (源货币汇率 / 目标货币汇率)
        // 因为汇率是相对于基础货币的，所以：
        // - 源金额（基础货币）= 源金额（源货币） * 源货币汇率
        // - 目标金额（目标货币）= 源金额（基础货币） / 目标货币汇率
        // - 合并：目标金额 = 源金额 * (源货币汇率 / 目标货币汇率)
        BigDecimal result = amount.multiply(sourceRate).divide(targetRate, DEFAULT_SCALE + 2, DEFAULT_ROUNDING_MODE);
        
        // 最终结果保留2位小数
        return result.setScale(DEFAULT_SCALE, DEFAULT_ROUNDING_MODE);
    }
    
    /**
     * 通过币种代码转换货币金额（自定义精度）
     * 
     * @param amount 源金额
     * @param sourceCurrencyCode 源币种代码
     * @param targetCurrencyCode 目标币种代码
     * @param currencyRatesRepository 汇率Repository
     * @param scale 精度（小数位数）
     * @return 转换后的金额
     */
    public static BigDecimal convert(
            BigDecimal amount,
            String sourceCurrencyCode,
            String targetCurrencyCode,
            CurrencyRatesRepository currencyRatesRepository,
            int scale) {
        
        BigDecimal result = convert(amount, sourceCurrencyCode, targetCurrencyCode, currencyRatesRepository);
        return result.setScale(scale, DEFAULT_ROUNDING_MODE);
    }
    
    /**
     * 通过币种代码转换货币金额（自定义精度和舍入模式）
     * 
     * @param amount 源金额
     * @param sourceCurrencyCode 源币种代码
     * @param targetCurrencyCode 目标币种代码
     * @param currencyRatesRepository 汇率Repository
     * @param scale 精度（小数位数）
     * @param roundingMode 舍入模式
     * @return 转换后的金额
     */
    public static BigDecimal convert(
            BigDecimal amount,
            String sourceCurrencyCode,
            String targetCurrencyCode,
            CurrencyRatesRepository currencyRatesRepository,
            int scale,
            RoundingMode roundingMode) {
        
        if (amount == null) {
            throw new IllegalArgumentException("金额不能为空");
        }
        
        if (sourceCurrencyCode == null || sourceCurrencyCode.trim().isEmpty()) {
            throw new IllegalArgumentException("源币种代码不能为空");
        }
        
        if (targetCurrencyCode == null || targetCurrencyCode.trim().isEmpty()) {
            throw new IllegalArgumentException("目标币种代码不能为空");
        }
        
        // 如果源币种和目标币种相同，直接返回
        if (sourceCurrencyCode.trim().equalsIgnoreCase(targetCurrencyCode.trim())) {
            return amount.setScale(scale, roundingMode);
        }
        
        // 查询源币种汇率
        Optional<CurrencyRates> sourceCurrencyOpt = currencyRatesRepository
            .findByCurrencyCodeAndStatus(sourceCurrencyCode.trim().toUpperCase(), 1);
        
        if (sourceCurrencyOpt.isEmpty()) {
            throw new IllegalArgumentException("源币种汇率不存在或未启用: " + sourceCurrencyCode);
        }
        
        // 查询目标币种汇率
        Optional<CurrencyRates> targetCurrencyOpt = currencyRatesRepository
            .findByCurrencyCodeAndStatus(targetCurrencyCode.trim().toUpperCase(), 1);
        
        if (targetCurrencyOpt.isEmpty()) {
            throw new IllegalArgumentException("目标币种汇率不存在或未启用: " + targetCurrencyCode);
        }
        
        CurrencyRates sourceCurrency = sourceCurrencyOpt.get();
        CurrencyRates targetCurrency = targetCurrencyOpt.get();
        
        // 获取汇率值
        BigDecimal sourceRate = sourceCurrency.getRate();
        BigDecimal targetRate = targetCurrency.getRate();
        
        if (sourceRate == null || sourceRate.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("源币种汇率无效: " + sourceCurrencyCode);
        }
        
        if (targetRate == null || targetRate.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("目标币种汇率无效: " + targetCurrencyCode);
        }
        
        // 转换公式：目标金额 = 源金额 * (源货币汇率 / 目标货币汇率)
        BigDecimal result = amount.multiply(sourceRate).divide(targetRate, scale + 2, roundingMode);
        
        // 最终结果保留指定精度
        return result.setScale(scale, roundingMode);
    }
}

