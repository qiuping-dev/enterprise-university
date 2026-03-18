import request from '../services/request';

// 课程相关类型定义
export interface TrainingCourse {
  id: number;
  companyId: number;
  name: string;
  introduction?: string;
  coverImage?: string;
  chapterCount: number;
  totalDuration: string;
  createTime?: string;
  updateTime?: string;
}

export interface VideoChapter {
  id: number;
  courseId: number;
  name: string;
  introduction?: string;
  videoPath: string;
  duration?: string;
  sortOrder: number;
  createTime?: string;
  updateTime?: string;
}

// 新的API类型定义
export interface CourseChapter {
  id: number;
  enterpriseId: number;
  name: string;
  pid: number;
  type: number; // 0-课程，1-章节目录
  requireRegistration?: number | null; // 是否需要报名：null-未设置/不报名，0-不需要报名，1-需要报名
  registrationConfigId?: number | null; // 关联的报名配置ID
  requireExam?: number | null; // 是否需要考试：null-未设置/不需要考试，0-不需要考试，1-需要考试
  examId?: number | null; // 关联的考试ID（关联wcu_exams表的id），当requireExam=1时可选关联
  sortOrder: number;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CourseVideo {
  id: number;
  courseChapterId: number;
  videoName: string;
  videoType: string;
  videoUrl: string;
  duration?: string;
  fileSize: number;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

// 解析时长字符串（支持 MM:SS 或 HH:MM:SS 格式）为秒数
function parseDurationToSeconds(duration: string): number {
  if (!duration || duration === '00:00' || duration === '0:00') {
    return 0;
  }
  
  const parts = duration.split(':').map(Number);
  if (parts.length === 3) {
    // HH:MM:SS
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  } else if (parts.length === 2) {
    // MM:SS
    return parts[0] * 60 + parts[1];
  }
  return 0;
}

// 将秒数转换为 HH:MM:SS 格式
function secondsToDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  } else {
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
}

// 递归获取章节的所有子章节和视频（优化性能，并行请求）
async function getChapterDataRecursively(chapterId: number): Promise<{
  videos: CourseVideo[];
  subChapters: CourseChapter[];
  totalDuration: number;
  firstVideo: CourseVideo | null;
  chapterCount: number; // 统计包含视频的章节数
}> {
  const videos: CourseVideo[] = [];
  const subChapters: CourseChapter[] = [];
  let totalDuration = 0;
  let firstVideo: CourseVideo | null = null;
  let chapterCount = 0;

  // 并行获取当前章节的直接视频和子章节
  const [videoResponse, subChapterResponse] = await Promise.allSettled([
    request.get<CourseVideo[]>(
      '/course-videos',
      { params: { courseChapterId: chapterId } }
    ),
    request.get<CourseChapter[]>(
      '/course-chapters',
      { params: { pid: chapterId } }
    )
  ]);

  // 处理视频数据
  if (videoResponse.status === 'fulfilled') {
    const directVideos = videoResponse.value.data || [];
    if (directVideos.length > 0) {
      videos.push(...directVideos);
      
      // 累加时长
      directVideos.forEach(video => {
        if (video.duration) {
          totalDuration += parseDurationToSeconds(video.duration);
        }
      });
      
      // 记录第一个视频
      if (!firstVideo) {
        firstVideo = directVideos[0];
      }
      
      // 如果当前章节有直接视频，计入章节数
      chapterCount = 1;
    }
  } else {
  }

  // 处理子章节
  if (subChapterResponse.status === 'fulfilled') {
    const children = subChapterResponse.value.data || [];
    
    // 并行递归处理每个子章节
    const childDataPromises = children.map(child => getChapterDataRecursively(child.id));
    const childDataResults = await Promise.allSettled(childDataPromises);
    
    childDataResults.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        const child = children[index];
        const childData = result.value;
        
        subChapters.push(child);
        
        // 合并子章节的视频和时长
        videos.push(...childData.videos);
        totalDuration += childData.totalDuration;
        
        // 累加章节数（只统计包含视频的章节）
        // 如果子章节有视频（直接视频或子章节有视频），则计入章节数
        chapterCount += childData.chapterCount;
        
        // 如果还没有第一个视频，使用子章节的第一个视频
        if (!firstVideo && childData.firstVideo) {
          firstVideo = childData.firstVideo;
        }
      } else {
      }
    });
  } else {
  }

  return { videos, subChapters, totalDuration, firstVideo, chapterCount };
}

