package org.office.starter.repository;

import org.office.starter.entity.CountryCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 国家代码Repository
 */
@Repository
public interface CountryCodeRepository extends JpaRepository<CountryCode, Long> {

    /**
     * 查找所有启用的国家代码，按排序顺序排序
     */
    List<CountryCode> findByEnabledTrueOrderBySortOrderAsc();

    /**
     * 根据代码查找国家代码
     */
    Optional<CountryCode> findByCode(String code);
}

