package org.office.starter.service.impl;

import org.office.starter.dto.CreateMatchRequest;
import org.office.starter.dto.MatchDetailDTO;
import org.office.starter.dto.TeacherMatchResponseRequest;
import org.office.starter.entity.EnterpriseApplication;
import org.office.starter.entity.TeacherEnterprise;
import org.office.starter.entity.TeacherInfo;
import org.office.starter.repository.EnterpriseApplicationRepository;
import org.office.starter.repository.TeacherEnterpriseRepository;
import org.office.starter.repository.TeacherInfoRepository;
import org.office.starter.service.EmailService;
import org.office.starter.service.TeacherEnterpriseMatchService;
import org.office.starter.util.MatchTokenUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * 讲师企业匹配服务实现类
 */
@Service
public class TeacherEnterpriseMatchServiceImpl implements TeacherEnterpriseMatchService {
    
    private static final Logger logger = LoggerFactory.getLogger(TeacherEnterpriseMatchServiceImpl.class);
    
    private final TeacherEnterpriseRepository teacherEnterpriseRepository;
    private final TeacherInfoRepository teacherInfoRepository;
    private final EnterpriseApplicationRepository enterpriseApplicationRepository;
    private final EmailService emailService;
    private final MatchTokenUtil matchTokenUtil;
    
    public TeacherEnterpriseMatchServiceImpl(
            TeacherEnterpriseRepository teacherEnterpriseRepository,
            TeacherInfoRepository teacherInfoRepository,
            EnterpriseApplicationRepository enterpriseApplicationRepository,
            EmailService emailService,
            MatchTokenUtil matchTokenUtil) {
        this.teacherEnterpriseRepository = teacherEnterpriseRepository;
        this.teacherInfoRepository = teacherInfoRepository;
        this.enterpriseApplicationRepository = enterpriseApplicationRepository;
        this.emailService = emailService;
        this.matchTokenUtil = matchTokenUtil;
    }
    
    @Override
    @Transactional
    public TeacherEnterprise createMatch(CreateMatchRequest request, String matchedBy) {
        // 验证讲师是否存在且已通过审核
        TeacherInfo teacherInfo = teacherInfoRepository.findById(request.getTeacherInfoId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "讲师不存在"));
        
