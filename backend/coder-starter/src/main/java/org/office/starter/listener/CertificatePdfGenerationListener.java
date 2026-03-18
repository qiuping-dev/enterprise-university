package org.office.starter.listener;

import org.office.starter.entity.Certificate;
import org.office.starter.event.CertificatePdfGenerationEvent;
import org.office.starter.repository.CertificateRepository;
import org.office.starter.service.impl.CertificatePdfGenerator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

/**
 * 证书PDF生成事件监听器
 * 异步生成证书PDF文件并上传至OSS
 */
@Component
public class CertificatePdfGenerationListener {

    private static final Logger logger = LoggerFactory.getLogger(CertificatePdfGenerationListener.class);

    private final CertificateRepository certificateRepository;
    private final CertificatePdfGenerator pdfGenerator;

    public CertificatePdfGenerationListener(CertificateRepository certificateRepository,
                                            CertificatePdfGenerator pdfGenerator) {
        this.certificateRepository = certificateRepository;
        this.pdfGenerator = pdfGenerator;
    }

    @EventListener
    @Async
    @Transactional
    public void handlePdfGeneration(CertificatePdfGenerationEvent event) {
        Long certificateId = event.getCertificateId();
        logger.info("开始生成证书PDF: certId={}", certificateId);

        try {
            Optional<Certificate> certOpt = certificateRepository.findById(certificateId);
            if (certOpt.isEmpty()) {
                logger.error("证书不存在: certId={}", certificateId);
                return;
            }

            Certificate cert = certOpt.get();

            // 更新状态为生成中
            cert.setPdfGenerationStatus(1);
            certificateRepository.save(cert);

            // 生成PDF并上传
            String pdfUrl = pdfGenerator.generateAndUpload(cert);

            // 更新状态为成功
            cert.setCertificateUrl(pdfUrl);
            cert.setPdfGenerationStatus(2);
            cert.setPdfErrorMessage(null);
            certificateRepository.save(cert);

            logger.info("证书PDF生成成功: certId={}, url={}", certificateId, pdfUrl);

        } catch (Exception e) {
            logger.error("证书PDF生成失败: certId={}", certificateId, e);

            // 更新状态为失败
            try {
                Optional<Certificate> certOpt = certificateRepository.findById(certificateId);
                if (certOpt.isPresent()) {
                    Certificate cert = certOpt.get();
                    cert.setPdfGenerationStatus(3);
                    cert.setPdfErrorMessage(e.getMessage() != null ?
                            e.getMessage().substring(0, Math.min(e.getMessage().length(), 500)) : "未知错误");
                    certificateRepository.save(cert);
                }
            } catch (Exception ex) {
                logger.error("更新PDF生成失败状态时出错: certId={}", certificateId, ex);
            }
        }
    }
}
