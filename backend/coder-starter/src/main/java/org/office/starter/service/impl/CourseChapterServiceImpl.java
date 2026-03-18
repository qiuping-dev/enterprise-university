package org.office.starter.service.impl;

import org.office.starter.entity.CourseChapter;
import org.office.starter.entity.Exam;
import org.office.starter.entity.QuestionBank;
import org.office.starter.entity.RegistrationConfig;
import org.office.starter.repository.CourseChapterRepository;
import org.office.starter.repository.CourseVideoRepository;
import org.office.starter.repository.CoursewareFileRepository;
import org.office.starter.repository.ExamRepository;
import org.office.starter.repository.QuestionBankRepository;
import org.office.starter.repository.QuestionRepository;
import org.office.starter.repository.RegistrationConfigRepository;
import org.office.starter.service.CourseChapterService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

/**
 * 课程章节业务实现
 */
@Service
public class CourseChapterServiceImpl implements CourseChapterService {

    private final CourseChapterRepository courseChapterRepository;
    private final CourseVideoRepository courseVideoRepository;
    private final CoursewareFileRepository coursewareFileRepository;
    private final QuestionBankRepository questionBankRepository;
    private final QuestionRepository questionRepository;
    private final RegistrationConfigRepository registrationConfigRepository;
    private final ExamRepository examRepository;

    public CourseChapterServiceImpl(CourseChapterRepository courseChapterRepository,
                                    CourseVideoRepository courseVideoRepository,
                                    CoursewareFileRepository coursewareFileRepository,
                                    QuestionBankRepository questionBankRepository,
                                    QuestionRepository questionRepository,
                                    RegistrationConfigRepository registrationConfigRepository,
                                    ExamRepository examRepository) {
        this.courseChapterRepository = courseChapterRepository;
        this.courseVideoRepository = courseVideoRepository;
        this.coursewareFileRepository = coursewareFileRepository;
        this.questionBankRepository = questionBankRepository;
        this.questionRepository = questionRepository;
        this.registrationConfigRepository = registrationConfigRepository;
        this.examRepository = examRepository;
    }