        if (teacherInfo.getStatus() == null || teacherInfo.getStatus() != 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "讲师未通过审核");
        }
        
        // 验证企业是否存在且已通过审核
        EnterpriseApplication enterprise = enterpriseApplicationRepository.findById(
                request.getEnterpriseApplicationId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "企业不存在"));
        
        if (enterprise.getStatus() == null || enterprise.getStatus() != 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "企业未通过审核");
        }
        
        // 检查是否已存在有效的匹配记录（待确认或已同意）
        // 避免重复创建匹配，包括教师自主关联的情况
        Optional<TeacherEnterprise> existingMatchOpt = teacherEnterpriseRepository
                .findByTeacherInfoIdAndEnterpriseApplicationId(
                        request.getTeacherInfoId(), request.getEnterpriseApplicationId());
        
        if (existingMatchOpt.isPresent()) {
            TeacherEnterprise existingMatch = existingMatchOpt.get();
            Integer status = existingMatch.getMatchStatus();
            
            // 如果存在待确认（0）或已同意（1）的匹配记录，不允许重复创建
            // 已拒绝（2）和已取消（3）的状态允许重新创建
            if (status != null && (status == 0 || status == 1)) {
                String statusText = status == 0 ? "待确认" : "已同意";
                String sourceText = "admin".equals(existingMatch.getMatchSource()) 
                        ? "管理员匹配" : "教师自主关联";
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                        String.format("已存在匹配记录（状态：%s，来源：%s），请勿重复创建", 
                                statusText, sourceText));
            }
        }
        
        // 创建匹配记录
        TeacherEnterprise match = new TeacherEnterprise();
        match.setTeacherInfoId(request.getTeacherInfoId());
        match.setEnterpriseApplicationId(request.getEnterpriseApplicationId());
        
        // 根据匹配来源决定初始状态
        String matchSource = request.getMatchSource() != null ? request.getMatchSource() : "admin";
        match.setMatchSource(matchSource);
        
        if ("teacher".equals(matchSource)) {
            // 教师自主关联：自动生效，不需要确认
            match.setMatchStatus(1); // 讲师已同意
            match.setTeacherResponseAt(LocalDateTime.now());
            match.setTeacherResponseComment("教师自主关联，自动生效");
        } else {
            // 管理员匹配：需要教师确认
            match.setMatchStatus(0); // 待讲师确认
        }
        
        match.setMatchReason(request.getMatchReason());
        match.setMatchedBy(matchedBy);
        match.setMatchedAt(LocalDateTime.now());
        
        match = teacherEnterpriseRepository.save(match);
        
        // 只有管理员匹配才发送邮件通知
        if ("admin".equals(matchSource)) {
            try {
                String agreeToken = matchTokenUtil.generateToken(match.getId(), teacherInfo.getId());
                String rejectToken = matchTokenUtil.generateToken(match.getId(), teacherInfo.getId());
                
                boolean emailSent = emailService.sendTeacherMatchNotification(
                        teacherInfo, enterprise, match.getId(), request.getMatchReason(), 
                        agreeToken, rejectToken);
                
                if (!emailSent) {
                    logger.warn("匹配创建成功，但邮件发送失败: matchId={}, teacherEmail={}", 
                            match.getId(), teacherInfo.getEmail());
                }
            } catch (Exception e) {
                logger.error("发送匹配通知邮件失败: matchId={}", match.getId(), e);
                // 邮件发送失败不影响匹配记录的创建
            }
        }
        
        return match;
    }
    
    @Override
    public Page<MatchDetailDTO> getMatchList(Integer teacherInfoId, Long enterpriseApplicationId, 
                                             Integer matchStatus, String teacherNameOrEmail, 
                                             String companyName, Pageable pageable) {
        // 如果提供了讲师名称或邮箱，先查找匹配的讲师ID列表
        final List<Integer> teacherInfoIds;
        if (teacherNameOrEmail != null && !teacherNameOrEmail.trim().isEmpty()) {
            final String searchKeyword = teacherNameOrEmail.trim().toLowerCase();
            List<TeacherInfo> matchingTeachers = teacherInfoRepository.findAll().stream()
                    .filter(t -> {
                        String fullName = t.getFullName() != null ? t.getFullName().toLowerCase() : "";
                        String email = t.getEmail() != null ? t.getEmail().toLowerCase() : "";
                        return fullName.contains(searchKeyword) || email.contains(searchKeyword);
                    })
                    .collect(Collectors.toList());
            
            if (matchingTeachers.isEmpty()) {
                // 如果没有匹配的讲师，返回空结果
                return new PageImpl<>(List.of(), pageable, 0);
            }
            teacherInfoIds = matchingTeachers.stream()
                    .map(TeacherInfo::getId)
                    .collect(Collectors.toList());
        } else {
            teacherInfoIds = null;
        }
        
        // 如果提供了企业名称，先查找匹配的企业ID列表
        final List<Long> enterpriseApplicationIds;
        if (companyName != null && !companyName.trim().isEmpty()) {
            final String searchKeyword = companyName.trim().toLowerCase();
            List<EnterpriseApplication> matchingEnterprises = enterpriseApplicationRepository.findAll().stream()
                    .filter(e -> {
                        String name = e.getCompanyName() != null ? e.getCompanyName().toLowerCase() : "";
                        return name.contains(searchKeyword);
                    })
                    .collect(Collectors.toList());
            
            if (matchingEnterprises.isEmpty()) {
                // 如果没有匹配的企业，返回空结果
                return new PageImpl<>(List.of(), pageable, 0);
            }
            enterpriseApplicationIds = matchingEnterprises.stream()
                    .map(EnterpriseApplication::getId)
                    .collect(Collectors.toList());
        } else {
            enterpriseApplicationIds = null;
        }
        
        // 获取所有匹配记录
        List<TeacherEnterprise> allMatches = teacherEnterpriseRepository.findAll();
        
        // 应用过滤条件
        final Integer finalTeacherInfoId = teacherInfoId;
        final Long finalEnterpriseApplicationId = enterpriseApplicationId;
        final Integer finalMatchStatus = matchStatus;
        List<TeacherEnterprise> filteredMatches = allMatches.stream()
                .filter(match -> {
                    // 如果指定了讲师ID，必须匹配
                    if (finalTeacherInfoId != null && !match.getTeacherInfoId().equals(finalTeacherInfoId)) {
                        return false;
                    }
                    
                    // 如果通过名称/邮箱搜索找到了讲师ID列表，必须匹配其中一个
                    if (teacherInfoIds != null && !teacherInfoIds.contains(match.getTeacherInfoId())) {
                        return false;
                    }
                    
                    // 如果指定了企业ID，必须匹配
                    if (finalEnterpriseApplicationId != null && !match.getEnterpriseApplicationId().equals(finalEnterpriseApplicationId)) {
                        return false;
                    }
                    
                    // 如果通过企业名称搜索找到了企业ID列表，必须匹配其中一个
                    if (enterpriseApplicationIds != null && !enterpriseApplicationIds.contains(match.getEnterpriseApplicationId())) {
                        return false;
                    }
                    
                    // 如果指定了匹配状态，必须匹配
                    if (finalMatchStatus != null && !match.getMatchStatus().equals(finalMatchStatus)) {
                        return false;
                    }
                    
                    return true;
                })
                .collect(Collectors.toList());
        
        // 分页处理
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), filteredMatches.size());
        List<TeacherEnterprise> pageList = start < filteredMatches.size() 
                ? filteredMatches.subList(start, end) 
                : List.of();
        
        Page<TeacherEnterprise> page = new PageImpl<>(pageList, pageable, filteredMatches.size());
        
        // 转换为DTO
        List<MatchDetailDTO> dtoList = page.getContent().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        
        return new PageImpl<>(dtoList, pageable, page.getTotalElements());
    }
    
    @Override
    public MatchDetailDTO getMatchDetail(Long matchId) {
        TeacherEnterprise match = teacherEnterpriseRepository.findById(matchId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "匹配记录不存在"));
        
        return convertToDTO(match);
    }
    
    @Override
    @Transactional
    public void cancelMatch(Long matchId) {
        TeacherEnterprise match = teacherEnterpriseRepository.findById(matchId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "匹配记录不存在"));
        
        // 只有管理员匹配的待确认状态才能取消
        if (!"admin".equals(match.getMatchSource())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                    "只能取消管理员匹配的记录");
        }
        
        if (match.getMatchStatus() != 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                    "只能取消待确认状态的匹配");
        }
        
        match.setMatchStatus(3); // 管理员已取消
        teacherEnterpriseRepository.save(match);
    }
    
    @Override
    @Transactional
    public void teacherResponse(Long matchId, Integer teacherInfoId, TeacherMatchResponseRequest request) {
        TeacherEnterprise match = teacherEnterpriseRepository.findById(matchId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "匹配记录不存在"));
        
        // 验证讲师权限
        if (!match.getTeacherInfoId().equals(teacherInfoId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "无权访问该匹配记录");
        }
        
        // 只有待确认状态才能响应
        if (match.getMatchStatus() != 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                    "该匹配记录已处理，无法再次响应");
        }
        
        // 更新匹配状态
        if (request.getAgree()) {
            match.setMatchStatus(1); // 讲师已同意
        } else {
            match.setMatchStatus(2); // 讲师已拒绝
        }
        
        match.setTeacherResponseAt(LocalDateTime.now());
        match.setTeacherResponseComment(request.getComment());
        
        teacherEnterpriseRepository.save(match);
    }
    
    @Override
    public boolean verifyTeacherAccess(Long matchId, Integer teacherInfoId) {
        TeacherEnterprise match = teacherEnterpriseRepository.findById(matchId).orElse(null);
        if (match == null) {
            return false;
        }
        return match.getTeacherInfoId().equals(teacherInfoId);
    }
    
    /**
     * 转换为DTO
     */
    private MatchDetailDTO convertToDTO(TeacherEnterprise match) {
        MatchDetailDTO dto = new MatchDetailDTO();
        dto.setId(match.getId());
        dto.setMatchStatus(match.getMatchStatus());
        dto.setMatchReason(match.getMatchReason());
        dto.setMatchedBy(match.getMatchedBy());
        dto.setMatchSource(match.getMatchSource());
        dto.setMatchedAt(match.getMatchedAt());
        dto.setTeacherResponseAt(match.getTeacherResponseAt());
        dto.setTeacherResponseComment(match.getTeacherResponseComment());
        
        // 加载讲师信息
        TeacherInfo teacherInfo = teacherInfoRepository.findById(match.getTeacherInfoId()).orElse(null);
        if (teacherInfo != null) {
            MatchDetailDTO.TeacherInfoDTO teacherDTO = new MatchDetailDTO.TeacherInfoDTO();
            teacherDTO.setId(teacherInfo.getId());
            teacherDTO.setFullName(teacherInfo.getFullName());
            teacherDTO.setEmail(teacherInfo.getEmail());
            teacherDTO.setSubject(teacherInfo.getSubject());
            dto.setTeacherInfo(teacherDTO);
        }
        
        // 加载企业信息
        EnterpriseApplication enterprise = enterpriseApplicationRepository
                .findById(match.getEnterpriseApplicationId()).orElse(null);
        if (enterprise != null) {
            MatchDetailDTO.EnterpriseApplicationDTO enterpriseDTO = 
                    new MatchDetailDTO.EnterpriseApplicationDTO();
            enterpriseDTO.setId(enterprise.getId());
            enterpriseDTO.setCompanyName(enterprise.getCompanyName());
            enterpriseDTO.setCourseField(enterprise.getCourseField());
            enterpriseDTO.setCompanyIntro(enterprise.getCompanyIntro());
            enterpriseDTO.setUniversityGoals(enterprise.getUniversityGoals());
            dto.setEnterprise(enterpriseDTO);
        }
        
        return dto;
    }
}
