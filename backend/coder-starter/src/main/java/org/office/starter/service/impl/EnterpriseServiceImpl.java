package org.office.starter.service.impl;

import org.office.starter.common.PageResponse;
import org.office.starter.entity.Enterprise;
import org.office.starter.repository.EnterpriseRepository;
import org.office.starter.service.EnterpriseService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.Optional;

/**
 * 企业信息服务实现类
 */
@Service
public class EnterpriseServiceImpl implements EnterpriseService {
    
    private static final Logger logger = LoggerFactory.getLogger(EnterpriseServiceImpl.class);
    
    private final EnterpriseRepository enterpriseRepository;
    
    public EnterpriseServiceImpl(EnterpriseRepository enterpriseRepository) {
        this.enterpriseRepository = enterpriseRepository;
    }
    
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public Enterprise createOrUpdateEnterprise(String enterpriseId, String name, String phone, 
                                              String contactPerson, String email, String address) {
        Objects.requireNonNull(enterpriseId, "企业ID不能为空");
        Objects.requireNonNull(name, "企业名称不能为空");
        
        // 预处理参数
        String finalEnterpriseId = enterpriseId.trim();
        String finalName = name.trim();
        String finalPhone = (phone != null && !phone.trim().isEmpty()) ? phone.trim() : null;
        String finalContactPerson = (contactPerson != null && !contactPerson.trim().isEmpty()) ? contactPerson.trim() : null;
        String finalEmail = (email != null && !email.trim().isEmpty()) ? email.trim() : null;
        String finalAddress = (address != null && !address.trim().isEmpty()) ? address.trim() : null;
        
        // 根据企业ID查找已存在的企业记录
        Optional<Enterprise> existingOpt = enterpriseRepository.findByEnterpriseId(finalEnterpriseId);
        
        Enterprise enterprise;
        boolean isNew = false;
        
        if (existingOpt.isPresent()) {
            // 企业已存在，更新信息
            enterprise = existingOpt.get();
            logger.info("企业已存在，更新企业信息: enterpriseId={}, id={}", finalEnterpriseId, enterprise.getId());
        } else {
            // 企业不存在，创建新记录
            enterprise = new Enterprise();
            enterprise.setEnterpriseId(finalEnterpriseId);
            isNew = true;
            logger.info("创建新企业记录: enterpriseId={}, name={}", finalEnterpriseId, finalName);
        }
        
        // 更新或设置企业信息
        enterprise.setName(finalName);
        enterprise.setPhone(finalPhone);
        enterprise.setContactPerson(finalContactPerson);
        enterprise.setEmail(finalEmail);
        enterprise.setAddress(finalAddress);
        
        Enterprise savedEnterprise = enterpriseRepository.save(enterprise);
        
        if (isNew) {
            logger.info("✅ 成功创建企业记录: id={}, enterpriseId={}, name={}", 
                savedEnterprise.getId(), savedEnterprise.getEnterpriseId(), savedEnterprise.getName());
        } else {
            logger.info("✅ 成功更新企业记录: id={}, enterpriseId={}, name={}", 
                savedEnterprise.getId(), savedEnterprise.getEnterpriseId(), savedEnterprise.getName());
        }
        
        return savedEnterprise;
    }
    
    @Override
    public PageResponse<Enterprise> getAllEnterprises(Integer page, Integer pageSize) {
        // 确保页码和页大小有效
        int validPage = (page == null || page < 1) ? 1 : page;
        int validPageSize = (pageSize == null || pageSize < 1) ? 10 : pageSize;
        
        // 创建分页请求，按创建时间倒序
        Pageable pageable = PageRequest.of(validPage - 1, validPageSize, 
            Sort.by(Sort.Direction.DESC, "createdAt"));
        
        Page<Enterprise> enterprisePage = enterpriseRepository.findAll(pageable);
        
        List<Enterprise> enterprises = enterprisePage.getContent();
        long total = enterprisePage.getTotalElements();
        
        return new PageResponse<>(total, validPage, validPageSize, enterprises);
    }
    
    @Override
    public Enterprise getEnterpriseById(Long id) {
        if (id == null) {
            return null;
        }
        return enterpriseRepository.findById(id).orElse(null);
    }
}




