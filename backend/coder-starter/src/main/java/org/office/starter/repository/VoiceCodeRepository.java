package org.office.starter.repository;

import org.office.starter.entity.VoiceCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * 语音验证码Repository
 */
@Repository
public interface VoiceCodeRepository extends JpaRepository<VoiceCode, Long> {

    /**
     * 查找有效的验证码（包含国家代码，未使用、未过期）
     */
    Optional<VoiceCode> findByCountryCodeAndPhoneAndCodeAndStatusAndExpireTimeGreaterThan(
            String countryCode, String phone, String code, Integer status, Long currentTime);

    /**
     * 统计指定国家代码和手机号当天的发送次数
     */
    @Query("SELECT COUNT(v) FROM VoiceCode v WHERE v.countryCode = :countryCode AND v.phone = :phone AND DATE(v.createdAt) = CURRENT_DATE")
    long countByCountryCodeAndPhoneAndCreatedAtToday(@Param("countryCode") String countryCode, @Param("phone") String phone);

    /**
     * 查找指定国家代码和手机号在指定时间内的最新验证码（未使用）
     */
    Optional<VoiceCode> findFirstByCountryCodeAndPhoneAndStatusAndCreatedAtAfterOrderByCreatedAtDesc(
            String countryCode, String phone, Integer status, LocalDateTime afterTime);
}
