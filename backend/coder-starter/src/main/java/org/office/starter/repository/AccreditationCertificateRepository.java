package org.office.starter.repository;

import org.office.starter.entity.AccreditationCertificate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

/**
 * 企业入驻认证证书数据访问接口
 */
public interface AccreditationCertificateRepository
        extends JpaRepository<AccreditationCertificate, Long> {

    /**
     * 根据企业申请ID查询（一企一证）
     */
    Optional<AccreditationCertificate> findByEnterpriseApplicationId(Long enterpriseApplicationId);

    /**
     * 判断是否已存在证书
     */
    boolean existsByEnterpriseApplicationId(Long enterpriseApplicationId);

    /**
     * 根据验证码查询（公开验证用）
     */
    Optional<AccreditationCertificate> findByVerifyCode(String verifyCode);

    /**
     * 根据证书编号查询
     */
    Optional<AccreditationCertificate> findByCertificateNumber(String certificateNumber);

    /**
     * 根据企业ID查询
     */
    Optional<AccreditationCertificate> findByEnterpriseId(Long enterpriseId);

    /**
     * 查询指定编号前缀下的最大序列号（用于生成证书编号）
     * 认证证书编号格式：WCU-ACC-yyyyMM-SSSSSS，前缀长度为19（如 WCU-ACC-202603-），序列号从第20位开始
     */
    @Query("SELECT MAX(CAST(SUBSTRING(a.certificateNumber, 20) AS integer)) " +
           "FROM AccreditationCertificate a WHERE a.certificateNumber LIKE :prefix%")
    Optional<Integer> findMaxSequenceByPrefix(@Param("prefix") String prefix);
}
