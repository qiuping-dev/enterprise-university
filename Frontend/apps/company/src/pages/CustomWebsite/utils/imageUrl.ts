/**
 * 构建完整的图片URL
 * @param filePath 文件路径（相对路径或完整URL）
 * @param previewBaseUrl 预览域名前缀，默认为 'https://doc.corporate-advisory.cn/'
 * @returns 完整的图片URL
 */
export function getImageUrl(
  filePath: string | undefined | null,
  previewBaseUrl: string = 'https://doc.corporate-advisory.cn/'
): string {
  if (!filePath) return '';
  
  // 如果是 base64 数据 URL（data:image/... 或 data:video/...），直接返回
  if (filePath.startsWith('data:')) {
    return filePath;
  }
  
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
