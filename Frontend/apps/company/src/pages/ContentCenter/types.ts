// 章节内容文件
export interface ChapterFile {
  id: string;
  title: string;
  fileName: string;
  fileTitle: string; // 后端返回的文件标题
  fileUrl: string;
  fileType: 'pdf' | 'ppt' | 'pptx' | 'doc' | 'docx';
  fileSize: string;
  pageCount: number;
  uploadDate: Date;
  status: 'processing' | 'completed' | 'failed';
  processingProgress?: number;
}

// 章节
export interface Chapter {
  id: string;
  title: string;
  files: ChapterFile[];
  uploadDate: Date;
  needExam?: boolean;
  examType?: 'course' | 'random';
  selectedExamIds?: number[];
}

// 目录（课件目录）- 支持嵌套结构
export interface CoursewareDirectory {
  id: string;
  title: string;
  description: string;
  chapters: Chapter[]; // 章节列表
  subdirectories?: CoursewareDirectory[]; // 子目录列表（递归）
  files?: ChapterFile[]; // 目录下的直接文件
  uploadDate: Date;
  thumbnail?: string;
  needExam?: boolean;
  examType?: 'course' | 'random';
  selectedExamIds?: number[];
}

// 课件（保持向后兼容，但实际使用目录结构）
export interface Courseware {
  id: string;
  title: string;
  description: string;
  fileName: string;
  fileUrl: string;
  fileType: 'pdf' | 'ppt' | 'pptx' | 'doc' | 'docx';
  fileSize: string;
  pageCount: number;
  uploadDate: Date;
  status: 'processing' | 'completed' | 'failed';
  processingProgress?: number;
  thumbnail?: string;
}

// 视频项
export interface VideoItem {
  id: string;
  title: string;
  videoUrl: string;
  duration: string;
  uploadDate: Date;
}

// 视频章节（包含多个视频）
export interface VideoChapter {
  id: string;
  title: string;
  introduction: string;
  videos: VideoItem[]; // 章节下的所有视频
  duration: string; // 章节总时长
  uploadDate: Date;
}

// 课程（视频课程目录）
export interface Course {
  id: string;
  title: string;
  introduction: string;
  thumbnail?: string;
  chapters: VideoChapter[];
  uploadDate: Date;
  coursewareId: string;
}

