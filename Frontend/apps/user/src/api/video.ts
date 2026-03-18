import request from '../services/request';

// 视频类型
export type VideoType = 'COURSE' | 'STANDALONE' | 'GUEST_SPEECH';

// 视频状态
export type VideoStatus = 'PENDING' | 'PUBLISHED' | 'TAKEN_DOWN';

// 视频信息接口
export interface Video {
  id: number;
  videoName: string;
  videoType: VideoType | string; // 后端可能返回文件格式（如MP4），所以允许string
  videoCategory?: string; // 视频分类：course/independent/guest_speech
  videoUrl: string;
  coverUrl?: string;
  duration?: string;
  fileSize?: number;
  description?: string;
  status: VideoStatus | string; // 后端可能返回小写或拼写错误，所以允许string
  enterpriseId?: number;
  enterpriseName?: string;
  courseId?: number;
  courseName?: string;
  courseChapterId?: number;
  chapterName?: string;
  category?: string;
  tags?: string;
  // 嘉宾讲话相关
  eventName?: string;
  eventTheme?: string;
  eventDate?: string;
  eventLocation?: string;
  // 统计数据
  playCount?: number;
  learnerCount?: number;
  averageRating?: number;
  createdAt?: string;
  updatedAt?: string;
}

// 分页响应
export interface PageResponse<T> {
  total: number;
  page: number;
  pageSize: number;
  list: T[];
}

// 视频统计信息
export interface VideoStatistics {
  totalVideos: number;
  totalPlayCount: number;
  totalLearnerCount: number;
  averageRating: number;
}

// 创建视频请求
export interface CreateVideoRequest {
  enterpriseIds: number[];
  videoType: VideoType;
  // 课程视频
  courseId?: number;
  courseChapterId?: number;
  // 独立视频
  category?: string;
  tags?: string;
  // 嘉宾讲话
  eventName?: string;
  eventTheme?: string;
  eventDate?: string;
  eventLocation?: string;
  // 视频信息
  videoName: string;
  videoUrl: string;
  coverUrl?: string;
  duration?: string;
  fileSize?: number;
  description?: string;
}

// 更新视频请求
export interface UpdateVideoRequest {
  videoName?: string;
  videoUrl?: string;
  coverUrl?: string;
  duration?: string;
  fileSize?: number;
  description?: string;
  status?: VideoStatus;
}

// 获取我的视频列表
export const getMyVideos = async (
  page: number = 1,
  pageSize: number = 10,
  enterpriseId?: number,
  videoType?: VideoType,
  status?: VideoStatus,
  keyword?: string
): Promise<PageResponse<Video>> => {
  const params: any = { page, pageSize };
  if (enterpriseId) params.enterpriseId = enterpriseId;
  if (videoType) params.videoType = videoType;
  if (status) params.status = status;
  if (keyword) params.keyword = keyword;

  const response = await request.get<PageResponse<Video>>('/teacher/videos', { params });
  return response.data;
};

// 获取视频统计信息
export const getVideoStatistics = async (): Promise<VideoStatistics> => {
  const response = await request.get<VideoStatistics>('/teacher/videos/statistics');
  return response.data;
};

// 创建视频
export const createVideo = async (data: CreateVideoRequest): Promise<Video> => {
  const response = await request.post<Video>('/teacher/videos', data);
  return response.data;
};

// 更新视频
export const updateVideo = async (id: number, data: UpdateVideoRequest): Promise<Video> => {
  const response = await request.put<Video>(`/teacher/videos/${id}`, data);
  return response.data;
};

// 删除视频
export const deleteVideo = async (id: number): Promise<void> => {
  await request.delete(`/teacher/videos/${id}`);
};

// 上传视频文件
export const uploadVideoFile = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await request.post<{ url: string }>('/upload/video', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data.url;
};

// 上传封面图片
export const uploadCoverImage = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await request.post<{ url: string }>('/upload/image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data.url;
};

// 获取资源库视频列表（所有企业的非课程视频）
export const getResourceVideos = async (
  page: number = 1,
  pageSize: number = 12,
  videoCategory?: 'independent' | 'guest_speech',
  enterpriseId?: number,
  status: string = 'published',
  keyword?: string
): Promise<PageResponse<Video>> => {
  const params: any = { page, pageSize, status };
  if (videoCategory) params.videoCategory = videoCategory;
  if (enterpriseId) params.enterpriseId = enterpriseId;
  if (keyword) params.keyword = keyword;

  const response = await request.get<PageResponse<Video>>('/resource/videos', { params });
  return response.data;
};

// 获取专题讲座视频列表（快捷接口）
export const getLectureVideos = async (
  page: number = 1,
  pageSize: number = 12,
  enterpriseId?: number,
  keyword?: string
): Promise<PageResponse<Video>> => {
  const params: any = { page, pageSize };
  if (enterpriseId) params.enterpriseId = enterpriseId;
  if (keyword) params.keyword = keyword;

  const response = await request.get<PageResponse<Video>>('/resource/videos/lecture', { params });
  return response.data;
};

// 获取知识分享视频列表（快捷接口）
export const getKnowledgeShareVideos = async (
  page: number = 1,
  pageSize: number = 12,
  enterpriseId?: number,
  keyword?: string
): Promise<PageResponse<Video>> => {
  const params: any = { page, pageSize };
  if (enterpriseId) params.enterpriseId = enterpriseId;
  if (keyword) params.keyword = keyword;

  const response = await request.get<PageResponse<Video>>('/resource/videos/knowledge', { params });
  return response.data;
};

// 记录视频观看（统计播放次数和学习人数）
export interface RecordVideoWatchResponse {
  isFirstWatch: boolean;
  playCount: number;
  learnerCount: number;
}

export const recordVideoWatch = async (videoId: number): Promise<RecordVideoWatchResponse> => {
  const response = await request.post<RecordVideoWatchResponse>(`/course-videos/${videoId}/watch`);
  return response.data;
};

// 获取单个视频的详细统计信息
export interface VideoDetailStatistics {
  playCount: number;
  learnerCount: number;
  averageWatchDuration: string; // 格式：HH:MM:SS
  completionRate: number; // 完播率（0-1）
  averageRating: number;
  shareCount: number;
}

export const getVideoDetailStatistics = async (videoId: number): Promise<VideoDetailStatistics> => {
  const response = await request.get<VideoDetailStatistics>(`/course-videos/${videoId}/statistics`);
  return response.data;
};