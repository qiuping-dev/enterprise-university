package org.office.starter.repository;

import org.office.starter.entity.CompanyAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface CompanyAccountRepository extends JpaRepository<CompanyAccount, Long> {

    boolean existsByPhone(String phone);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByLoginNameIgnoreCase(String loginName);

    Optional<CompanyAccount> findByPhone(String phone);

    Optional<CompanyAccount> findByEmailIgnoreCase(String email);

    Optional<CompanyAccount> findByLoginNameIgnoreCase(String loginName);

    @Query("SELECT ca FROM CompanyAccount ca WHERE ca.phone = :account OR lower(ca.email) = lower(:account) OR lower(ca.loginName) = lower(:account)")
    Optional<CompanyAccount> findByAccount(@Param("account") String account);
}
