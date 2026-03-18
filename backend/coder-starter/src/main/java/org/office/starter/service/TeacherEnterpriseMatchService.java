package org.office.starter.service;

import org.office.starter.dto.CreateMatchRequest;
import org.office.starter.dto.MatchDetailDTO;
import org.office.starter.dto.TeacherMatchResponseRequest;
import org.office.starter.entity.TeacherEnterprise;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/**
 * 讲师企业匹配服务接口
 */
public interface TeacherEnterpriseMatchService {
    
    /**
     * 创建匹配
     * @param request 创建匹配请求
     * @param matchedBy 匹配操作人（管理员用户ID）
     * @return 匹配记录
     */
    TeacherEnterprise createMatch(CreateMatchRequest request, String matchedBy);
    
    /**
     * 获取匹配列表（分页）
     * @param teacherInfoId 讲师ID（可选）
     * @param enterpriseApplicationId 企业ID（可选）
     * @param matchStatus 匹配状态（可选）
     * @param teacherNameOrEmail 讲师名称或邮箱（可选，用于模糊搜索）
     * @param companyName 企业名称（可选，用于模糊搜索）
     * @param pageable 分页参数
     * @return 匹配记录分页
     */
    Page<MatchDetailDTO> getMatchList(Integer teacherInfoId, Long enterpriseApplicationId, 
                                     Integer matchStatus, String teacherNameOrEmail, 
                                     String companyName, Pageable pageable);
    
    /**
     * 获取匹配详情
     * @param matchId 匹配ID
     * @return 匹配详情
     */
    MatchDetailDTO getMatchDetail(Long matchId);
    
    /**
     * 取消匹配（管理员）
     * @param matchId 匹配ID
     */
    void cancelMatch(Long matchId);
    
    /**
     * 讲师响应匹配
     * @param matchId 匹配ID
     * @param teacherInfoId 讲师信息ID（用于验证）
     * @param request 响应请求
     */
    void teacherResponse(Long matchId, Integer teacherInfoId, TeacherMatchResponseRequest request);
    
    /**
     * 验证讲师是否有权限访问该匹配
     * @param matchId 匹配ID
     * @param teacherInfoId 讲师信息ID
     * @return 是否有权限
     */
    boolean verifyTeacherAccess(Long matchId, Integer teacherInfoId);
}
