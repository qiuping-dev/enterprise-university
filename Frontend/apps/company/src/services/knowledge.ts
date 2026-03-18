import { getAiCenterAuthHeader } from './aiCenterAuth';

const API_BASE = 'https://api.ai-center.corporate-advisory.cn/api/v1/knowledge/file';

// 固定值：与你抓包一致
const FIXED_MODEL_ID = '8b613758-dbbc-4fc8-82ff-5d20070106a9';
const TOOL = 'aingDesk';

const isAiCenterSyncDebugEnabled = () => {
  // 开发环境默认开启；线上可通过 localStorage 手动开关：
  // localStorage.setItem('debug_ai_center_sync', '1')
  try {
    return Boolean(import.meta.env?.DEV) || localStorage.getItem('debug_ai_center_sync') === '1';
  } catch {
    return false;
  }
};

type AiCenterApiResponse<T = any> = {
  status?: boolean;
  success?: boolean;
  code?: number | string;
  message?: string;
  data?: T;
};

/**
 * 同步文件到 AI Center 知识库
 * - 不影响原上传流程：调用方建议不 await
 * - 只负责把 File 通过 multipart/form-data 上传到 filesUpload
 */
export async function syncKnowledgeFilesToAiCenter(files: File[]) {
  const formData = new FormData();

  files.forEach((file, idx) => {
    // 接口字段约定：files[0], files[1] ...
    formData.append(`files[${idx}]`, file);
  });

  formData.append('model_id', FIXED_MODEL_ID);
  formData.append('tool', TOOL);

  if (isAiCenterSyncDebugEnabled()) {
    // eslint-disable-next-line no-console
    console.info('[AI Center] filesUpload -> start', {
      url: `${API_BASE}/filesUpload`,
      model_id: FIXED_MODEL_ID,
      tool: TOOL,
      files: files.map((f) => ({ name: f.name, size: f.size, type: f.type })),
    });
  }

  const res = await fetch(`${API_BASE}/filesUpload`, {
    method: 'POST',
    headers: getAiCenterAuthHeader(),
    body: formData,
    // 如服务端依赖 cookie，可开启：
    // credentials: 'include',
  });

  // 注意：响应体只能读取一次；这里先读 text，再尝试 parse 成 JSON
  const rawText = await res.text().catch(() => '');
  let data: AiCenterApiResponse | null = null;
  try {
    data = rawText ? (JSON.parse(rawText) as AiCenterApiResponse) : null;
  } catch {
    data = null;
  }

  // 既判断 HTTP 状态，也判断业务状态码（有些接口 HTTP 200 但 body.code=401）
  const businessCode = data?.code != null ? Number(data.code) : undefined;
  const isBusinessOk =
    (typeof data?.success === 'boolean' ? data.success : undefined) === true ||
    (typeof data?.status === 'boolean' ? data.status : undefined) === true ||
    businessCode === 200;

  if (!res.ok || (data && !isBusinessOk)) {
    const msg = data?.message || rawText || `${res.status} ${res.statusText}`;
    throw new Error(`AI Center filesUpload failed: ${msg}`);
  }

  if (isAiCenterSyncDebugEnabled()) {
    // eslint-disable-next-line no-console
    console.info('[AI Center] filesUpload -> success', data);
  }

  return data;
}

