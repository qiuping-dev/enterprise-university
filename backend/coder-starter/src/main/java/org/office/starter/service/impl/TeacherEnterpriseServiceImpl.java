package org.office.starter.service.impl;

import org.office.starter.entity.TeacherEnterprise;
import org.office.starter.repository.TeacherEnterpriseRepository;
import org.office.starter.service.TeacherEnterpriseService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 教师-企业关联业务实现
 */
@Service
public class TeacherEnterpriseServiceImpl implements TeacherEnterpriseService {

    private final TeacherEnterpriseRepository repository;

    public TeacherEnterpriseServiceImpl(TeacherEnterpriseRepository repository) {
        this.repository = repository;
    }

    @Override
    @Transactional
    public List<TeacherEnterprise> saveTeacherEnterprises(Integer teacherInfoId, List<Long> enterpriseApplicationIds) {
        if (teacherInfoId == null) {
            throw new IllegalArgumentException("教师信息ID不能为空");
        }
        
        // 如果企业ID列表为空，删除所有关联关系
        if (enterpriseApplicationIds == null || enterpriseApplicationIds.isEmpty()) {
            deleteByTeacherInfoId(teacherInfoId);
            return new ArrayList<>();
        }
        
        // 先删除该教师的所有现有关联关系
        deleteByTeacherInfoId(teacherInfoId);
        
        // 创建新的关联关系（去重）
        List<Long> uniqueEnterpriseIds = enterpriseApplicationIds.stream()
            .distinct()
            .collect(Collectors.toList());
        
        List<TeacherEnterprise> teacherEnterprises = new ArrayList<>();
        for (Long enterpriseApplicationId : uniqueEnterpriseIds) {
            // 检查是否已存在（防止重复）
            if (!repository.existsByTeacherInfoIdAndEnterpriseApplicationId(teacherInfoId, enterpriseApplicationId)) {
                TeacherEnterprise teacherEnterprise = new TeacherEnterprise(teacherInfoId, enterpriseApplicationId);
                // 教师自主关联：自动生效，不需要确认
                teacherEnterprise.setMatchSource("teacher");
                teacherEnterprise.setMatchStatus(1); // 讲师已同意
                teacherEnterprise.setTeacherResponseAt(LocalDateTime.now());
                teacherEnterprise.setTeacherResponseComment("教师自主关联，自动生效");
                teacherEnterprises.add(repository.save(teacherEnterprise));
            }
        }
        
        return teacherEnterprises;
    }

    @Override
    public List<Long> getEnterpriseApplicationIdsByTeacherInfoId(Integer teacherInfoId) {
        if (teacherInfoId == null) {
            return new ArrayList<>();
        }
        return repository.findByTeacherInfoId(teacherInfoId).stream()
            .map(TeacherEnterprise::getEnterpriseApplicationId)
            .collect(Collectors.toList());
    }

    @Override
    public List<Integer> getTeacherInfoIdsByEnterpriseApplicationId(Long enterpriseApplicationId) {
        if (enterpriseApplicationId == null) {
            return new ArrayList<>();
        }
        return repository.findByEnterpriseApplicationId(enterpriseApplicationId).stream()
            .map(TeacherEnterprise::getTeacherInfoId)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteByTeacherInfoId(Integer teacherInfoId) {
        if (teacherInfoId != null) {
            repository.deleteByTeacherInfoId(teacherInfoId);
        }
    }
}
