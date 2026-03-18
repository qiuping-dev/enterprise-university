package org.office.starter.util;

import org.office.starter.repository.CertificateRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * 证书编号生成器
 * 格式：WCU-{yyyyMM}-{机构代码4位}-{6位自增序列号}
 * 示例：WCU-202603-0012-000001
 */
@Component
public class CertificateNumberGenerator {

    private static final Logger logger = LoggerFactory.getLogger(CertificateNumberGenerator.class);
    private static final DateTimeFormatter MONTH_FORMAT = DateTimeFormatter.ofPattern("yyyyMM");

    private final CertificateRepository certificateRepository;

    public CertificateNumberGenerator(CertificateRepository certificateRepository) {
        this.certificateRepository = certificateRepository;
    }

    /**
     * 生成证书编号
     *
     * @param enterpriseId 机构ID
     * @param issuedAt     颁发时间
     * @return 证书编号
     */
    public synchronized String generate(Long enterpriseId, LocalDateTime issuedAt) {
        String yearMonth = issuedAt.format(MONTH_FORMAT);
        String enterpriseCode = String.format("%04d", enterpriseId % 10000);
        String prefix = "WCU-" + yearMonth + "-" + enterpriseCode + "-";

        // 查询当前前缀下的最大序列号
        Integer maxSequence = certificateRepository.findMaxSequenceByPrefix(prefix).orElse(0);
        int nextSequence = maxSequence + 1;

        String certificateNumber = prefix + String.format("%06d", nextSequence);
        logger.info("生成证书编号: {}", certificateNumber);
        return certificateNumber;
    }
}
