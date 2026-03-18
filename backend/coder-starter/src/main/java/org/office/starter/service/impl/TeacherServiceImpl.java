package org.office.starter.service.impl;

import org.office.starter.entity.Teacher;
import org.office.starter.repository.TeacherRepository;
import org.office.starter.service.TeacherService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

/**
 * Teacher 业务实现。
 */
@Service
public class TeacherServiceImpl implements TeacherService {

    private final TeacherRepository teacherRepository;
    private final PasswordEncoder passwordEncoder;

    public TeacherServiceImpl(TeacherRepository teacherRepository) {
        this.teacherRepository = teacherRepository;
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    @Override
    @Transactional
    public Teacher register(String countryCode, String phone, String password) {
        // 规范化国家代码（确保以+开头）
        String normalizedCountryCode = normalizeCountryCode(countryCode);
        
        // 检查手机号是否已注册
        Optional<Teacher> existingTeacher = teacherRepository.findByCountryCodeAndPhone(normalizedCountryCode, phone);
        if (existingTeacher.isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "该手机号已注册");
        }
        
        // 创建新教师
        Teacher teacher = new Teacher();
        teacher.setCountryCode(normalizedCountryCode);
        teacher.setPhone(phone);
        // 加密密码
        teacher.setPassword(passwordEncoder.encode(password));
        
        return teacherRepository.save(teacher);
    }

    @Override
    public Teacher getTeacherByPhone(String phone) {
        if (phone == null || phone.isEmpty()) {
            return null;
        }
        return teacherRepository.findByPhone(phone).orElse(null);
    }

    @Override
    public Teacher getTeacherByCountryCodeAndPhone(String countryCode, String phone) {
        if (countryCode == null || countryCode.isEmpty() || phone == null || phone.isEmpty()) {
            return null;
        }
        String normalizedCountryCode = normalizeCountryCode(countryCode);
        return teacherRepository.findByCountryCodeAndPhone(normalizedCountryCode, phone).orElse(null);
    }

    /**
     * 规范化国家代码（确保以+开头）
     */
    private String normalizeCountryCode(String countryCode) {
        if (countryCode == null || countryCode.isEmpty()) {
            return "+86";
        }
        // 如果已经以+开头，直接返回；否则添加+
        return countryCode.startsWith("+") ? countryCode : "+" + countryCode;
    }
}















