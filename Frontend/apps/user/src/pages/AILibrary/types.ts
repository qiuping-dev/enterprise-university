// 分类信息（后端返回）
export interface CategoryInfo {
  id: number;
  code: string;
  name: string;
}

// 章节信息（后端返回）
export interface Chapter {
  id: number;
  title: string;
  content: string;
  duration?: string;
}

// 书籍列表项（后端返回）
export interface BookListItem {
  id: number;
  title: string;
  author?: string;
  organization?: string;
  cover?: string;
  description?: string;
  pages?: number;
  publishYear?: number;
  readingProgress?: number;
  isFavorite?: boolean;
  tags?: string[];
  summary?: string;
  category?: CategoryInfo;
}

// 书籍详情（后端返回）
export interface BookDetail extends Omit<BookListItem, 'readingProgress'> {
  chapters?: Chapter[];
  pdfUrl?: string;
  readingProgress?: {
    currentChapterId?: number;
    currentPage: number;
  };
}

// 前端使用的 Book 接口（兼容原有代码）
export interface Book {
  id: number;
  title: string;
  author: string;
  organization: string;
  cover: string;
  category: string;
  rating: number;
  description: string;
  pages: number;
  publishYear: number;
  readingProgress?: number;
  isFavorite?: boolean;
  tags: string[];
  summary: string;
  chapters: Chapter[];
  type: 'report' | 'research' | 'whitepaper' | 'analysis';
  pdfUrl?: string; // PDF文件URL
}

export interface AIInsight {
  type: 'summary' | 'keypoints' | 'trend' | 'risk' | 'recommendation';
  title: string;
  content: string;
  confidence: number;
}

export interface Message {
  id: number;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

export type View = 'home' | 'reading' | 'library' | 'search';

import type { Icon } from '@phosphor-icons/react';

export interface Category {
  id: string;
  name: string;
  icon: Icon;
}

export interface UploadMetadata {
  title: string;
  author: string;
  organization: string;
  category: string;
  description: string;
  tags: string;
}

