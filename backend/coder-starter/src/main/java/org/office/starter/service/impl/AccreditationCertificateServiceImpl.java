package org.office.starter.service.impl;

import org.office.starter.entity.AccreditationCertificate;
import org.office.starter.entity.EnterpriseApplication;
import org.office.starter.event.AccreditationPdfGenerationEvent;
import org.office.starter.repository.AccreditationCertificateRepository;
import org.office.starter.service.AccreditationCertificateService;
import org.office.starter.util.CertificateSignUtil;
import org.office.starter.util.ChineseToEnglishUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Optional;
import java.util.UUID;

/**
 * 企业入驻认证证书服务实现
 */
@Service
public class AccreditationCertificateServiceImpl implements AccreditationCertificateService {

    private static final Logger logger = LoggerFactory.getLogger(AccreditationCertificateServiceImpl.class);
    private static final DateTimeFormatter MONTH_FORMAT = DateTimeFormatter.ofPattern("yyyyMM");

    private final AccreditationCertificateRepository repository;
    private final CertificateSignUtil signUtil;
    private final ApplicationEventPublisher eventPublisher;

    public AccreditationCertificateServiceImpl(
            AccreditationCertificateRepository repository,
            CertificateSignUtil signUtil,
            ApplicationEventPublisher eventPublisher) {
        this.repository = repository;
        this.signUtil = signUtil;
        this.eventPublisher = eventPublisher;
    }

    @Override
    @Transactional
    public AccreditationCertificate generateCertificate(EnterpriseApplication application) {
        // 1. 幂等检查：一企一证
        Optional<AccreditationCertificate> existing =
                repository.findByEnterpriseApplicationId(application.getId());
        if (existing.isPresent()) {
            logger.info("认证证书已存在，跳过: appId={}, certId={}",
                    application.getId(), existing.get().getId());
            return existing.get();
        }

        // 2. 确定企业大学名称，翻译为英文（证书上显示英文名）
        String originalName = application.getUniversityName();
        if (originalName == null || originalName.isBlank()) {
            originalName = application.getCompanyName();
        }
        String universityName = ChineseToEnglishUtil.translateCompanyName(originalName);

        // 3. 生成证书编号
        LocalDateTime now = LocalDateTime.now();
        String certNumber = generateCertificateNumber(now);

        // 4. 生成验证码
        String verifyCode = UUID.randomUUID().toString().replace("-", "");

        // 5. 生成HMAC签名（复用 CertificateSignUtil）
        String hmacSignature = signUtil.sign(certNumber, universityName, universityName, now);

        // 6. 构建并保存证书记录
        AccreditationCertificate cert = new AccreditationCertificate();
        cert.setEnterpriseApplicationId(application.getId());
        cert.setEnterpriseId(application.getEnterpriseId());
        cert.setCertificateNumber(certNumber);
        cert.setUniversityName(universityName);
        cert.setVerifyCode(verifyCode);
        cert.setHmacSignature(hmacSignature);
        cert.setPdfGenerationStatus(0); // 待生成
        cert.setIssuedAt(now);
        cert.setExpiresAt(now.plusYears(3)); // 认证有效期3年

        AccreditationCertificate saved = repository.save(cert);
        logger.info("认证证书记录已保存: certId={}, certNumber={}, university={}",
                saved.getId(), saved.getCertificateNumber(), saved.getUniversityName());

        // 7. 发布PDF生成事件（异步）
        eventPublisher.publishEvent(new AccreditationPdfGenerationEvent(this, saved.getId()));

        return saved;
    }

    @Override
    public Optional<AccreditationCertificate> getByVerifyCode(String verifyCode) {
        return repository.findByVerifyCode(verifyCode);
    }

    @Override
    public Optional<AccreditationCertificate> getByEnterpriseApplicationId(Long applicationId) {
        return repository.findByEnterpriseApplicationId(applicationId);
    }

    @Override
    public void regeneratePdf(Long certificateId) {
        AccreditationCertificate cert = repository.findById(certificateId)
                .orElseThrow(() -> new RuntimeException("认证证书不存在: id=" + certificateId));

        cert.setPdfGenerationStatus(0);
        cert.setPdfErrorMessage(null);
        cert.setCertificateUrl(null);
        repository.save(cert);

        eventPublisher.publishEvent(new AccreditationPdfGenerationEvent(this, certificateId));
        logger.info("已触发认证证书PDF重新生成: certId={}", certificateId);
    }

    /**
     * 生成认证证书编号
     * 格式: WCU-ACC-yyyyMM-SSSSSS
     */
    private synchronized String generateCertificateNumber(LocalDateTime dateTime) {
        String yearMonth = dateTime.format(MONTH_FORMAT);
        String prefix = "WCU-ACC-" + yearMonth + "-";

        // 查询当前前缀下的最大序列号
        Integer maxSequence = repository.findMaxSequenceByPrefix(prefix).orElse(0);
        int nextSequence = maxSequence + 1;

        String certificateNumber = prefix + String.format("%06d", nextSequence);
        logger.info("生成认证证书编号: {}", certificateNumber);
        return certificateNumber;
    }
}
