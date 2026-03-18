const API_BASE = 'https://api.ai-center.corporate-advisory.cn/api/v1/chat';
const MODEL_ID = '472';
// const TOOL = 'aingDesk';

// 固定值：send2 接口使用的 model_id 和 context_id
const FIXED_MODEL_ID = '8b613758-dbbc-4fc8-82ff-5d20070106a9';
const FIXED_CONTEXT_ID = '6cda4680-0266-11f1-8411-8914d7b8bd49';

// 获取认证token
const getAuthToken = (): string | null => {
  return localStorage.getItem('user_token');
};

// 构建请求头
const getHeaders = (): HeadersInit => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  
  const token = getAuthToken();
  if (token) {
    const bearerToken = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
    headers['Authorization'] = bearerToken;
  }
  
  return headers;
};

export const chatService = {
  create: async (content: string) => {
    try {
      // 第一步：调用 intentTab 接口获取模型信息
      const intentResponse = await fetch(`${API_BASE}/intentTab`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          model_id: MODEL_ID,
          content,
          // tool: TOOL,
        }),
      });
      
      if (!intentResponse.ok) {
        throw new Error(`Chat creation failed: ${intentResponse.statusText}`);
      }
      
      const intentData = await intentResponse.json();
      
      // 第二步：解析响应数据，提取模型信息
      let modelUuid = MODEL_ID;
      
      // 如果 data 是字符串，尝试解析
      if (typeof intentData?.data === 'string') {
        try {
          const parsedData = JSON.parse(intentData.data);
          if (Array.isArray(parsedData) && parsedData.length > 0) {
            // 提取第一个模型的 uuid
            modelUuid = parsedData[0].uuid || parsedData[0].id || MODEL_ID;
          }
        } catch (e) {
          // 解析失败，使用默认值
        }
      } else if (intentData?.data && Array.isArray(intentData.data) && intentData.data.length > 0) {
        // 如果 data 已经是数组
        modelUuid = intentData.data[0].uuid || intentData.data[0].id || MODEL_ID;
      }
      
      // 第三步：intentTab 成功后，调用 send2 接口
      const formData = new FormData();
      // 使用固定的 model_id 和 context_id
      formData.append("model_id", FIXED_MODEL_ID);
      formData.append("context_id", FIXED_CONTEXT_ID);
      formData.append("content", content);
      // formData.append("tool", TOOL);

      // 构建请求头（FormData不需要Content-Type，浏览器会自动设置）
      const headers: HeadersInit = {};
      const token = getAuthToken();
      if (token) {
        const bearerToken = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
        headers['Authorization'] = bearerToken;
      }

      const sendResponse = await fetch(`${API_BASE}/send2`, {
        method: 'POST',
        headers,
        body: formData,
      });

      if (!sendResponse.ok) {
        throw new Error(`Message sending failed: ${sendResponse.statusText}`);
      }

      // 返回 send2 的响应，同时包含 intentTab 的原始数据
      return {
        ...intentData,
        sendResponse,
        modelUuid
      };
    } catch (error) {
      throw error;
    }
  },

  send: async (_contextId: string, content: string) => {
    try {
      const formData = new FormData();
      // 使用固定的 model_id 和 context_id（不再使用传入的 contextId 参数）
      formData.append("model_id", FIXED_MODEL_ID);
      formData.append("context_id", FIXED_CONTEXT_ID);
      formData.append("content", content);
      // formData.append("tool", TOOL);

      // 构建请求头（FormData不需要Content-Type，浏览器会自动设置）
      const headers: HeadersInit = {};
      const token = getAuthToken();
      if (token) {
        const bearerToken = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
        headers['Authorization'] = bearerToken;
      }

      const response = await fetch(`${API_BASE}/send2`, {
        method: 'POST',
        headers,
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Message sending failed: ${response.statusText}`);
      }

      return response;
    } catch (error) {
      throw error;
    }
  }
};

