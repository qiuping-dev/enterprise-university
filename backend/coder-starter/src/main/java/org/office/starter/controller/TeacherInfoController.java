package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.common.PageResponse;
import org.office.starter.dto.TeacherInfoRequest;
import org.office.starter.dto.TeacherInfoUpdateRequest;
import org.office.starter.entity.TeacherInfo;
import org.office.starter.service.TeacherInfoService;
import org.office.starter.service.TeacherEnterpriseService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 教师申请信息控制器
 */
@RestController
@RequestMapping("/teacher")
public class TeacherInfoController {

    private final TeacherInfoService teacherInfoService;
    private final TeacherEnterpriseService teacherEnterpriseService;

    public TeacherInfoController(TeacherInfoService teacherInfoService, TeacherEnterpriseService teacherEnterpriseService) {
        this.teacherInfoService = teacherInfoService;
        this.teacherEnterpriseService = teacherEnterpriseService;
    }

    /**
     * 创建教师申请
     * POST /teacher/apply
     * Body: JSON格式，包含所有字段和文件路径
     * {
     *   "userId": "123",  // 用户ID（关联wcu_user表的id主键，必填）
     *   "fullName": "张三",
     *   "gender": 1,  // 0-未知，1-男，2-女
     *   "age": 30,
     *   "phone": "13800138000",
     *   "email": "zhangsan@example.com",
     *   "teachingYears": "5-10",
     *   "subject": "Python编程",
     *   "education": "bachelor",
     *   "school": "清华大学",
     *   "introduction": "个人简介...",
     *   "teacherCertUrl": "https://doc.corporate-advisory.cn/storage/certificates/teacher_cert.pdf",
     *   "eduCertUrl": "https://doc.corporate-advisory.cn/storage/certificates/edu_cert.pdf",
     *   "profCertUrl": "https://doc.corporate-advisory.cn/storage/certificates/prof_cert.pdf",  // 可选
     *   "achievementCertUrl": "https://doc.corporate-advisory.cn/storage/certificates/achievement_cert.pdf"  // 可选
     * }
     * 
     * 注意：同一手机号如果已有待审核(0)或已通过(1)状态的申请，将返回409冲突错误
     * 如果之前的申请被驳回(2)，则允许重新申请
     */
    @PostMapping("/apply")
    public ApiResponse<TeacherInfo> createTeacherInfo(@RequestBody TeacherInfoRequest request) {
        TeacherInfo teacherInfo = new TeacherInfo();
        
        // 设置用户ID（关联wcu_user表的id主键）
        if (request.getUserId() != null) {
            teacherInfo.setUserId(String.valueOf(request.getUserId()));
        }
        
        teacherInfo.setFullName(request.getFullName());
        
        // 性别：0-未知，1-男，2-女（直接使用传入的值，如果为null则默认为0）
        teacherInfo.setGender(request.getGender() != null ? request.getGender() : 0);
        
        teacherInfo.setAge(request.getAge());
        teacherInfo.setPhone(request.getPhone());
        teacherInfo.setEmail(request.getEmail());
        teacherInfo.setTeachingYears(request.getTeachingYears());
        teacherInfo.setSubject(request.getSubject());
        teacherInfo.setEducation(request.getEducation());
        teacherInfo.setSchool(request.getSchool());
        teacherInfo.setIntroduction(request.getIntroduction());
        
        // 设置文件路径（文件应通过专门的上传接口先上传）
        teacherInfo.setTeacherCertUrl(request.getTeacherCertUrl());
        teacherInfo.setEduCertUrl(request.getEduCertUrl());
        teacherInfo.setProfCertUrl(request.getProfCertUrl());
        teacherInfo.setAchievementCertUrl(request.getAchievementCertUrl());
        
        // Service层会检查重复申请，如果存在则抛出ResponseStatusException
        // 全局异常处理器会捕获并返回相应的HTTP状态码和错误信息
        TeacherInfo result = teacherInfoService.createTeacherInfo(teacherInfo);
        
        // 保存教师-企业关联关系（如果提供了企业ID列表）
        if (request.getTeachingEnterpriseIds() != null && !request.getTeachingEnterpriseIds().isEmpty()) {
            teacherEnterpriseService.saveTeacherEnterprises(result.getId(), request.getTeachingEnterpriseIds());
        }
        
        return ApiResponse.success(result);
    }

