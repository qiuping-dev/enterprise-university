package org.office.starter.service;

import org.office.starter.entity.Teacher;

/**
 * Teacher 业务接口。
 */
public interface TeacherService {

    /**
     * 教师注册
     *
     * @param countryCode 国家代码
     * @param phone 手机号
     * @param password 密码（明文，会在方法内部加密）
     * @return 注册成功的教师信息
     */
    Teacher register(String countryCode, String phone, String password);

    /**
     * 根据手机号查询教师
     *
     * @param phone 手机号
     * @return 教师信息，如果不存在返回null
     */
    Teacher getTeacherByPhone(String phone);

    /**
     * 根据国家代码和手机号查询教师
     *
     * @param countryCode 国家代码
     * @param phone 手机号
     * @return 教师信息，如果不存在返回null
     */
    Teacher getTeacherByCountryCodeAndPhone(String countryCode, String phone);
}















