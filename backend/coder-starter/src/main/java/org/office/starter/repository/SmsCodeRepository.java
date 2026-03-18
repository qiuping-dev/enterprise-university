package org.office.starter.repository;

import org.office.starter.entity.SmsCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * 短信验证码Repository
 */
@Repository
public interface SmsCodeRepository extends JpaRepository<SmsCode, Long> {

    /**
     * 查找有效的验证码（未使用、未过期）
     */
    Optional<SmsCode> findByPhoneAndCodeAndStatusAndExpireTimeGreaterThan(
            String phone, String code, Integer status, Long currentTime);

    /**
     * 查找有效的验证码（包含国家代码，未使用、未过期）
     */
    Optional<SmsCode> findByCountryCodeAndPhoneAndCodeAndStatusAndExpireTimeGreaterThan(
            String countryCode, String phone, String code, Integer status, Long currentTime);

    /**
     * 统计指定手机号当天的发送次数
     */
    @Query("SELECT COUNT(s) FROM SmsCode s WHERE s.phone = :phone AND DATE(s.createdAt) = CURRENT_DATE")
    long countByPhoneAndCreatedAtToday(@Param("phone") String phone);

    /**
     * 统计指定国家代码和手机号当天的发送次数
     */
    @Query("SELECT COUNT(s) FROM SmsCode s WHERE s.countryCode = :countryCode AND s.phone = :phone AND DATE(s.createdAt) = CURRENT_DATE")
    long countByCountryCodeAndPhoneAndCreatedAtToday(@Param("countryCode") String countryCode, @Param("phone") String phone);

    /**
     * 查找指定手机号在指定时间内的最新验证码（未使用）
     */
    Optional<SmsCode> findFirstByPhoneAndStatusAndCreatedAtAfterOrderByCreatedAtDesc(
            String phone, Integer status, LocalDateTime afterTime);

    /**
     * 查找指定国家代码和手机号在指定时间内的最新验证码（未使用）
     */
    Optional<SmsCode> findFirstByCountryCodeAndPhoneAndStatusAndCreatedAtAfterOrderByCreatedAtDesc(
            String countryCode, String phone, Integer status, LocalDateTime afterTime);
}