// 根据企业ID获取课程列表（使用新接口）
export const getCoursesByCompanyId = async (companyId: number): Promise<TrainingCourse[]> => {
  try {
    // 获取课程列表（type=0）
    const response = await request.get<CourseChapter[]>(
      '/course-chapters/directories',
      { params: { enterpriseId: companyId } }
    );
    
    const courses = response.data || [];
    
    // 并行处理每个课程，获取其章节和视频数据
    const coursesWithData = await Promise.all(
      courses.map(async (course) => {
        // 递归获取课程的所有章节和视频
        const courseData = await getChapterDataRecursively(course.id);
        
        // 使用递归函数返回的章节数（统计所有包含视频的章节）
        const chapterCount = courseData.chapterCount;
        
        // 获取第一个视频作为封面
        const coverImage = courseData.firstVideo?.videoUrl || undefined;
        
        // 格式化总时长
        const totalDuration = courseData.totalDuration > 0 
          ? secondsToDuration(courseData.totalDuration)
          : '00:00:00';
        
        // 转换为 TrainingCourse 格式
        const trainingCourse: TrainingCourse = {
          id: course.id,
          companyId: course.enterpriseId,
          name: course.name,
          introduction: course.description,
          coverImage: coverImage,
          chapterCount: chapterCount,
          totalDuration: totalDuration,
          createTime: course.createdAt,
          updateTime: course.updatedAt,
        };
        
        return trainingCourse;
      })
    );
    
    return coursesWithData;
  } catch (error) {
    return [];
  }
};

// 根据课程ID获取章节列表
export const getChaptersByCourseId = async (courseId: number): Promise<VideoChapter[]> => {
  const response = await request.get<VideoChapter[]>(
    `/training-courses/${courseId}/chapters`
  );
  
  return response.data;
};

// 获取课程详情（包含章节列表）
export const getCourseById = async (courseId: number): Promise<{
  course: TrainingCourse;
  chapters: VideoChapter[];
}> => {
  const response = await request.get<{
    course: TrainingCourse;
    chapters: VideoChapter[];
  }>(`/training-courses/${courseId}`);
  
  return response.data;
};

// 层级章节结构（用于展示）
export interface ChapterWithVideos {
  chapter: CourseChapter;
  videos: CourseVideo[];
  subChapters: ChapterWithVideos[];
  totalDuration: number;
  chapterCount: number;
}

// 递归获取章节及其子章节和视频
async function getChapterWithVideos(chapterId: number): Promise<ChapterWithVideos> {
  // 并行获取章节信息、直接视频和子章节
  const [chapterResponse, videosResponse, subChaptersResponse] = await Promise.allSettled([
    request.get<CourseChapter>(`/course-chapters/${chapterId}`),
    request.get<CourseVideo[]>('/course-videos', { params: { courseChapterId: chapterId } }),
    request.get<CourseChapter[]>('/course-chapters', { params: { pid: chapterId } })
  ]);

  const chapter = chapterResponse.status === 'fulfilled' ? chapterResponse.value.data : null;
  if (!chapter) {
    throw new Error(`获取章节 ${chapterId} 失败`);
  }

  const videos = videosResponse.status === 'fulfilled' ? (videosResponse.value.data || []) : [];
  const subChaptersData = subChaptersResponse.status === 'fulfilled' ? (subChaptersResponse.value.data || []) : [];

  // 递归获取子章节数据
  const subChapters = await Promise.all(
    subChaptersData.map(subChapter => getChapterWithVideos(subChapter.id))
  );

  // 计算总时长
  let totalDuration = 0;
  videos.forEach(video => {
    if (video.duration) {
      totalDuration += parseDurationToSeconds(video.duration);
    }
  });
  subChapters.forEach(subChapter => {
    totalDuration += subChapter.totalDuration;
  });

  // 计算章节数（包含视频的章节）
  let chapterCount = videos.length > 0 ? 1 : 0;
  subChapters.forEach(subChapter => {
    chapterCount += subChapter.chapterCount;
  });

  return {
    chapter,
    videos,
    subChapters,
    totalDuration,
    chapterCount
  };
}

