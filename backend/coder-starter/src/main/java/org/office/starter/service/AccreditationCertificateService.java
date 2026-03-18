package org.office.starter.service;

import org.office.starter.entity.AccreditationCertificate;
import org.office.starter.entity.EnterpriseApplication;

import java.util.Optional;

/**
 * 企业入驻认证证书服务接口
 */
public interface AccreditationCertificateService {

    /**
     * 审核通过后生成认证证书（幂等：已有则直接返回）
     */
    AccreditationCertificate generateCertificate(EnterpriseApplication application);

    /**
     * 根据验证码查询（公开验证）
     */
    Optional<AccreditationCertificate> getByVerifyCode(String verifyCode);

    /**
     * 根据企业申请ID查询
     */
    Optional<AccreditationCertificate> getByEnterpriseApplicationId(Long applicationId);

    /**
     * 重新生成PDF并上传OSS
     */
    void regeneratePdf(Long certificateId);
}
