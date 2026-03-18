package org.office.starter.repository;

import org.office.starter.entity.Certificate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

/**
 * 证书数据访问接口
 */
public interface CertificateRepository extends JpaRepository<Certificate, Long> {

    /**
     * 根据用户ID和试卷ID查询证书（一考一证）
     */
    Optional<Certificate> findByUserIdAndExamId(Integer userId, Integer examId);

    /**
     * 检查用户是否已有该考试的证书
     */
    boolean existsByUserIdAndExamId(Integer userId, Integer examId);

    /**
     * 根据验证码查询证书（公开验证）
     */
    Optional<Certificate> findByVerifyCode(String verifyCode);

    /**
     * 根据证书编号查询
     */
    Optional<Certificate> findByCertificateNumber(String certificateNumber);

    /**
     * 查询用户的所有证书
     */
    List<Certificate> findByUserIdOrderByIssuedAtDesc(Integer userId);

    /**
     * 查询机构下的所有证书
     */
    List<Certificate> findByEnterpriseIdOrderByIssuedAtDesc(Long enterpriseId);

    /**
     * 查询指定编号前缀下的最大序列号（用于生成证书编号）
     */
    @Query("SELECT MAX(CAST(SUBSTRING(c.certificateNumber, 17) AS integer)) " +
           "FROM Certificate c WHERE c.certificateNumber LIKE :prefix%")
    Optional<Integer> findMaxSequenceByPrefix(@Param("prefix") String prefix);
}