    @Override
    @Transactional
    public CourseChapter createCourseChapter(CourseChapter courseChapter) {
        Objects.requireNonNull(courseChapter, "课程章节对象不能为空");
        Objects.requireNonNull(courseChapter.getEnterpriseId(), "企业ID不能为空");
        Objects.requireNonNull(courseChapter.getName(), "名称不能为空");
        
        // 设置默认值
        if (courseChapter.getPid() == null) {
            courseChapter.setPid(0L);
        }
        if (courseChapter.getType() == null) {
            courseChapter.setType(0); // 默认为课程
        }
        if (courseChapter.getSortOrder() == null) {
            courseChapter.setSortOrder(0);
        }
        
        // 如果pid不为0，验证父级是否存在
        if (!courseChapter.getPid().equals(0L)) {
            if (!courseChapterRepository.existsById(courseChapter.getPid())) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "父级章节不存在: " + courseChapter.getPid());
            }
        }
        
        // 验证报名配置相关字段
        validateRegistrationFields(courseChapter);
        
        // 验证考试配置相关字段
        validateExamFields(courseChapter);
        
        return courseChapterRepository.save(courseChapter);
    }

    @Override
    @Transactional
    public CourseChapter updateCourseChapter(Long id, CourseChapter courseChapter) {
        Objects.requireNonNull(id, "ID不能为空");
        Objects.requireNonNull(courseChapter, "课程章节对象不能为空");

        CourseChapter existing = getCourseChapterById(id);

        // 验证企业ID是否匹配
        if (courseChapter.getEnterpriseId() != null && !existing.getEnterpriseId().equals(courseChapter.getEnterpriseId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "不能修改企业ID");
        }

        // 更新字段
        if (courseChapter.getName() != null) {
            existing.setName(courseChapter.getName());
        }
        if (courseChapter.getPid() != null) {
            // 验证父级ID是否存在（如果pid不为0）
            if (!courseChapter.getPid().equals(0L)) {
                if (!courseChapterRepository.existsById(courseChapter.getPid())) {
                    throw new ResponseStatusException(HttpStatus.NOT_FOUND, "父级章节不存在: " + courseChapter.getPid());
                }
            }
            existing.setPid(courseChapter.getPid());
        }
        if (courseChapter.getType() != null) {
            existing.setType(courseChapter.getType());
        }
        if (courseChapter.getSortOrder() != null) {
            existing.setSortOrder(courseChapter.getSortOrder());
        }
        if (courseChapter.getDescription() != null) {
            existing.setDescription(courseChapter.getDescription());
        }
        if (courseChapter.getRequireRegistration() != null) {
            existing.setRequireRegistration(courseChapter.getRequireRegistration());
        }
        if (courseChapter.getRegistrationConfigId() != null) {
            existing.setRegistrationConfigId(courseChapter.getRegistrationConfigId());
        }
        if (courseChapter.getRequireExam() != null) {
            existing.setRequireExam(courseChapter.getRequireExam());
        }
        if (courseChapter.getExamId() != null) {
            existing.setExamId(courseChapter.getExamId());
        }

        // 验证报名配置相关字段
        validateRegistrationFields(existing);
        
        // 验证考试配置相关字段
        validateExamFields(existing);

        return courseChapterRepository.save(existing);
    }

    @Override
    public CourseChapter getCourseChapterById(Long id) {
        Objects.requireNonNull(id, "ID不能为空");
        return courseChapterRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "课程章节不存在: " + id));
    }

    @Override
    public List<CourseChapter> getCourseChaptersByEnterpriseId(Long enterpriseId) {
        Objects.requireNonNull(enterpriseId, "企业ID不能为空");
        return courseChapterRepository.findByEnterpriseId(enterpriseId);
    }

    @Override
    public List<CourseChapter> getCourseChaptersByEnterpriseIdAndType(Long enterpriseId, Integer type) {
        Objects.requireNonNull(enterpriseId, "企业ID不能为空");
        Objects.requireNonNull(type, "类型不能为空");
        return courseChapterRepository.findByEnterpriseIdAndType(enterpriseId, type);
    }

    @Override
    public List<CourseChapter> getCourseChaptersByPid(Long pid) {
        Objects.requireNonNull(pid, "父级ID不能为空");
        return courseChapterRepository.findByPid(pid);
    }

    @Override
    public List<CourseChapter> searchCourseChaptersByEnterpriseId(Long enterpriseId, String keyword) {
        Objects.requireNonNull(enterpriseId, "企业ID不能为空");
        if (keyword == null || keyword.trim().isEmpty()) {
            // 如果关键词为空，返回所有章节
            return courseChapterRepository.findByEnterpriseId(enterpriseId);
        }
        // 根据企业ID和名称模糊查询
        return courseChapterRepository.findByEnterpriseIdAndNameContaining(enterpriseId, keyword.trim());
    }

    @Override
    @Transactional
    public void deleteCourseChapter(Long id) {
        Objects.requireNonNull(id, "章节ID不能为空");
        
        // 检查章节是否存在
        if (!courseChapterRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "课程章节不存在: " + id);
        }
        
        // 递归删除子章节
        List<CourseChapter> subChapters = courseChapterRepository.findByPid(id);
        for (CourseChapter subChapter : subChapters) {
            deleteCourseChapter(subChapter.getId()); // 递归删除子章节
        }
        
        // 删除当前章节下的所有视频
        courseVideoRepository.deleteByCourseChapterId(id);
        
        // 删除当前章节下的所有课件文件
        coursewareFileRepository.deleteByCourseChapterId(id);
        
        // 软删除当前章节下的所有题库（级联软删除题库下的题目）
        LocalDateTime deletedAt = LocalDateTime.now();
        List<QuestionBank> questionBanks = questionBankRepository.findAllByCourseChapterId(id);
        for (QuestionBank bank : questionBanks) {
            // 只处理未删除的题库
            if (bank.getDeletedAt() == null) {
                // 先软删除题库下的所有题目
                questionRepository.softDeleteByBankId(bank.getId(), deletedAt);
                // 再软删除题库
                bank.setDeletedAt(deletedAt);
                questionBankRepository.save(bank);
            }
        }
        
        // 删除当前章节（物理删除，因为章节表可能没有 deleted_at 字段）
        courseChapterRepository.deleteById(id);
    }

    /**
     * 验证报名配置相关字段
     * @param courseChapter 课程章节对象
     */
    private void validateRegistrationFields(CourseChapter courseChapter) {
        Integer requireRegistration = courseChapter.getRequireRegistration();
        Long registrationConfigId = courseChapter.getRegistrationConfigId();

        // 如果设置了需要报名（require_registration = 1），验证报名配置是否存在
        if (requireRegistration != null && requireRegistration == 1) {
            if (registrationConfigId != null && registrationConfigId > 0) {
                // 验证报名配置是否存在
                RegistrationConfig config = registrationConfigRepository.findById(registrationConfigId)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, 
                                "报名配置不存在: " + registrationConfigId));
                
                // 验证报名配置类型是否为课程报名
                if (!"course".equals(config.getConfigType())) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                            "报名配置类型错误，必须是课程报名类型");
                }
                
                // 验证企业ID是否匹配
                if (!courseChapter.getEnterpriseId().equals(config.getEnterpriseId())) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                            "报名配置的企业ID与课程企业ID不匹配");
                }
            }
        }
        // requireRegistration 为 0 或 null 时，保留配置ID不变，方便以后重新启用报名时直接使用
    }

    /**
     * 验证考试配置相关字段
     * @param courseChapter 课程章节对象
     */
    private void validateExamFields(CourseChapter courseChapter) {
        Integer requireExam = courseChapter.getRequireExam();
        Integer examId = courseChapter.getExamId();

        // 如果设置了需要考试（require_exam = 1），验证考试是否存在
        if (requireExam != null && requireExam == 1) {
            if (examId != null && examId > 0) {
                // 验证考试是否存在
                Exam exam = examRepository.findById(examId)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, 
                                "考试不存在: " + examId));
                
                // 验证企业ID是否匹配（如果考试有企业ID限制）
                if (exam.getEnterpriseId() != null && exam.getEnterpriseId() > 0) {
                    if (!courseChapter.getEnterpriseId().equals(exam.getEnterpriseId())) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, 
                                "考试的企业ID与课程企业ID不匹配");
                    }
                }
            }
        }
        // requireExam 为 0 或 null 时，保留 examId 不变，方便以后重新启用考试时直接使用
    }
}

