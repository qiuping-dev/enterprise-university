package org.office.starter.util;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.util.Locale;

/**
 * 统一解析请求语言
 */
@Component
public class LocaleResolveUtil {

    public static final String DEFAULT_LOCALE = "zh-CN";

    public String resolveLocale(HttpServletRequest request) {
        if (request == null) {
            return DEFAULT_LOCALE;
        }

        String locale = normalizeLocale(request.getParameter("lang"));
        if (StringUtils.hasText(locale)) {
            return locale;
        }

        locale = normalizeLocale(request.getParameter("locale"));
        if (StringUtils.hasText(locale)) {
            return locale;
        }

        locale = resolveFromAcceptLanguage(request.getHeader("Accept-Language"));
        if (StringUtils.hasText(locale)) {
            return locale;
        }

        return DEFAULT_LOCALE;
    }

    public String normalizeLocale(String rawLocale) {
        if (!StringUtils.hasText(rawLocale)) {
            return null;
        }

        String candidate = rawLocale.trim().replace('_', '-');
        String lower = candidate.toLowerCase(Locale.ROOT);
        if (lower.startsWith("zh")) {
            return "zh-CN";
        }
        if (lower.startsWith("en")) {
            return "en-US";
        }
        if (lower.startsWith("ms") || lower.startsWith("my")) {
            return "ms-MY";
        }

        return null;
    }

    private String resolveFromAcceptLanguage(String acceptLanguage) {
        if (!StringUtils.hasText(acceptLanguage)) {
            return null;
        }

        String[] parts = acceptLanguage.split(",");
        for (String part : parts) {
            String candidate = part.split(";")[0].trim();
            String normalized = normalizeLocale(candidate);
            if (StringUtils.hasText(normalized)) {
                return normalized;
            }
        }
        return null;
    }
}
