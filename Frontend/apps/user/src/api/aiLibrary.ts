import request from '../services/request';
import type { ApiResponse } from '../services/request';

/**
 * AI图书馆 - 获取分类列表
 * @param includeUserCreated 是否包含用户创建的分类（默认true）
 * @returns Promise<ApiResponse> 返回分类列表
 */
export function getAiLibraryCategories(includeUserCreated: boolean = true): Promise<ApiResponse<any[]>> {
  return request.get('/ai-library/categories', {
    params: { includeUserCreated },
  });
}

/**
 * AI图书馆 - 获取书籍列表（支持分页）
 * @param params 查询参数
 * @returns Promise<ApiResponse> 返回分页的书籍列表
 */
export function getAiLibraryBooks(params: {
  categoryId?: number;
  keyword?: string;
  page?: number;
  pageSize?: number;
  sort?: string;
}): Promise<ApiResponse<{
  total: number;
  page: number;
  pageSize: number;
  list: any[];
}>> {
  return request.get('/ai-library/books', {
    params,
  });
}

/**
 * AI图书馆 - 获取书籍详情
 * @param bookId 书籍ID
 * @returns Promise<ApiResponse> 返回书籍详情
 */
export function getAiLibraryBookDetail(bookId: number): Promise<ApiResponse<any>> {
  return request.get(`/ai-library/books/${bookId}`);
}

/**
 * AI图书馆 - 收藏/取消收藏书籍
 * @param bookId 书籍ID
 * @param action 操作类型：'add' 或 'remove'
 * @returns Promise<ApiResponse> 返回操作结果
 */
export function favoriteAiLibraryBook(bookId: number, action: 'add' | 'remove'): Promise<ApiResponse<any>> {
  return request.post(`/ai-library/books/${bookId}/favorite`, {
    action,
  });
}

/**
 * AI图书馆 - 更新阅读进度
 * @param bookId 书籍ID
 * @param currentChapterId 当前章节ID（可选）
 * @param currentPage 当前页数
 * @returns Promise<ApiResponse> 返回更新后的阅读进度
 */
export function updateReadingProgress(
  bookId: number,
  currentPage: number,
  currentChapterId?: number
): Promise<ApiResponse<any>> {
  return request.put(`/ai-library/books/${bookId}/reading-progress`, {
    currentChapterId,
    currentPage,
  });
}

/**
 * AI图书馆 - 获取AI推荐书籍列表
 * @param limit 推荐数量（默认4）
 * @returns Promise<ApiResponse> 返回推荐书籍列表
 */
export function getAiLibraryRecommendations(limit: number = 4): Promise<ApiResponse<any[]>> {
  return request.get('/ai-library/recommendations', {
    params: { limit },
  });
}

/**
 * AI图书馆 - 创建分类
 * @param name 分类名称
 * @param code 分类代码（可选，如果不提供会自动生成）
 * @returns Promise<ApiResponse> 返回创建的分类
 */
export function createAiLibraryCategory(name: string, code?: string): Promise<ApiResponse<any>> {
  return request.post('/ai-library/categories', {
    name,
    code,
  });
}

/**
 * AI图书馆 - 上传报告接口
 * 注意：此接口需要先将PDF文件上传到OSS，然后直接传递URL给后端
 * @param pdfUrl PDF文件在OSS上的URL
 * @param pdfFilename PDF文件名
 * @param coverUrl 封面图片在OSS上的URL（可选）
 * @param coverFilename 封面文件名（可选）
 * @param title 报告标题
 * @param author 作者（可选）
 * @param organization 发布机构（可选）
 * @param categoryId 分类ID
 * @param categoryCode 分类代码（如果用户新增分类）
 * @param categoryName 分类名称（如果用户新增分类）
 * @param description 描述（可选）
 * @param tags 标签，逗号分隔（可选）
 * @returns Promise<ApiResponse> 返回上传结果
 */
export async function uploadAiLibraryBook(params: {
  pdfUrl: string;
  pdfFilename: string;
  coverUrl?: string;
  coverFilename?: string;
  title: string;
  author?: string;
  organization?: string;
  categoryId: number;
  categoryCode?: string;
  categoryName?: string;
  description?: string;
  tags?: string;
}): Promise<ApiResponse<any>> {
  // 直接传递URL，不下载文件
  const requestData: any = {
    pdfUrl: params.pdfUrl,
    pdfFilename: params.pdfFilename,
    title: params.title,
    categoryId: params.categoryId,
  };
  
  if (params.coverUrl) {
    requestData.coverUrl = params.coverUrl;
  }
  
  if (params.coverFilename) {
    requestData.coverFilename = params.coverFilename;
  }
  
  if (params.author) {
    requestData.author = params.author;
  }
  
  if (params.organization) {
    requestData.organization = params.organization;
  }
  
  if (params.categoryCode) {
    requestData.categoryCode = params.categoryCode;
  }
  
  if (params.categoryName) {
    requestData.categoryName = params.categoryName;
  }
  
  if (params.description) {
    requestData.description = params.description;
  }
  
  if (params.tags) {
    requestData.tags = params.tags;
  }

  return request.post('/ai-library/books/upload-by-url', requestData);
}

// 重新导出 uploadFile 函数
export { uploadFile } from '../services/api';
