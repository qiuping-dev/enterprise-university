package org.office.starter.service;

import org.office.starter.entity.Certificate;
import org.office.starter.entity.ExamAttempt;

import java.util.List;
import java.util.Optional;

/**
 * 证书服务接口
 */
public interface CertificateService {

    /**
     * 为通过考试的记录生成证书（幂等：已有证书则返回已有的）
     *
     * @param attempt 通过考试的记录
     * @return 生成或已有的证书
     */
    Certificate generateCertificate(ExamAttempt attempt);

    /**
     * 根据验证码查询证书（公开验证）
     */
    Optional<Certificate> getCertificateByVerifyCode(String verifyCode);

    /**
     * 查询用户的所有证书
     */
    List<Certificate> getUserCertificates(Integer userId);

    /**
     * 查询机构下的所有证书
     */
    List<Certificate> getEnterpriseCertificates(Long enterpriseId);

    /**
     * 根据ID查询证书
     */
    Optional<Certificate> getCertificateById(Long id);

    /**
     * 重新生成证书PDF
     */
    void regeneratePdf(Long certificateId);
}
