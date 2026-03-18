package org.office.starter.service;

import org.office.starter.entity.CoursewareFile;

import java.util.List;

/**
 * 课件文件业务接口
 */
public interface CoursewareFileService {

    /**
     * 创建课件文件
     * @param coursewareFile 课件文件对象
     * @return 创建的课件文件
     */
    CoursewareFile createCoursewareFile(CoursewareFile coursewareFile);

    /**
     * 更新课件文件
     * @param id 课件文件ID
     * @param coursewareFile 课件文件对象
     * @return 更新后的课件文件
     */
    CoursewareFile updateCoursewareFile(Long id, CoursewareFile coursewareFile);

    /**
     * 根据ID查询课件文件
     */
    CoursewareFile getCoursewareFileById(Long id);

    /**
     * 根据课程章节ID查询所有课件文件
     */
    List<CoursewareFile> getCoursewareFilesByChapterId(Long courseChapterId);
}

