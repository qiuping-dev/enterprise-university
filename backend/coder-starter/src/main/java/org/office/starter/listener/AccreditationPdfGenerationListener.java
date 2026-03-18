package org.office.starter.listener;

import org.office.starter.entity.AccreditationCertificate;
import org.office.starter.event.AccreditationPdfGenerationEvent;
import org.office.starter.repository.AccreditationCertificateRepository;
import org.office.starter.service.impl.AccreditationPdfGenerator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

/**
 * 认证证书PDF生成事件监听器
 * 异步生成认证证书PDF文件并上传至OSS
 */
@Component
public class AccreditationPdfGenerationListener {

    private static final Logger logger = LoggerFactory.getLogger(AccreditationPdfGenerationListener.class);

    private final AccreditationCertificateRepository repository;
    private final AccreditationPdfGenerator pdfGenerator;

    public AccreditationPdfGenerationListener(AccreditationCertificateRepository repository,
                                              AccreditationPdfGenerator pdfGenerator) {
        this.repository = repository;
        this.pdfGenerator = pdfGenerator;
    }

    @EventListener
    @Async
    @Transactional
    public void handlePdfGeneration(AccreditationPdfGenerationEvent event) {
        Long certificateId = event.getCertificateId();
        logger.info("开始生成认证证书PDF: certId={}", certificateId);

        try {
            Optional<AccreditationCertificate> certOpt = repository.findById(certificateId);
            if (certOpt.isEmpty()) {
                logger.error("认证证书不存在: certId={}", certificateId);
                return;
            }

            AccreditationCertificate cert = certOpt.get();

            // 更新状态为生成中
            cert.setPdfGenerationStatus(1);
            repository.save(cert);

            // 生成PDF并上传OSS
            String pdfUrl = pdfGenerator.generateAndUpload(cert);

            // 更新状态为成功
            cert.setCertificateUrl(pdfUrl);
            cert.setPdfGenerationStatus(2);
            cert.setPdfErrorMessage(null);
            repository.save(cert);

            logger.info("认证证书PDF生成成功: certId={}, url={}", certificateId, pdfUrl);

        } catch (Exception e) {
            logger.error("认证证书PDF生成失败: certId={}", certificateId, e);

            // 更新状态为失败
            try {
                Optional<AccreditationCertificate> certOpt = repository.findById(certificateId);
                if (certOpt.isPresent()) {
                    AccreditationCertificate cert = certOpt.get();
                    cert.setPdfGenerationStatus(3);
                    cert.setPdfErrorMessage(e.getMessage() != null ?
                            e.getMessage().substring(0, Math.min(e.getMessage().length(), 500)) : "未知错误");
                    repository.save(cert);
                }
            } catch (Exception ex) {
                logger.error("更新认证证书PDF生成失败状态时出错: certId={}", certificateId, ex);
            }
        }
    }
}