// 根据课程ID获取课程详情（使用新接口）
export const getCourseDetailById = async (courseId: number): Promise<{
  course: CourseChapter;
  chapters: ChapterWithVideos[];
  totalDuration: number;
  chapterCount: number;
}> => {
  // 获取课程信息
  const courseResponse = await request.get<CourseChapter>(`/course-chapters/${courseId}`);
  const course = courseResponse.data;

  // 获取课程的直接子章节
  const subChaptersResponse = await request.get<CourseChapter[]>('/course-chapters', {
    params: { pid: courseId }
  });
  const subChapters = subChaptersResponse.data || [];

  // 获取课程的直接视频
  const videosResponse = await request.get<CourseVideo[]>('/course-videos', {
    params: { courseChapterId: courseId }
  });
  const directVideos = videosResponse.data || [];

  // 递归获取所有子章节的数据
  const chapters = await Promise.all(
    subChapters.map(subChapter => getChapterWithVideos(subChapter.id))
  );

  // 计算总时长
  let totalDuration = 0;
  directVideos.forEach(video => {
    if (video.duration) {
      totalDuration += parseDurationToSeconds(video.duration);
    }
  });
  chapters.forEach(chapter => {
    totalDuration += chapter.totalDuration;
  });

  // 计算章节数
  let chapterCount = directVideos.length > 0 ? 1 : 0;
  chapters.forEach(chapter => {
    chapterCount += chapter.chapterCount;
  });

  // 构建章节列表：如果有直接视频，创建一个章节项来展示；然后添加子章节
  const allChapters: ChapterWithVideos[] = [];
  if (directVideos.length > 0) {
    allChapters.push({
      chapter: course,
      videos: directVideos,
      subChapters: [],
      totalDuration: directVideos.reduce((sum, v) => sum + (v.duration ? parseDurationToSeconds(v.duration) : 0), 0),
      chapterCount: 1
    });
  }
  // 添加子章节
  allChapters.push(...chapters);

  return {
    course,
    chapters: allChapters,
    totalDuration,
    chapterCount
  };
};

// 章节缓存，避免重复请求
const chapterCache = new Map<number, CourseChapter>();

// ==================== 学习进度相关接口 ====================

// 视频进度更新请求
export interface VideoProgressUpdateRequest {
  userCourseId?: number;
  courseId: number;
  videoId: number;
  currentPosition: number; // 当前播放位置（秒）
  totalDuration: number;   // 视频总时长（秒）
}

