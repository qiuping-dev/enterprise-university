/**
 * 文件上传相关接口
 */

/**
 * 上传文件到OSS
 * @param file 要上传的文件
 * @returns Promise<string> 返回上传后的文件URL
 */
export async function uploadFile(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('apiKey', 'c6d7ab55-fdc1-47b8-aebf-42a33aec5acb');

  try {
    const response = await fetch('https://doc.corporate-advisory.cn/api/v1/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`上传失败: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    
    // 根据API响应结构返回URL
    if (result.data && result.data.url) {
      return result.data.url;
    } else if (result.url) {
      return result.url;
    } else {
      throw new Error('上传成功但未返回文件URL');
    }
  } catch (error: any) {
    console.error('文件上传失败:', error);
    throw new Error(error.message || '文件上传失败，请稍后重试');
  }
}

