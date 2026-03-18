import request from '../services/request';

/**
 * 后端返回的培训课程实体
 */
export interface TrainingCourse {
  id: number;
  companyId: number;
  name: string;
  introduction?: string | null;
  coverImage?: string | null;
  chapterCount: number;
  totalDuration?: string | null;
  createTime: string;
  updateTime: string;
}

/**
 * 后端返回的视频章节实体
 */
export interface VideoChapter {
  id: number;
  courseId: number;
  name: string;
  introduction?: string | null;
  videoPath: string;
  duration?: string | null;
  sortOrder: number;
  createTime: string;
  updateTime: string;
}

/**
 * 获取课程列表
 * @param companyId 企业ID
 * @returns Promise<ApiResponse<TrainingCourse[]>>
 */
export function getTrainingCourses(companyId: number) {
  return request.get<TrainingCourse[]>('/training-courses', {
    params: { companyId },
  });
}

/**
 * 获取课程详情（包含章节列表）
 * @param id 课程ID
 * @returns Promise<ApiResponse<{ course: TrainingCourse; chapters: VideoChapter[] }>>
 */
export function getTrainingCourseById(id: number) {
  return request.get<{ course: TrainingCourse; chapters: VideoChapter[] }>(`/training-courses/${id}`);
}

/**
 * 获取课程下的所有章节
 * @param courseId 课程ID
 * @returns Promise<ApiResponse<VideoChapter[]>>
 */
export function getChaptersByCourseId(courseId: number) {
  return request.get<VideoChapter[]>(`/training-courses/${courseId}/chapters`);
}

