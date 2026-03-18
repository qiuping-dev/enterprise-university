package org.office.starter.repository;

import org.office.starter.entity.EmailCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * 邮箱验证码 Repository
 */
@Repository
public interface EmailCodeRepository extends JpaRepository<EmailCode, Long> {

    /**
     * 查找有效的验证码（未使用、未过期）
     */
    Optional<EmailCode> findByEmailAndCodeAndStatusAndExpireTimeGreaterThan(
            String email, String code, Integer status, Long currentTime);

    /**
     * 统计指定邮箱当天的发送次数
     */
    @Query("SELECT COUNT(e) FROM EmailCode e WHERE e.email = :email AND DATE(e.createdAt) = CURRENT_DATE")
    long countByEmailAndCreatedAtToday(@Param("email") String email);

    /**
     * 查找指定邮箱在指定时间内的最新验证码（未使用）
     */
    Optional<EmailCode> findFirstByEmailAndStatusAndCreatedAtAfterOrderByCreatedAtDesc(
            String email, Integer status, LocalDateTime afterTime);
}