    /**
     * 获取所有教师申请（分页）
     * GET /teacher/info?page=1&pageSize=10&status=0&phone=&email=
     */
    @GetMapping("/info")
    public ApiResponse<PageResponse<TeacherInfo>> getAllTeacherInfos(
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) String phone,
            @RequestParam(required = false) String email) {
        PageResponse<TeacherInfo> result = teacherInfoService.getAllTeacherInfos(page, pageSize, status, phone, email);
        return ApiResponse.success(result);
    }

    /**
     * 根据ID获取教师申请
     * GET /teacher/info/{id}
     */
    @GetMapping("/info/{id}")
    public ApiResponse<TeacherInfo> getTeacherInfoById(@PathVariable Integer id) {
        TeacherInfo result = teacherInfoService.getTeacherInfoById(id);
        return ApiResponse.success(result);
    }

    /**
     * 根据用户ID获取教师申请（返回最新的申请）
     * GET /teacher/info/by-user/{userId}
     * @param userId wcu_user表的id主键
     */
    @GetMapping("/info/by-user/{userId}")
    public ApiResponse<TeacherInfo> getTeacherInfoByUserId(@PathVariable String userId) {
        TeacherInfo result = teacherInfoService.getTeacherInfoByUserId(userId);
        if (result == null) {
            return ApiResponse.success(null);
        }
        return ApiResponse.success(result);
    }

    /**
     * 获取教师关联的企业ID列表
     * GET /teacher/info/{id}/enterprises
     * @param id 教师信息ID
     * @return 企业入驻申请ID列表
     */
    @GetMapping("/info/{id}/enterprises")
    public ApiResponse<List<Long>> getTeacherEnterprises(@PathVariable Integer id) {
        List<Long> enterpriseIds = teacherEnterpriseService.getEnterpriseApplicationIdsByTeacherInfoId(id);
        return ApiResponse.success(enterpriseIds);
    }

    /**
     * 更新教师申请
     * PUT /teacher/info/{id}
     */
    @PutMapping("/info/{id}")
    public ApiResponse<TeacherInfo> updateTeacherInfo(@PathVariable Integer id, @RequestBody TeacherInfoUpdateRequest request) {
        TeacherInfo teacherInfo = new TeacherInfo();
        teacherInfo.setFullName(request.getFullName());
        teacherInfo.setGender(request.getGender());
        teacherInfo.setAge(request.getAge());
        teacherInfo.setPhone(request.getPhone());
        teacherInfo.setEmail(request.getEmail());
        teacherInfo.setTeachingYears(request.getTeachingYears());
        teacherInfo.setSubject(request.getSubject());
        teacherInfo.setEducation(request.getEducation());
        teacherInfo.setSchool(request.getSchool());
        teacherInfo.setIntroduction(request.getIntroduction());
        teacherInfo.setTeacherCertUrl(request.getTeacherCertUrl());
        teacherInfo.setEduCertUrl(request.getEduCertUrl());
        teacherInfo.setProfCertUrl(request.getProfCertUrl());
        teacherInfo.setAchievementCertUrl(request.getAchievementCertUrl());
        
        TeacherInfo result = teacherInfoService.updateTeacherInfo(id, teacherInfo);
        
        // 更新教师-企业关联关系（如果提供了企业ID列表）
        if (request.getTeachingEnterpriseIds() != null) {
            teacherEnterpriseService.saveTeacherEnterprises(id, request.getTeachingEnterpriseIds());
        }
        
        return ApiResponse.success(result);
    }

    /**
     * 删除教师申请
     * DELETE /teacher/info/{id}
     */
    @DeleteMapping("/info/{id}")
    public ApiResponse<Void> deleteTeacherInfo(@PathVariable Integer id) {
        teacherInfoService.deleteTeacherInfo(id);
        return ApiResponse.success();
    }

    /**
     * 审核教师申请
     * POST /teacher/info/{id}/review
     * 参数：
     * - status: 申请状态（必填）：1-通过, 2-驳回
     * - reviewComments: 审核意见（可选）
     * - exemption: 豁免状态（可选）：0-未审核, 1-豁免, 2-不豁免
     */
    @PostMapping("/info/{id}/review")
    public ApiResponse<TeacherInfo> reviewTeacherInfo(
            @PathVariable Integer id,
            @RequestParam("status") Integer status,
            @RequestParam(value = "reviewComments", required = false) String reviewComments,
            @RequestParam(value = "exemption", required = false) Integer exemption) {
        TeacherInfo result = teacherInfoService.reviewTeacherInfo(id, status, reviewComments, exemption);
        return ApiResponse.success(result);
    }
}
