package org.office.starter.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import org.office.starter.dto.SendCodeRequest;
import org.office.starter.dto.VerifyCodeRequest;
import org.office.starter.service.CountryCodeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.lang.reflect.Field;

/**
 * 手机号验证器（根据国家代码动态验证）
 */
@Component
public class PhoneNumberValidator implements ConstraintValidator<PhoneNumber, Object> {

    private static CountryCodeService countryCodeService;

    @Autowired
    public void setCountryCodeService(CountryCodeService countryCodeService) {
        PhoneNumberValidator.countryCodeService = countryCodeService;
    }

    @Override
    public void initialize(PhoneNumber constraintAnnotation) {
    }

    @Override
    public boolean isValid(Object value, ConstraintValidatorContext context) {
        if (value == null) {
            return true; // 由@NotBlank处理空值
        }

        try {
            String countryCode = null;
            String phone = null;

            // 获取countryCode和phone字段
            Field countryCodeField = null;
            Field phoneField = null;

            if (value instanceof SendCodeRequest || 
                value instanceof VerifyCodeRequest ||
                value.getClass().getSimpleName().equals("RegisterRequest")) {
                countryCodeField = value.getClass().getDeclaredField("countryCode");
                phoneField = value.getClass().getDeclaredField("phone");
            } else {
                return true; // 不支持的类型，跳过验证
            }

            countryCodeField.setAccessible(true);
            phoneField.setAccessible(true);

            countryCode = (String) countryCodeField.get(value);
            phone = (String) phoneField.get(value);

            // 如果手机号为空，由@NotBlank处理
            if (phone == null || phone.isEmpty()) {
                return true;
            }

            // 规范化国家代码
            String normalizedCountryCode = normalizeCountryCode(countryCode);

            // 获取国家代码信息
            if (countryCodeService != null) {
                var countryCodeInfo = countryCodeService.getByCode(normalizedCountryCode);
                if (countryCodeInfo != null) {
                    // 如果有手机号格式规则，使用规则验证
                    String pattern = countryCodeInfo.getPhonePattern();
                    if (pattern != null && !pattern.isEmpty()) {
                        return phone.matches(pattern);
                    }
                }
            }

            // 如果国家代码不存在或没有规则，使用默认的中国手机号格式验证
            if ("+86".equals(normalizedCountryCode)) {
                return phone.matches("^1[3-9]\\d{9}$");
            }

            // 其他国家的默认验证：至少6位数字
            return phone.matches("^\\d{6,}$");

        } catch (Exception e) {
            // 验证过程中出现异常，返回false
            return false;
        }
    }

    private String normalizeCountryCode(String countryCode) {
        if (countryCode == null || countryCode.isEmpty()) {
            return "+86";
        }
        return countryCode.startsWith("+") ? countryCode : "+" + countryCode;
    }
}

