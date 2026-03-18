package org.office.starter.repository;

import org.office.starter.entity.UserTokenLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * UserTokenLog仓库接口
 */
public interface UserTokenLogRepository extends JpaRepository<UserTokenLog, Long> {
    
    /**
     * 根据token查询日志记录
     * @param token token值
     * @return 日志记录
     */
    Optional<UserTokenLog> findByToken(String token);
    
    /**
     * 更新最后使用时间
     * @param token token值
     * @param lastUsedTime 最后使用时间
     * @return 更新的记录数
     */
    @Modifying
    @Query("UPDATE UserTokenLog u SET u.lastUsedTime = :lastUsedTime WHERE u.token = :token")
    int updateLastUsedTime(@Param("token") String token, @Param("lastUsedTime") LocalDateTime lastUsedTime);
}











