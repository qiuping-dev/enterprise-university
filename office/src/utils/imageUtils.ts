/**
 * 图片URL处理工具函数
 * 封装图片URL构建逻辑，方便后续调用，减少冗余代码
 */

/**
 * 构建完整的图片预览URL
 * @param filePath 文件路径（相对路径或完整URL）
 * @param previewBaseUrl 预览域名前缀，默认为 'https://doc.corporate-advisory.cn/'
 * @returns 完整的图片URL
 */
export function getImageUrl(
  filePath: string,
  previewBaseUrl: string = 'https://doc.corporate-advisory.cn/'
): string {
  if (!filePath) return '';
  
  // 如果filePath已经是完整URL，直接返回
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return filePath;
  }
  
  // 规范化baseUrl：确保不以/结尾
  const normalizedBaseUrl = previewBaseUrl.endsWith('/') 
    ? previewBaseUrl.slice(0, -1) 
    : previewBaseUrl;
  
  // 规范化filePath：确保以/开头
  const normalizedPath = filePath.startsWith('/') ? filePath : `/${filePath}`;
  
  // 拼接完整URL
  return `${normalizedBaseUrl}${normalizedPath}`;
}

/**
 * 判断是否为图片文件
 * @param filePath 文件路径
 * @param fileName 文件名（可选）
 * @returns 是否为图片文件
 */
export function isImageFile(filePath: string, fileName?: string): boolean {
  return /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(filePath) || 
         (fileName ? /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(fileName) : false);
}



















