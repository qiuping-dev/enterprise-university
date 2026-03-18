package org.office.starter.service;

import org.office.starter.common.PageResponse;
import org.office.starter.entity.Enterprise;

/**
 * 企业信息服务接口
 */
public interface EnterpriseService {
    
    /**
     * 创建或更新企业信息
     * 如果企业ID已存在，则更新企业信息；否则创建新记录
     * 
     * @param enterpriseId 企业ID（业务唯一标识）
     * @param name 企业名称
     * @param phone 手机号
     * @param contactPerson 联系人
     * @param email 邮箱
     * @param address 地址
     * @return 企业信息实体
     */
    Enterprise createOrUpdateEnterprise(String enterpriseId, String name, String phone, 
                                       String contactPerson, String email, String address);
    
    /**
     * 分页查询所有企业
     * 
     * @param page 页码，从1开始
     * @param pageSize 每页大小
     * @return 分页响应
     */
    PageResponse<Enterprise> getAllEnterprises(Integer page, Integer pageSize);
    
    /**
     * 根据ID查询企业详情
     * 
     * @param id 企业ID（自增主键）
     * @return 企业信息
     */
    Enterprise getEnterpriseById(Long id);
}









