package org.office.starter.repository;

import org.office.starter.entity.Enterprise;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 企业信息Repository
 */
@Repository
public interface EnterpriseRepository extends JpaRepository<Enterprise, Long> {
    
    /**
     * 根据企业ID查找企业信息
     * @param enterpriseId 企业ID（业务唯一标识）
     * @return 企业信息
     */
    Optional<Enterprise> findByEnterpriseId(String enterpriseId);
    
    /**
     * 根据邮箱查找企业信息
     * @param email 邮箱
     * @return 企业信息
     */
    Optional<Enterprise> findByEmail(String email);
    
    /**
     * 根据邮箱和企业ID查找企业信息
     * @param email 邮箱
     * @param enterpriseId 企业ID（业务唯一标识）
     * @return 企业信息
     */
    Optional<Enterprise> findByEmailAndEnterpriseId(String email, String enterpriseId);
    
    /**
     * 根据手机号和企业ID查找企业信息
     * @param phone 手机号
     * @param enterpriseId 企业ID（业务唯一标识）
     * @return 企业信息
     */
    Optional<Enterprise> findByPhoneAndEnterpriseId(String phone, String enterpriseId);

    Optional<Enterprise> findByCreditCode(String creditCode);

    boolean existsByCreditCode(String creditCode);

    /**
     * 根据多个企业业务ID批量查询
     */
    List<Enterprise> findByEnterpriseIdIn(List<String> enterpriseIds);
}









