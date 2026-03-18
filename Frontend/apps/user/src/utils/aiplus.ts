const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
  || (import.meta.env.DEV ? '/api' : 'https://api.wcu.corporate-advisory.cn/api');

function getCurrentUrl(): string {
  return `${window.location.origin}${window.location.pathname}${window.location.search}${window.location.hash}`;
}

function getAiPlusLogoutUrl(): string {
  return 'https://login.aiplusglobal.cn/auth/logout';
}

export async function buildAiPlusLoginUrl(options: {
  app?: 'user' | 'office';
  redirectUrl?: string;
  [key: string]: any;
} = {}): Promise<string> {
  const app = options.app || 'user';
  const redirectUrl = options.redirectUrl || getCurrentUrl();
  const query = new URLSearchParams();
  query.set('app', app);
  query.set('redirect_url', redirectUrl);

  Object.entries(options).forEach(([key, value]) => {
    if (['app', 'redirectUrl'].includes(key)) {
      return;
    }
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  });

  const response = await fetch(`${API_BASE_URL}/auth/login-url?${query.toString()}`, {
    credentials: 'include',
  });
  if (!response.ok) {
    throw new Error('获取 AiPlus 登录链接失败');
  }
  const payload = await response.json();
  const loginUrl = payload?.data;
  if (!loginUrl) {
    throw new Error(payload?.message || '获取 AiPlus 登录链接失败');
  }
  return loginUrl;
}

export function redirectToAiPlusLogin(options: {
  app?: 'user' | 'office';
  redirectUrl?: string;
  [key: string]: any;
} = {}): void {
  void buildAiPlusLoginUrl(options)
    .then((loginUrl) => {
      window.location.href = loginUrl;
    })
    .catch((error) => {
      // 保持抛错可见，避免静默失败造成空白页。
      console.error('AiPlus login redirect failed', error);
    });
}

export function redirectToAiPlusLogout(options: {
  app?: 'user' | 'office';
  redirectUrl?: string;
  [key: string]: any;
} = {}): void {
  void buildAiPlusLoginUrl(options)
    .then((loginUrl) => {
      const logoutUrl = new URL(getAiPlusLogoutUrl());
      logoutUrl.searchParams.set('redirect_uri', loginUrl);
      window.location.href = logoutUrl.toString();
    })
    .catch((error) => {
      console.error('AiPlus logout redirect failed', error);
    });
}
