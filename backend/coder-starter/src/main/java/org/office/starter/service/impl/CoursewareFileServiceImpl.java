package org.office.starter.service.impl;

import org.office.starter.entity.CoursewareFile;
import org.office.starter.repository.CourseChapterRepository;
import org.office.starter.repository.CoursewareFileRepository;
import org.office.starter.service.CoursewareFileService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Objects;

/**
 * 课件文件业务实现
 */
@Service
public class CoursewareFileServiceImpl implements CoursewareFileService {

    private final CoursewareFileRepository coursewareFileRepository;
    private final CourseChapterRepository courseChapterRepository;

    public CoursewareFileServiceImpl(CoursewareFileRepository coursewareFileRepository,
                                     CourseChapterRepository courseChapterRepository) {
        this.coursewareFileRepository = coursewareFileRepository;
        this.courseChapterRepository = courseChapterRepository;
    }

    @Override
    @Transactional
    public CoursewareFile createCoursewareFile(CoursewareFile coursewareFile) {
        Objects.requireNonNull(coursewareFile, "课件文件对象不能为空");
        Objects.requireNonNull(coursewareFile.getCourseChapterId(), "课程章节ID不能为空");
        Objects.requireNonNull(coursewareFile.getFileName(), "文件名称不能为空");
        Objects.requireNonNull(coursewareFile.getFileType(), "文件类型不能为空");
        Objects.requireNonNull(coursewareFile.getFileUrl(), "文件URL不能为空");
        
        // 验证课程章节是否存在
        if (!courseChapterRepository.existsById(coursewareFile.getCourseChapterId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "课程章节不存在: " + coursewareFile.getCourseChapterId());
        }
        
        // 设置默认值
        if (coursewareFile.getFileSize() == null) {
            coursewareFile.setFileSize(0L);
        }
        
        return coursewareFileRepository.save(coursewareFile);
    }

    @Override
    @Transactional
    public CoursewareFile updateCoursewareFile(Long id, CoursewareFile coursewareFile) {
        Objects.requireNonNull(id, "ID不能为空");
        Objects.requireNonNull(coursewareFile, "课件文件对象不能为空");

        CoursewareFile existing = getCoursewareFileById(id);

        // 更新字段
        if (coursewareFile.getCourseChapterId() != null) {
            // 验证课程章节是否存在
            if (!courseChapterRepository.existsById(coursewareFile.getCourseChapterId())) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "课程章节不存在: " + coursewareFile.getCourseChapterId());
            }
            existing.setCourseChapterId(coursewareFile.getCourseChapterId());
        }
        if (coursewareFile.getFileName() != null) {
            existing.setFileName(coursewareFile.getFileName());
        }
        if (coursewareFile.getFileType() != null) {
            existing.setFileType(coursewareFile.getFileType());
        }
        if (coursewareFile.getFileUrl() != null) {
            existing.setFileUrl(coursewareFile.getFileUrl());
        }
        if (coursewareFile.getFileSize() != null) {
            existing.setFileSize(coursewareFile.getFileSize());
        }
        if (coursewareFile.getDescription() != null) {
            existing.setDescription(coursewareFile.getDescription());
        }

        return coursewareFileRepository.save(existing);
    }

    @Override
    public CoursewareFile getCoursewareFileById(Long id) {
        Objects.requireNonNull(id, "ID不能为空");
        return coursewareFileRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "课件文件不存在: " + id));
    }

    @Override
    public List<CoursewareFile> getCoursewareFilesByChapterId(Long courseChapterId) {
        Objects.requireNonNull(courseChapterId, "课程章节ID不能为空");
        return coursewareFileRepository.findByCourseChapterId(courseChapterId);
    }
}

