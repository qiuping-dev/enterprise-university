package org.office.starter.service;

import org.office.starter.entity.CourseChapter;

import java.util.List;

/**
 * 课程章节业务接口
 */
public interface CourseChapterService {

    /**
     * 创建课程章节
     * @param courseChapter 章节对象
     * @return 创建的章节
     */
    CourseChapter createCourseChapter(CourseChapter courseChapter);

    /**
     * 更新课程章节
     * @param id 章节ID
     * @param courseChapter 章节对象
     * @return 更新后的章节
     */
    CourseChapter updateCourseChapter(Long id, CourseChapter courseChapter);

    /**
     * 根据ID查询课程章节
     */
    CourseChapter getCourseChapterById(Long id);

    /**
     * 根据企业ID查询所有课程章节
     */
    List<CourseChapter> getCourseChaptersByEnterpriseId(Long enterpriseId);

    /**
     * 根据企业ID和类型查询课程章节（用于获取目录列表）
     * @param enterpriseId 企业ID
     * @param type 类型：0-课程，1-章节目录
     * @return 课程章节列表
     */
    List<CourseChapter> getCourseChaptersByEnterpriseIdAndType(Long enterpriseId, Integer type);

    /**
     * 根据父级ID查询子章节
     */
    List<CourseChapter> getCourseChaptersByPid(Long pid);

    /**
     * 根据企业ID和关键词搜索课程章节（支持目录和章节名称搜索）
     * @param enterpriseId 企业ID
     * @param keyword 搜索关键词
     * @return 匹配的课程章节列表
     */
    List<CourseChapter> searchCourseChaptersByEnterpriseId(Long enterpriseId, String keyword);

    /**
     * 删除课程章节（递归删除子章节、关联的视频和课件文件）
     * @param id 章节ID
     */
    void deleteCourseChapter(Long id);
}

