/**
 * 根据当前域名动态获取回调地址
 * 
 * 重要说明：
 * - 本地开发时使用 dev 环境后端作为回调地址
 * - 因为 AiPlus 服务器无法回调到 localhost（AiPlus 的 localhost 是它自己的服务器）
 * - 配合 redirect_url 参数，登录后会正确跳回本地前端
 * 
 * @returns 回调地址
 */
function getCallbackUrl(): string {
  const hostname = window.location.hostname;
  
  // 判断是否为本地开发环境
  const isLocal = hostname === 'localhost' || 
                  hostname === '127.0.0.1' ||
                  hostname.startsWith('192.168.') ||
                  hostname.startsWith('10.');
  
  // 判断是否为dev环境（测试环境）
  const isDev = hostname.includes('dev.') || hostname.includes('.dev.');
  
  if (isLocal || isDev) {
    // 本地开发和dev环境都使用 dev 后端
    // 本地开发必须使用 dev 后端，因为 AiPlus 无法回调到 localhost
    return 'https://dev.api.wcu.corporate-advisory.cn/api/auth/callback';
  } else {
    return 'https://api.wcu.corporate-advisory.cn/api/auth/callback';
  }
}

/**
 * 根据当前域名动态获取前端地址（用于登录后重定向）
 * 确保登录后返回到正确的环境，解决dev环境登录后跳转到正式环境的问题
 * @returns 前端地址
 */
function getCurrentFrontendUrl(): string {
  const hostname = window.location.hostname;
  const protocol = window.location.protocol;
  const port = window.location.port;
  
  // 判断是否为本地开发环境
  const isLocal = hostname === 'localhost' || 
                  hostname === '127.0.0.1' ||
                  hostname.startsWith('192.168.') ||
                  hostname.startsWith('10.');
  
  // 判断是否为dev环境（测试环境）
  const isDev = hostname.includes('dev.') || hostname.includes('.dev.');
  
  if (isLocal) {
    // 本地环境：使用当前地址（包含端口，前端默认5173）
    return port ? `${protocol}//${hostname}:${port}/` : `${protocol}//${hostname}/`;
  } else if (isDev) {
    // dev环境：返回dev前端地址
    return 'https://dev.company.wcu.aiplusglobal.cn/';
  } else {
    // 正式环境：返回正式前端地址
    return 'https://company.wcu.aiplusglobal.cn/';
  }
}

/**
 * 根据当前域名动态获取AiPlus登录URL
 * @returns AiPlus登录URL（包含 /auth/login 路径）
 */
function getAiPlusLoginUrl(): string {
  const hostname = window.location.hostname;
  
  const isLocal = hostname === 'localhost' || 
                  hostname === '127.0.0.1' ||
                  hostname.startsWith('192.168.') ||
                  hostname.startsWith('10.');
  
  // 判断是否为dev环境（测试环境）
  const isDev = hostname.includes('dev.') || hostname.includes('.dev.');
  
  if (isDev || isLocal) {
    // 测试环境使用dev的AiPlus
    return 'https://dev.ai-plus.corporate-advisory.cn/auth/login';
  } else {
    // 生产环境使用正式的AiPlus
    return 'https://aiplusglobal.cn/auth/login';
  }
}

/**
 * 构建AiPlus登录URL
 * @param options 登录选项
 * @returns 完整的登录URL
 */
export function buildAiPlusLoginUrl(options: {
  loginType?: 'personal' | 'enterprise' | 'logout';
  app?: string;
  lang?: string;
  redirectUrl?: string;
  refer?: string;
  [key: string]: any; // 支持其他自定义参数
} = {}): string {
  // 从环境变量获取appId（如果未配置，使用默认值）
  const appId = import.meta.env.VITE_AIPLUS_APP_ID || '153cdc1258c13090';
  
  // 根据当前域名动态获取登录URL和回调地址
  const loginUrl = getAiPlusLoginUrl();
  const callbackUrl = getCallbackUrl();

  // 验证配置
  if (!appId) {
    throw new Error('AiPlus应用ID未配置，请检查环境变量 VITE_AIPLUS_APP_ID');
  }

  // 确保URL格式正确（移除末尾的斜杠，但保留路径）
  const baseUrl = loginUrl.replace(/\/$/, '');

  // 获取登录后的跳转地址
  const redirectUrl = options.redirectUrl || getCurrentFrontendUrl();

  // 构建回调地址（target_url）
  // 重要：redirect_url 必须编码到 target_url 中，因为 AiPlus 不会把登录 URL 的参数传递给回调地址
  // 如果是登出，使用logout-callback而不是callback
  let targetUrl = callbackUrl;
  if (options.loginType === 'logout') {
    // 登出时使用logout-callback接口
    targetUrl = callbackUrl.replace('/auth/callback', '/auth/logout-callback');
  }
  
  // 添加app参数到回调地址（如果提供）
  if (options.app) {
    const separator = targetUrl.includes('?') ? '&' : '?';
    targetUrl += `${separator}app=${encodeURIComponent(options.app)}`;
  }
  
  // 添加redirect_url参数到回调地址
  const separator = targetUrl.includes('?') ? '&' : '?';
  targetUrl += `${separator}redirect_url=${encodeURIComponent(redirectUrl)}`;

  // 构建URL参数
  // 登出时统一使用logout，让AiPlus处理token过期（按照AiPlus文档要求）
  let loginType = options.loginType || 'enterprise';
  if (loginType === 'logout') {
    // 登出时统一使用logout，让AiPlus处理token过期
    loginType = 'logout';
  }
  
  const params = new URLSearchParams();
  params.append('appId', appId);
  params.append('login_type', loginType);
  params.append('target_url', targetUrl);
  params.append('p', '1');

  params.append('refer', 'C&ASPCODE');

  // 添加自定义参数
  Object.keys(options).forEach(key => {
    // 排除已处理的参数
    if (!['loginType', 'app', 'redirectUrl', 'refer'].includes(key)) {
      const value = options[key];
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    }
  });

  return `${baseUrl}?${params.toString()}`;
}

/**
 * 跳转到AiPlus登录页面
 * @param options 登录选项
 */
export function redirectToAiPlusLogin(options: {
  loginType?: 'personal' | 'enterprise' | 'logout';
  app?: string;
  lang?: string;
  redirectUrl?: string;
  refer?: string;
  [key: string]: any;
} = {}): void {
  const loginUrl = buildAiPlusLoginUrl(options);
  window.location.href = loginUrl;
}
