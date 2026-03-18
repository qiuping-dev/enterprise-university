package org.office.starter.service.impl;

import org.office.starter.dto.TeacherEnterpriseDTO;
import org.office.starter.entity.CourseVideo;
import org.office.starter.entity.EnterpriseApplication;
import org.office.starter.entity.TeacherEnterprise;
import org.office.starter.repository.CourseVideoRepository;
import org.office.starter.repository.EnterpriseApplicationRepository;
import org.office.starter.repository.TeacherEnterpriseRepository;
import org.office.starter.service.TeacherEnterpriseDetailService;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 教师企业关联详情业务实现
 */
@Service
public class TeacherEnterpriseDetailServiceImpl implements TeacherEnterpriseDetailService {

    private final TeacherEnterpriseRepository teacherEnterpriseRepository;
    private final EnterpriseApplicationRepository enterpriseApplicationRepository;
    private final CourseVideoRepository courseVideoRepository;

    public TeacherEnterpriseDetailServiceImpl(
            TeacherEnterpriseRepository teacherEnterpriseRepository,
            EnterpriseApplicationRepository enterpriseApplicationRepository,
            CourseVideoRepository courseVideoRepository) {
        this.teacherEnterpriseRepository = teacherEnterpriseRepository;
        this.enterpriseApplicationRepository = enterpriseApplicationRepository;
        this.courseVideoRepository = courseVideoRepository;
    }

    @Override
    public List<TeacherEnterpriseDTO> getTeacherEnterprisesWithDetails(Integer teacherInfoId) {
        if (teacherInfoId == null) {
            return new ArrayList<>();
        }

        // 获取教师关联的企业关系列表
        List<TeacherEnterprise> teacherEnterprises = teacherEnterpriseRepository.findByTeacherInfoId(teacherInfoId);
        
        if (teacherEnterprises.isEmpty()) {
            return new ArrayList<>();
        }

        // 获取所有企业ID
        List<Long> enterpriseApplicationIds = teacherEnterprises.stream()
                .map(TeacherEnterprise::getEnterpriseApplicationId)
                .collect(Collectors.toList());

        // 批量查询企业信息
        List<EnterpriseApplication> enterprises = new ArrayList<>();
        for (Long id : enterpriseApplicationIds) {
            enterpriseApplicationRepository.findById(id).ifPresent(enterprises::add);
        }
        Map<Long, EnterpriseApplication> enterpriseMap = enterprises.stream()
                .collect(Collectors.toMap(EnterpriseApplication::getId, e -> e));

        // 获取教师在该企业下的视频数量
        List<CourseVideo> videos = courseVideoRepository.findByTeacherId(teacherInfoId);
        Map<Long, Long> videoCountMap = videos.stream()
                .filter(v -> v.getEnterpriseId() != null)
                .collect(Collectors.groupingBy(
                        CourseVideo::getEnterpriseId,
                        Collectors.counting()
                ));

        // 构建DTO列表
        List<TeacherEnterpriseDTO> result = new ArrayList<>();
        for (TeacherEnterprise te : teacherEnterprises) {
            EnterpriseApplication enterprise = enterpriseMap.get(te.getEnterpriseApplicationId());
            if (enterprise == null) {
                continue; // 如果企业不存在，跳过
            }

            TeacherEnterpriseDTO dto = new TeacherEnterpriseDTO();
            dto.setId(te.getId());
            dto.setTeacherInfoId(te.getTeacherInfoId());
            dto.setEnterpriseApplicationId(te.getEnterpriseApplicationId());
            dto.setEnterpriseId(enterprise.getEnterpriseId());
            dto.setCompanyName(enterprise.getCompanyName());
            dto.setStatus(enterprise.getStatus());
            dto.setAssociatedAt(te.getCreatedAt());
            
            // 设置视频数量
            Long videoCount = videoCountMap.getOrDefault(te.getEnterpriseApplicationId(), 0L);
            dto.setVideoCount(videoCount.intValue());

            result.add(dto);
        }

        return result;
    }

    @Override
    public EnterpriseApplication getEnterpriseDetail(Long enterpriseApplicationId) {
        if (enterpriseApplicationId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "企业ID不能为空");
        }

        return enterpriseApplicationRepository.findById(enterpriseApplicationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "企业不存在: " + enterpriseApplicationId));
    }

    @Override
    public List<EnterpriseApplication> getAvailableEnterprises(String keyword) {
        // 构建查询条件：只查询已通过审核的企业（status = 1）
        Specification<EnterpriseApplication> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            
            // 状态为1（已通过审核）
            predicates.add(cb.equal(root.get("status"), 1));
            
            // 如果有关键词，搜索企业名称
            if (StringUtils.hasText(keyword)) {
                predicates.add(cb.like(cb.lower(root.get("companyName")), 
                        "%" + keyword.toLowerCase() + "%"));
            }
            
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return enterpriseApplicationRepository.findAll(spec);
    }
}
