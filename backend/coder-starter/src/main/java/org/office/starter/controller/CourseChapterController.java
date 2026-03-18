package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.entity.CourseChapter;
import org.office.starter.service.CourseChapterService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 课程章节控制器
 */
@RestController
@RequestMapping("/course-chapters")
public class CourseChapterController {

    private final CourseChapterService courseChapterService;

    public CourseChapterController(CourseChapterService courseChapterService) {
        this.courseChapterService = courseChapterService;
    }

    /**
     * 创建课程章节
     * POST /api/course-chapters
     * Body: {
     *   "enterpriseId": 1,
     *   "name": "章节名称",
     *   "pid": 0,
     *   "type": 1,
     *   "sortOrder": 0,
     *   "description": "描述"
     * }
     */
    @PostMapping
    public ApiResponse<CourseChapter> createCourseChapter(@RequestBody CourseChapter courseChapter) {
        try {
            CourseChapter result = courseChapterService.createCourseChapter(courseChapter);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "创建课程章节失败: " + e.getMessage());
        }
    }

    /**
     * 更新课程章节
     * PUT /api/course-chapters/{id}
     * Body: {
     *   "name": "章节名称",
     *   "pid": 0,
     *   "type": 1,
     *   "sortOrder": 0,
     *   "description": "描述"
     * }
     */
    @PutMapping("/{id}")
    public ApiResponse<CourseChapter> updateCourseChapter(@PathVariable Long id, @RequestBody CourseChapter courseChapter) {
        try {
            CourseChapter result = courseChapterService.updateCourseChapter(id, courseChapter);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "更新课程章节失败: " + e.getMessage());
        }
    }

    /**
     * 根据ID查询课程章节
     * GET /api/course-chapters/{id}
     */
    @GetMapping("/{id}")
    public ApiResponse<CourseChapter> getCourseChapter(@PathVariable Long id) {
        try {
            CourseChapter result = courseChapterService.getCourseChapterById(id);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "查询课程章节失败: " + e.getMessage());
        }
    }

    /**
     * 根据企业ID查询所有课程章节
     * GET /api/course-chapters?enterpriseId=1&type=0
     * 参数说明：
     *   enterpriseId: 企业ID（必填）
     *   type: 类型（可选）：0-课程，1-章节目录。不传则返回所有类型
     *   pid: 父级ID（可选），用于查询子章节
     */
    @GetMapping
    public ApiResponse<List<CourseChapter>> getCourseChapters(@RequestParam(required = false) Long enterpriseId,
                                                               @RequestParam(required = false) Integer type,
                                                               @RequestParam(required = false) Long pid) {
        try {
            List<CourseChapter> result;
            if (pid != null) {
                // 根据父级ID查询子章节
                result = courseChapterService.getCourseChaptersByPid(pid);
            } else if (enterpriseId != null && type != null) {
                // 根据企业ID和类型查询（用于获取目录列表）
                result = courseChapterService.getCourseChaptersByEnterpriseIdAndType(enterpriseId, type);
            } else if (enterpriseId != null) {
                // 根据企业ID查询所有
                result = courseChapterService.getCourseChaptersByEnterpriseId(enterpriseId);
            } else {
                return ApiResponse.error(400, "请提供企业ID或父级ID");
            }
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "查询课程章节失败: " + e.getMessage());
        }
    }

    /**
     * 获取目录列表（课程列表，type=0）
     * GET /api/course-chapters/directories?enterpriseId=1
     */
    @GetMapping("/directories")
    public ApiResponse<List<CourseChapter>> getDirectories(@RequestParam Long enterpriseId) {
        try {
            if (enterpriseId == null) {
                return ApiResponse.error(400, "企业ID不能为空");
            }
            // type=0 表示课程（顶级目录）
            List<CourseChapter> result = courseChapterService.getCourseChaptersByEnterpriseIdAndType(enterpriseId, 0);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "获取目录列表失败: " + e.getMessage());
        }
    }

    /**
     * 搜索课程章节（根据企业ID和关键词搜索目录或章节名称）
     * GET /api/course-chapters/search?enterpriseId=1&keyword=关键词
     * 参数说明：
     *   enterpriseId: 企业ID（必填）
     *   keyword: 搜索关键词（可选），支持目录和章节名称的模糊搜索
     */
    @GetMapping("/search")
    public ApiResponse<List<CourseChapter>> searchCourseChapters(@RequestParam Long enterpriseId,
                                                                  @RequestParam(required = false) String keyword) {
        try {
            if (enterpriseId == null) {
                return ApiResponse.error(400, "企业ID不能为空");
            }
            List<CourseChapter> result = courseChapterService.searchCourseChaptersByEnterpriseId(enterpriseId, keyword);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "搜索课程章节失败: " + e.getMessage());
        }
    }

    /**
     * 更新课程章节的考试配置
     * PATCH /api/course-chapters/{id}/exam-config
     * Body: {
     *   "requireExam": 1,  // 是否需要考试：NULL-未设置/不需要考试（默认），0-不需要考试，1-需要考试
     *   "examId": 123      // 关联的考试ID（可选），当requireExam=1时可选关联
     * }
     */
    @PatchMapping("/{id}/exam-config")
    public ApiResponse<CourseChapter> updateExamConfig(@PathVariable Long id, @RequestBody ExamConfigRequest request) {
        try {
            CourseChapter existing = courseChapterService.getCourseChapterById(id);
            if (request.getRequireExam() != null) {
                existing.setRequireExam(request.getRequireExam());
            }
            if (request.getExamId() != null) {
                existing.setExamId(request.getExamId());
            }
            CourseChapter result = courseChapterService.updateCourseChapter(id, existing);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "更新考试配置失败: " + e.getMessage());
        }
    }

    /**
     * 删除课程章节（递归删除子章节、关联的视频和课件文件）
     * DELETE /api/course-chapters/{id}
     */
    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteCourseChapter(@PathVariable Long id) {
        try {
            courseChapterService.deleteCourseChapter(id);
            return ApiResponse.success();
        } catch (Exception e) {
            return ApiResponse.error(500, "删除课程章节失败: " + e.getMessage());
        }
    }

    /**
     * 考试配置请求对象
     */
    public static class ExamConfigRequest {
        private Integer requireExam;
        private Integer examId;

        public Integer getRequireExam() {
            return requireExam;
        }

        public void setRequireExam(Integer requireExam) {
            this.requireExam = requireExam;
        }

        public Integer getExamId() {
            return examId;
        }

        public void setExamId(Integer examId) {
            this.examId = examId;
        }
    }
}

