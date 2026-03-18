/**
 * AI Center 鉴权（企业端）
 *
 * 目标：让所有 AI Center 相关接口（对话 / 知识库上传等）使用同一套 token 选择逻辑，
 * 避免出现“对话能用、上传 401”或“上传能用、对话 401”的不一致问题。
 *
 * 说明：
 * - 企业端 AI Center 统一只认本地 company_token。
 */

export function getAiCenterAuthToken(): string | null {
  return localStorage.getItem('company_token');
}

export function getAiCenterAuthHeader(): HeadersInit {
  const token = getAiCenterAuthToken();
  if (!token) return {};
  const bearerToken = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
  return { Authorization: bearerToken };
}

export function getAiCenterJsonHeaders(): HeadersInit {
  return {
    'Content-Type': 'application/json',
    ...getAiCenterAuthHeader(),
  };
}

