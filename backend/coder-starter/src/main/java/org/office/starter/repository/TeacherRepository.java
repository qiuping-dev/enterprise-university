package org.office.starter.repository;

import org.office.starter.entity.Teacher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Teacher 仓库，用于执行数据库操作。
 */
@Repository
public interface TeacherRepository extends JpaRepository<Teacher, Long> {
    
    /**
     * 根据手机号查询教师
     *
     * @param phone 手机号
     * @return 教师信息
     */
    Optional<Teacher> findByPhone(String phone);
    
    /**
     * 根据国家代码和手机号查询教师
     *
     * @param countryCode 国家代码
     * @param phone 手机号
     * @return 教师信息
     */
    Optional<Teacher> findByCountryCodeAndPhone(String countryCode, String phone);
}















