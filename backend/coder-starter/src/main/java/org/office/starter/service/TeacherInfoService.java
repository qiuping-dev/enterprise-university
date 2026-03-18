package org.office.starter.service;

import org.office.starter.common.PageResponse;
import org.office.starter.entity.TeacherInfo;

import java.util.List;

/**
 * 教师申请信息业务接口
 */
public interface TeacherInfoService {

    /**
     * 创建教师申请
     * @param teacherInfo 教师申请信息
     * @return 创建的教师申请信息
     */
    TeacherInfo createTeacherInfo(TeacherInfo teacherInfo);

    /**
     * 根据ID查询教师申请
     * @param id 申请ID
     * @return 教师申请信息
     */
    TeacherInfo getTeacherInfoById(Integer id);

    /**
     * 查询所有教师申请
     * @return 教师申请列表
     */
    List<TeacherInfo> getAllTeacherInfos();

    /**
     * 分页查询教师申请
     * @param page 页码，从1开始
     * @param pageSize 每页大小
     * @param status 状态筛选（可选）：0-待审核, 1-通过, 2-驳回
     * @param phone 手机号搜索（可选）：支持模糊匹配
     * @param email 邮箱搜索（可选）：支持模糊匹配
     * @return 分页结果
     */
    PageResponse<TeacherInfo> getAllTeacherInfos(Integer page, Integer pageSize, Integer status, String phone, String email);

    /**
     * 更新教师申请信息
     * @param id 申请ID
     * @param teacherInfo 教师申请信息
     * @return 更新后的教师申请信息
     */
    TeacherInfo updateTeacherInfo(Integer id, TeacherInfo teacherInfo);

    /**
     * 删除教师申请
     * @param id 申请ID
     */
    void deleteTeacherInfo(Integer id);

    /**
     * 审核教师申请
     * @param id 申请ID
     * @param status 状态: 1-通过, 2-驳回
     * @param reviewComments 审核意见（可选）
     * @param exemption 豁免状态: 0-未审核, 1-豁免, 2-不豁免（可选）
     * @return 更新后的教师申请信息
     */
    TeacherInfo reviewTeacherInfo(Integer id, Integer status, String reviewComments, Integer exemption);

    /**
     * 根据用户ID查询教师申请（返回最新的申请）
     * @param userId wcu_user表的id主键
     * @return 教师申请信息，如果不存在返回null
     */
    TeacherInfo getTeacherInfoByUserId(String userId);
}

