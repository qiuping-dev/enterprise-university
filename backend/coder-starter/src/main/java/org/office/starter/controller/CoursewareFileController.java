package org.office.starter.controller;

import org.office.starter.common.ApiResponse;
import org.office.starter.entity.CoursewareFile;
import org.office.starter.service.CoursewareFileService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 课件文件控制器
 */
@RestController
@RequestMapping("/courseware-files")
public class CoursewareFileController {

    private final CoursewareFileService coursewareFileService;

    public CoursewareFileController(CoursewareFileService coursewareFileService) {
        this.coursewareFileService = coursewareFileService;
    }

    /**
     * 创建课件文件
     * POST /api/courseware-files
     * Body: {
     *   "courseChapterId": 1,
     *   "fileName": "课件文件",
     *   "fileType": "PDF",
     *   "fileUrl": "https://doc.corporate-advisory.cn/storage/file.pdf",
     *   "fileSize": 1024,
     *   "description": "描述"
     * }
     */
    @PostMapping
    public ApiResponse<CoursewareFile> createCoursewareFile(@RequestBody CoursewareFile coursewareFile) {
        try {
            CoursewareFile result = coursewareFileService.createCoursewareFile(coursewareFile);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "创建课件文件失败: " + e.getMessage());
        }
    }

    /**
     * 更新课件文件
     * PUT /api/courseware-files/{id}
     * Body: {
     *   "courseChapterId": 1,
     *   "fileName": "课件文件",
     *   "fileType": "PDF",
     *   "fileUrl": "https://doc.corporate-advisory.cn/storage/file.pdf",
     *   "fileSize": 1024,
     *   "description": "描述"
     * }
     */
    @PutMapping("/{id}")
    public ApiResponse<CoursewareFile> updateCoursewareFile(@PathVariable Long id, @RequestBody CoursewareFile coursewareFile) {
        try {
            CoursewareFile result = coursewareFileService.updateCoursewareFile(id, coursewareFile);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "更新课件文件失败: " + e.getMessage());
        }
    }

    /**
     * 根据ID查询课件文件
     * GET /api/courseware-files/{id}
     */
    @GetMapping("/{id}")
    public ApiResponse<CoursewareFile> getCoursewareFile(@PathVariable Long id) {
        try {
            CoursewareFile result = coursewareFileService.getCoursewareFileById(id);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "查询课件文件失败: " + e.getMessage());
        }
    }

    /**
     * 根据课程章节ID查询所有课件文件
     * GET /api/courseware-files?courseChapterId=1
     */
    @GetMapping
    public ApiResponse<List<CoursewareFile>> getCoursewareFiles(@RequestParam(required = false) Long courseChapterId) {
        try {
            if (courseChapterId == null) {
                return ApiResponse.error(400, "课程章节ID不能为空");
            }
            List<CoursewareFile> result = coursewareFileService.getCoursewareFilesByChapterId(courseChapterId);
            return ApiResponse.success(result);
        } catch (Exception e) {
            return ApiResponse.error(500, "查询课件文件失败: " + e.getMessage());
        }
    }
}