// 视频进度响应
export interface VideoProgress {
  id: number;
  userId: number;
  userCourseId: number;
  courseId: number;
  videoId: number;
  status: number; // 0=未开始，1=播放中，2=已完成
  progress: number; // 进度百分比（0-100）
  currentPosition: number;
  totalDuration: number;
  lastPlayTime: string;
  playDuration: number;
  isCompleted: number;
  completedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

// 章节进度响应
export interface ChapterProgress {
  id: number;
  userId: number;
  userCourseId: number;
  courseId: number;
  status: number;
  progress: number;
  lastStudyTime: string;
  studyDuration: number;
  createdAt?: string;
  updatedAt?: string;
}

// 课程进度信息
export interface CourseProgressInfo {
  overallProgress: number; // 整体进度（0-100）
  chapterProgresses: ChapterProgress[];
  videoProgresses: VideoProgress[];
}

/**
 * 更新视频播放进度
 */
export const updateVideoProgress = async (
  data: VideoProgressUpdateRequest
): Promise<VideoProgress> => {
  const response = await request.post<VideoProgress>(
    '/user-course-progress/video',
    data
  );
  return response.data;
};

/**
 * 获取视频播放进度
 */
export const getVideoProgress = async (
  videoId: number
): Promise<VideoProgress | null> => {
  try {
    const response = await request.get<VideoProgress>(
      '/user-course-progress/video',
      { params: { videoId } }
    );
    return response.data;
  } catch (error) {
    return null;
  }
};

/**
 * 获取课程整体进度
 */
export const getCourseProgress = async (
  courseId: number
): Promise<CourseProgressInfo> => {
  const response = await request.get<CourseProgressInfo>(
    '/user-course-progress/course',
    { params: { courseId } }
  );
  return response.data;
};

/**
 * 获取章节进度
 */
export const getChapterProgress = async (
  courseId: number
): Promise<ChapterProgress | null> => {
  try {
    const response = await request.get<ChapterProgress>(
      '/user-course-progress/chapter',
      { params: { courseId } }
    );
    return response.data;
  } catch (error) {
    return null;
  }
};

/**
 * 根据课程ID获取用户课程关联
 */
export const getUserCourseByCourseId = async (
  courseId: number
): Promise<{ id: number; userId: number; courseId: number; userCourseId: number } | null> => {
  try {
    const response = await request.get<{ id: number; userId: number; courseId: number }>(
      '/user-course-progress/user-course',
      { params: { courseId } }
    );
    if (response.data) {
      return {
        ...response.data,
        userCourseId: response.data.id
      };
    }
    return null;
  } catch (error) {
    return null;
  }
};

/**
 * 获取单个课程章节信息（带缓存）
 * @param chapterId 章节ID
 * @param useCache 是否使用缓存（默认true）
 */
export const getCourseChapterById = async (chapterId: number, useCache: boolean = true): Promise<CourseChapter> => {
  // 验证 chapterId 是否为有效数字
  const id = Number(chapterId);
  if (isNaN(id) || id <= 0) {
    throw new Error(`无效的章节ID: ${chapterId}`);
  }
  
  // 先检查缓存
  if (useCache && chapterCache.has(id)) {
    return chapterCache.get(id)!;
  }
  
  // 从API获取
  const response = await request.get<CourseChapter>(`/course-chapters/${id}`);
  const chapter = response.data;
  
  // 更新缓存
  if (useCache) {
    chapterCache.set(id, chapter);
  }
  
  return chapter;
};

/**
 * 清除章节缓存
 * @param chapterId 可选的章节ID，如果提供则只清除该章节的缓存，否则清除所有缓存
 */
export const clearChapterCache = (chapterId?: number) => {
  if (chapterId !== undefined) {
    chapterCache.delete(chapterId);
  } else {
    chapterCache.clear();
  }
};

/**
 * 向上查找父级课程目录（pid=0的节点）
 * 如果当前节点就是课程目录，直接返回
 * 如果是章节，递归向上查找直到找到课程目录
 * @param chapter 当前章节或课程目录
 * @param visitedIds 已访问的ID集合，用于检测循环引用
 * @param maxDepth 最大递归深度，防止无限递归（默认10层）
 * @returns 课程目录（pid=0的节点）
 */
export const findParentCourseDirectory = async (
  chapter: CourseChapter,
  visitedIds: Set<number> = new Set(),
  maxDepth: number = 10
): Promise<CourseChapter> => {
  // 如果当前节点就是课程目录（pid=0或null/undefined表示顶级），直接返回
  if (!chapter.pid || chapter.pid === 0) {
    return chapter;
  }

  // 检查递归深度
  if (maxDepth <= 0) {
    return chapter;
  }

  // 检查循环引用
  if (visitedIds.has(chapter.id)) {
    return chapter;
  }

  // 验证 pid 是否为有效数字
  const parentId = Number(chapter.pid);
  if (isNaN(parentId) || parentId <= 0) {
    return chapter;
  }

  // 检查 pid 是否等于当前 id（防止自引用）
  if (parentId === chapter.id) {
    return chapter;
  }

  // 向上查找父级（pid关联上一级的id）
  try {
    // 添加当前节点到已访问集合
    const newVisitedIds = new Set(visitedIds);
    newVisitedIds.add(chapter.id);

    // 获取父级章节（getCourseChapterById内部已处理缓存）
    const parentChapter = await getCourseChapterById(parentId);

    // 递归查找，直到找到课程目录（pid=0）
    return await findParentCourseDirectory(parentChapter, newVisitedIds, maxDepth - 1);
  } catch (error) {
    // 如果查找失败，返回当前节点（降级处理）
    return chapter;
  }
};












