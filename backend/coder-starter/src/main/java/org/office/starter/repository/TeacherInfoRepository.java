package org.office.starter.repository;

import org.office.starter.entity.TeacherInfo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;

/**
 * TeacherInfo 数据访问接口
 */
public interface TeacherInfoRepository extends JpaRepository<TeacherInfo, Integer>, JpaSpecificationExecutor<TeacherInfo> {
    
    /**
     * 根据手机号查找教师申请
     * @param phone 手机号
     * @return 教师申请信息
     */
    Optional<TeacherInfo> findByPhone(String phone);
    
    /**
     * 根据邮箱查找教师申请
     * @param email 邮箱
     * @return 教师申请信息
     */
    Optional<TeacherInfo> findByEmail(String email);
    
    /**
     * 根据手机号和状态列表查找教师申请
     * @param phone 手机号
     * @param statuses 状态列表（0-待审核，1-通过，2-驳回）
     * @return 教师申请信息列表
     */
    List<TeacherInfo> findByPhoneAndStatusIn(String phone, List<Integer> statuses);
    
    /**
     * 根据用户ID查找教师申请（按创建时间倒序，返回最新的）
     * @param userId wcu_user表的id主键
     * @return 教师申请信息列表，按创建时间倒序
     */
    List<TeacherInfo> findByUserIdOrderByCreatedAtDesc(String userId);
    
    /**
     * 根据用户ID查找教师申请
     * @param userId wcu_user表的id主键
     * @return 教师申请信息
     */
    Optional<TeacherInfo> findFirstByUserIdOrderByCreatedAtDesc(String userId);
}

