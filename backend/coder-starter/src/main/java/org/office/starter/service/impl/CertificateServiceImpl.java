package org.office.starter.service.impl;

import org.office.starter.entity.*;
import org.office.starter.event.CertificatePdfGenerationEvent;
import org.office.starter.repository.*;
import org.office.starter.service.CertificateService;
import org.office.starter.util.CertificateNumberGenerator;
import org.office.starter.util.CertificateSignUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * 证书服务实现
 */
@Service
public class CertificateServiceImpl implements CertificateService {

    private static final Logger logger = LoggerFactory.getLogger(CertificateServiceImpl.class);

    private final CertificateRepository certificateRepository;
    private final ExamRepository examRepository;
    private final UserRepository userRepository;
    private final TeacherInfoRepository teacherInfoRepository;
    private final EnterpriseRepository enterpriseRepository;
    private final CertificateSignUtil certificateSignUtil;
    private final CertificateNumberGenerator certificateNumberGenerator;
    private final ApplicationEventPublisher eventPublisher;

    public CertificateServiceImpl(
            CertificateRepository certificateRepository,
            ExamRepository examRepository,
            UserRepository userRepository,
            TeacherInfoRepository teacherInfoRepository,
            EnterpriseRepository enterpriseRepository,
            CertificateSignUtil certificateSignUtil,
            CertificateNumberGenerator certificateNumberGenerator,
            ApplicationEventPublisher eventPublisher) {
        this.certificateRepository = certificateRepository;
        this.examRepository = examRepository;
        this.userRepository = userRepository;
        this.teacherInfoRepository = teacherInfoRepository;
        this.enterpriseRepository = enterpriseRepository;
        this.certificateSignUtil = certificateSignUtil;
        this.certificateNumberGenerator = certificateNumberGenerator;
        this.eventPublisher = eventPublisher;
    }

    @Override
    @Transactional
    public Certificate generateCertificate(ExamAttempt attempt) {
        // 1. 幂等检查：一考一证
        Optional<Certificate> existing = certificateRepository.findByUserIdAndExamId(
                attempt.getUserId(), attempt.getExamId());
        if (existing.isPresent()) {
            logger.info("证书已存在，跳过生成: userId={}, examId={}, certId={}",
                    attempt.getUserId(), attempt.getExamId(), existing.get().getId());
            return existing.get();
        }

        // 2. 查询考试信息
        Exam exam = examRepository.findById(attempt.getExamId())
                .orElseThrow(() -> new RuntimeException("试卷不存在: examId=" + attempt.getExamId()));

        Long enterpriseId = exam.getEnterpriseId() != null ? exam.getEnterpriseId() : 0L;

        // 3. 查询课程名称（使用考试标题作为课程名称）
        String courseName = exam.getTitle();

        // 4. 从 wcu_enterprise 表获取企业名称和法人（enterpriseId = wcu_enterprise.id）
        String universityName = "Corporate University";
        String principalName = null;
        if (enterpriseId > 0) {
            Optional<Enterprise> entOpt = enterpriseRepository.findById(enterpriseId);
            if (entOpt.isPresent()) {
                Enterprise ent = entOpt.get();
                // 企业名称
                if (ent.getName() != null && !ent.getName().isBlank()) {
                    universityName = ent.getName();
                }
                // 法人姓名 → President
                principalName = ent.getLegalPersonName();
                if (principalName == null || principalName.isBlank()) {
                    principalName = ent.getContactPerson();
                }
            }
        }

        // 5. 查询持证人信息
        String holderName = "未知";
        Integer holderGender = 0;
        Long userIdLong = Long.valueOf(attempt.getUserId());

        Optional<User> userOpt = userRepository.findById(userIdLong);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            // 优先使用realName，其次username，最后name
            if (user.getRealName() != null && !user.getRealName().isEmpty()) {
                holderName = user.getRealName();
            } else if (user.getUsername() != null && !user.getUsername().isEmpty()) {
                holderName = user.getUsername();
            }
        }

        // 尝试从TeacherInfo获取性别
        Optional<TeacherInfo> teacherOpt = teacherInfoRepository
                .findFirstByUserIdOrderByCreatedAtDesc(String.valueOf(attempt.getUserId()));
        if (teacherOpt.isPresent() && teacherOpt.get().getGender() != null) {
            holderGender = teacherOpt.get().getGender();
        }

        // 6. 生成证书编号
        LocalDateTime issuedAt = attempt.getFinishedAt() != null ? attempt.getFinishedAt() : LocalDateTime.now();
        String certificateNumber = certificateNumberGenerator.generate(enterpriseId, issuedAt);

        // 7. 生成验证码
        String verifyCode = UUID.randomUUID().toString().replace("-", "");

        // 8. 生成HMAC签名
        String hmacSignature = certificateSignUtil.sign(certificateNumber, holderName, courseName, issuedAt);

        // 9. 构建并保存证书
        Certificate cert = new Certificate();
        cert.setUserId(attempt.getUserId());
        cert.setExamId(attempt.getExamId());
        cert.setExamAttemptId(attempt.getId());
        cert.setEnterpriseId(enterpriseId);
        cert.setCertificateNumber(certificateNumber);
        cert.setVerifyCode(verifyCode);
        cert.setHmacSignature(hmacSignature);
        cert.setHolderName(holderName);
        cert.setHolderGender(holderGender);
        cert.setCourseName(courseName);
        cert.setUniversityName(universityName);
        cert.setPrincipalName(principalName);
        cert.setScore(attempt.getTotalScore());
        cert.setPdfGenerationStatus(0); // 待生成
        cert.setIssuedAt(issuedAt);
        cert.setExpiresAt(issuedAt.plusYears(2)); // 默认有效期2年

        Certificate saved = certificateRepository.save(cert);
        logger.info("证书生成成功: certId={}, certNumber={}, userId={}, examId={}",
                saved.getId(), saved.getCertificateNumber(), saved.getUserId(), saved.getExamId());

        // 10. 发布PDF生成事件
        eventPublisher.publishEvent(new CertificatePdfGenerationEvent(this, saved.getId()));

        return saved;
    }

    @Override
    public Optional<Certificate> getCertificateByVerifyCode(String verifyCode) {
        return certificateRepository.findByVerifyCode(verifyCode);
    }

    @Override
    public List<Certificate> getUserCertificates(Integer userId) {
        return certificateRepository.findByUserIdOrderByIssuedAtDesc(userId);
    }

    @Override
    public List<Certificate> getEnterpriseCertificates(Long enterpriseId) {
        return certificateRepository.findByEnterpriseIdOrderByIssuedAtDesc(enterpriseId);
    }

    @Override
    public Optional<Certificate> getCertificateById(Long id) {
        return certificateRepository.findById(id);
    }

    @Override
    public void regeneratePdf(Long certificateId) {
        Optional<Certificate> certOpt = certificateRepository.findById(certificateId);
        if (certOpt.isEmpty()) {
            throw new RuntimeException("证书不存在: id=" + certificateId);
        }
        Certificate cert = certOpt.get();
        cert.setPdfGenerationStatus(0);
        cert.setPdfErrorMessage(null);
        cert.setCertificateUrl(null);
        certificateRepository.save(cert);
        eventPublisher.publishEvent(new CertificatePdfGenerationEvent(this, certificateId));
        logger.info("已触发证书PDF重新生成: certId={}", certificateId);
    }
}
