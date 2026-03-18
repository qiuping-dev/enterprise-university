import axios from 'axios';
import type { EnterpriseInfo } from '../api/types/company';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? '/api' : 'https://api.wcu.corporate-advisory.cn/api');

const authClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: true,
});

authClient.interceptors.request.use(config => {
  if (config.data instanceof FormData) {
    if (config.headers) {
      delete config.headers['Content-Type'];
    }
    return config;
  }

  if (config.headers && !config.headers['Content-Type']) {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
});

export const COMPANY_TOKEN_KEY = 'company_token';
export const COMPANY_LEGACY_TOKEN_KEY = 'company_login_token';
export const COMPANY_USER_KEY = 'company_user';
export const COMPANY_USER_ID_KEY = 'company_userId';
export const COMPANY_ENTERPRISE_INFO_KEY = 'company_enterpriseInfo';
export const COMPANY_REGISTRATION_DRAFT_KEY = 'company_registration_draft';

const LOCAL_ACCOUNTS_KEY = 'company_local_accounts';
const LOCAL_TOKEN_PREFIX = 'local-company-token-';

export interface CompanyAuthUser {
  id?: number;
  userId: string;
  username: string;
  enterpriseId?: number;
  enterpriseName?: string;
  phone?: string;
  email?: string;
  isLocalAccount?: boolean;
}

export interface CompanyRegisterPayload {
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
  password: string;
  countryCode: string;
  creditCode: string;
  legalPersonName: string;
  companyAddress: string;
  businessLicenseUrl: string;
  legalRepIdCardFrontUrl: string;
  legalRepIdCardBackUrl: string;
  idCardName?: string;
  idCardNumber?: string;
  idCardAddress?: string;
  idCardValidPeriod?: string;
  operatorIdCardUrl?: string;
  authorizationLetterUrl?: string;
  agreedToTerms: boolean;
}

export interface CompanyResetPasswordPayload {
  countryCode?: string;
  phone?: string;
  email?: string;
  newPassword: string;
}

export type CompanyLoginPayload =
  | {
      type: 'password';
      account: string;
      password: string;
      rememberMe?: boolean;
    }
  | {
      type: 'code';
      channel: 'sms';
      phone: string;
      code: string;
      countryCode: string;
    }
  | {
      type: 'code';
      channel: 'voice';
      phone: string;
      code: string;
      countryCode: string;
    }
  | {
      type: 'code';
      channel: 'email';
      email: string;
      code: string;
    };

export interface CompanyAuthResult {
  token: string;
  user: CompanyAuthUser;
  enterpriseInfo: EnterpriseInfo;
  source: 'server' | 'local';
}

interface LocalCompanyAccount {
  id: string;
  enterpriseId: number;
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
  password: string;
  countryCode: string;
  creditCode: string;
  legalPersonName: string;
  companyAddress: string;
  businessLicenseUrl: string;
  legalRepIdCardFrontUrl: string;
  legalRepIdCardBackUrl: string;
  operatorIdCardUrl?: string;
  authorizationLetterUrl?: string;
  agreedToTerms: boolean;
  applicationStatus: -1 | 0 | 1 | 2;
  createdAt: string;
}

function normalizeApiData<T>(payload: unknown): T {
  const value = payload as { data?: { data?: T } | T };
  const nestedData = value?.data;
  
  // 如果 nestedData 是一个对象且包含 data 属性
  if (nestedData && typeof nestedData === 'object' && 'data' in nestedData) {
    const nested = nestedData as Record<string, unknown>;
    // 只有当 nestedData 不包含企业信息字段时才解包 data.data
    // 如果 nestedData 本身就是企业信息（包含 id, name, creditCode 等），直接返回它
    const hasEnterpriseFields = 'id' in nested && ('name' in nested || 'creditCode' in nested);
    if (hasEnterpriseFields) {
      return nestedData as T;
    }
    return (nested.data as T);
  }
  return (nestedData as T) ?? (payload as T);
}

function getStoredAccounts(): LocalCompanyAccount[] {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStoredAccounts(accounts: LocalCompanyAccount[]) {
  localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
}

function buildLocalToken(accountId: string) {
  return `${LOCAL_TOKEN_PREFIX}${accountId}`;
}

function buildEnterpriseInfo(account: LocalCompanyAccount): EnterpriseInfo {
  return {
    id: account.enterpriseId,
    name: account.companyName,
    code: account.creditCode,
    creditCode: account.creditCode,
    address: account.companyAddress,
    phone: account.phone,
    email: account.email,
    data: {
      legalPersonName: account.legalPersonName,
      applicationStatus: account.applicationStatus,
      isLocalAccount: true,
      businessLicenseUrl: account.businessLicenseUrl,
      legalRepIdCardFrontUrl: account.legalRepIdCardFrontUrl,
      legalRepIdCardBackUrl: account.legalRepIdCardBackUrl,
      operatorIdCardUrl: account.operatorIdCardUrl,
      authorizationLetterUrl: account.authorizationLetterUrl,
    },
  };
}

function buildUser(account: LocalCompanyAccount): CompanyAuthUser {
  return {
    id: account.enterpriseId,
    userId: String(account.enterpriseId),
    username: account.contactName,
    enterpriseId: account.enterpriseId,
    enterpriseName: account.companyName,
    phone: account.phone,
    email: account.email,
    isLocalAccount: true,
  };
}

function findLocalAccountByToken(token: string | null): LocalCompanyAccount | null {
  if (!token || !isLocalCompanyToken(token)) {
    return null;
  }

  const accountId = token.replace(LOCAL_TOKEN_PREFIX, '');
  const account = getStoredAccounts().find(item => item.id === accountId);
  return account ?? null;
}

function findLocalAccountByAccount(account: string) {
  const keyword = account.trim().toLowerCase();
  return getStoredAccounts().find(item => {
    return item.phone === keyword || item.email.toLowerCase() === keyword;
  });
}

function findLocalAccountByEmail(email: string) {
  const keyword = email.trim().toLowerCase();
  return getStoredAccounts().find(item => item.email.toLowerCase() === keyword);
}

function ensureUniqueLocalAccount(payload: CompanyRegisterPayload) {
  const accounts = getStoredAccounts();
  const phoneExists = accounts.some(item => item.phone === payload.phone);
  if (phoneExists) {
    throw new Error('该手机号已注册，请直接登录');
  }

  const emailExists = accounts.some(
    item => item.email.toLowerCase() === payload.email.trim().toLowerCase(),
  );
  if (emailExists) {
    throw new Error('该邮箱已注册，请直接登录');
  }

  const creditCodeExists = accounts.some(item => item.creditCode === payload.creditCode);
  if (creditCodeExists) {
    throw new Error('该统一社会信用代码已提交过注册资料');
  }
}

function shouldFallbackToLocal(error: unknown) {
  if (!axios.isAxiosError(error)) {
    return false;
  }

  const status = error.response?.status;
  if (!status) {
    return true;
  }

  return [404, 405, 502, 503, 504].includes(status);
}

function createLocalAccount(payload: CompanyRegisterPayload) {
  ensureUniqueLocalAccount(payload);

  const now = Date.now();
  const account: LocalCompanyAccount = {
    id: `${now}`,
    enterpriseId: now,
    companyName: payload.companyName.trim(),
    contactName: payload.contactName.trim(),
    phone: payload.phone.trim(),
    email: payload.email.trim(),
    password: payload.password,
    countryCode: payload.countryCode,
    creditCode: payload.creditCode.trim().toUpperCase(),
    legalPersonName: payload.legalPersonName.trim(),
    companyAddress: payload.companyAddress.trim(),
    businessLicenseUrl: payload.businessLicenseUrl,
    legalRepIdCardFrontUrl: payload.legalRepIdCardFrontUrl,
    legalRepIdCardBackUrl: payload.legalRepIdCardBackUrl,
    operatorIdCardUrl: payload.operatorIdCardUrl,
    authorizationLetterUrl: payload.authorizationLetterUrl,
    agreedToTerms: payload.agreedToTerms,
    applicationStatus: 0,
    createdAt: new Date().toISOString(),
  };

  const accounts = getStoredAccounts();
  accounts.unshift(account);
  saveStoredAccounts(accounts);
}

function resetLocalAccountPassword(payload: CompanyResetPasswordPayload) {
  const accounts = getStoredAccounts();
  let targetIndex = -1;

  if (payload.phone) {
    const phone = payload.phone.trim();
    targetIndex = accounts.findIndex(item => item.phone === phone);
    if (targetIndex < 0) {
      throw new Error('该手机号未注册，请先完成企业注册');
    }
  } else if (payload.email) {
    const email = payload.email.trim().toLowerCase();
    targetIndex = accounts.findIndex(item => item.email.toLowerCase() === email);
    if (targetIndex < 0) {
      throw new Error('该邮箱未注册，请先完成企业注册');
    }
  } else {
    throw new Error('请提供手机号或邮箱');
  }

  accounts[targetIndex] = {
    ...accounts[targetIndex],
    password: payload.newPassword,
  };
  saveStoredAccounts(accounts);
}

function loginWithLocalAccount(account: LocalCompanyAccount): CompanyAuthResult {
  return {
    token: buildLocalToken(account.id),
    user: buildUser(account),
    enterpriseInfo: buildEnterpriseInfo(account),
    source: 'local',
  };
}

function loginLocally(payload: CompanyLoginPayload): CompanyAuthResult {
  if (payload.type === 'password') {
    const account = findLocalAccountByAccount(payload.account);
    if (!account || account.password !== payload.password) {
      throw new Error('账号或密码错误');
    }
    return loginWithLocalAccount(account);
  }

  const account =
    payload.channel === 'email'
      ? findLocalAccountByEmail(payload.email)
      : getStoredAccounts().find(item => item.phone === payload.phone.trim());

  if (!account) {
    throw new Error(payload.channel === 'email' ? '该邮箱未注册，请先完成企业注册' : '该手机号未注册，请先完成企业注册');
  }

  return loginWithLocalAccount(account);
}

function extractServerUser(data: Record<string, unknown>): CompanyAuthUser {
  const userData = (data.user ?? data.userToken ?? data.currentUser ?? data) as Record<string, unknown>;
  const enterpriseIdValue = userData.enterpriseId ?? data.enterpriseId ?? userData.id;

  return {
    id: typeof userData.id === 'number' ? userData.id : undefined,
    userId: String(userData.userId ?? userData.id ?? enterpriseIdValue ?? ''),
    username: String(userData.username ?? userData.name ?? userData.contactName ?? '企业用户'),
    enterpriseId:
      enterpriseIdValue !== undefined && enterpriseIdValue !== null
        ? Number(enterpriseIdValue)
        : undefined,
    enterpriseName: String(
      userData.enterpriseName ?? data.enterpriseName ?? data.companyName ?? '',
    ),
    phone: typeof userData.phone === 'string' ? userData.phone : undefined,
    email: typeof userData.email === 'string' ? userData.email : undefined,
  };
}

function extractServerEnterpriseInfo(data: Record<string, unknown>, user: CompanyAuthUser): EnterpriseInfo {
  // API 返回的企业信息可能在 enterpriseInfo/enterprise 嵌套对象中，也可能直接在 data 根级别
  const enterprise = (data.enterpriseInfo ?? data.enterprise ?? data) as Record<string, unknown>;
  const code = enterprise.creditCode ?? enterprise.code ?? data.creditCode;

  // 提取嵌套的 data 对象（包含 legalPersonName, applicationStatus, businessLicenseUrl 等）
  const nestedData = (enterprise.data ?? {}) as Record<string, unknown>;

  return {
    id:
      enterprise.id !== undefined && enterprise.id !== null
        ? Number(enterprise.id)
        : user.enterpriseId,
    name: String(enterprise.name ?? data.companyName ?? user.enterpriseName ?? ''),
    code: code ? String(code) : undefined,
    creditCode: code ? String(code) : undefined,
    address: typeof enterprise.address === 'string' ? enterprise.address : undefined,
    phone: typeof enterprise.phone === 'string' ? enterprise.phone : user.phone,
    email: typeof enterprise.email === 'string' ? enterprise.email : user.email,
    // 保存完整的嵌套数据，包含 legalPersonName, applicationStatus, businessLicenseUrl 等
    data: {
      ...nestedData,
      // 确保关键字段存在
      legalPersonName: nestedData.legalPersonName,
      applicationStatus: nestedData.applicationStatus,
      businessLicenseUrl: nestedData.businessLicenseUrl,
      legalRepIdCardFrontUrl: nestedData.legalRepIdCardFrontUrl,
      legalRepIdCardBackUrl: nestedData.legalRepIdCardBackUrl,
      operatorIdCardUrl: nestedData.operatorIdCardUrl,
      authorizationLetterUrl: nestedData.authorizationLetterUrl,
      isLocalAccount: nestedData.isLocalAccount ?? false,
    },
  };
}

export function getCompanyToken() {
  return localStorage.getItem(COMPANY_TOKEN_KEY);
}

export function isLocalCompanyToken(token: string | null) {
  return Boolean(token && token.startsWith(LOCAL_TOKEN_PREFIX));
}

export function getLocalAuthenticatedAccount() {
  return findLocalAccountByToken(getCompanyToken());
}

export function getLocalApplicationStatus() {
  return getLocalAuthenticatedAccount()?.applicationStatus ?? null;
}

export function clearCompanyAuthStorage() {
  localStorage.removeItem(COMPANY_TOKEN_KEY);
  localStorage.removeItem(COMPANY_LEGACY_TOKEN_KEY);
  localStorage.removeItem(COMPANY_USER_KEY);
  localStorage.removeItem(COMPANY_USER_ID_KEY);
  localStorage.removeItem(COMPANY_ENTERPRISE_INFO_KEY);
  localStorage.removeItem('company_logging_out');
}

export function persistCompanySession(result: CompanyAuthResult) {
  localStorage.setItem(COMPANY_TOKEN_KEY, result.token);
  localStorage.setItem(COMPANY_USER_KEY, JSON.stringify(result.user));
  localStorage.setItem(COMPANY_USER_ID_KEY, result.user.userId);
  localStorage.setItem(COMPANY_ENTERPRISE_INFO_KEY, JSON.stringify(result.enterpriseInfo));
}

function buildServerAuthResult(data: Record<string, unknown>): CompanyAuthResult {
  const token = String(data.systemToken ?? data.token ?? '');
  if (!token) {
    throw new Error('系统未返回有效的登录令牌');
  }

  const user = extractServerUser(data);
  const enterpriseInfo = extractServerEnterpriseInfo(data, user);

  return {
    token,
    user,
    enterpriseInfo,
    source: 'server',
  };
}

async function requestCompanyLogin(
  endpoint: string,
  payload: Record<string, unknown>,
): Promise<CompanyAuthResult> {
  const response = await authClient.post(endpoint, payload);
  const data = normalizeApiData<Record<string, unknown>>(response);
  return buildServerAuthResult(data);
}

export async function sendCompanySmsCode(phone: string, countryCode?: string) {
  await authClient.post('/sms/sendCode', {
    phone: phone.trim(),
    countryCode: countryCode || '+86',
    type: 'sms',
  });
}

export async function sendCompanyVoiceCode(phone: string, countryCode?: string) {
  await authClient.post('/sms/sendCode', {
    phone: phone.trim(),
    countryCode: countryCode || '+86',
    type: 'voice',
  });
}

export async function sendCompanyEmailCode(email: string) {
  const formData = new FormData();
  formData.append('email', email.trim());
  await authClient.post('/email/sendCode', formData);
}

export async function verifyCompanySmsCode(phone: string, code: string, countryCode?: string) {
  await authClient.post('/sms/verifyCode', {
    phone: phone.trim(),
    code: code.trim(),
    countryCode: countryCode || '+86',
  });
}

export async function verifyCompanyEmailCode(email: string, code: string) {
  const formData = new FormData();
  formData.append('email', email.trim());
  formData.append('code', code.trim());
  await authClient.post('/email/verifyCode', formData);
}

export async function registerCompanyAccount(payload: CompanyRegisterPayload) {
  try {
    await authClient.post('/auth/company/register', payload);
    return { source: 'server' as const };
  } catch (error) {
    if (!shouldFallbackToLocal(error)) {
      throw error;
    }
  }
  createLocalAccount(payload);
  return { source: 'local' as const };
}

export async function resetCompanyPassword(payload: CompanyResetPasswordPayload) {
  try {
    const requestPayload: Record<string, unknown> = {
      password: payload.newPassword,
      confirmPassword: payload.newPassword,
    };

    if (payload.phone) {
      requestPayload.countryCode = payload.countryCode;
      requestPayload.phone = payload.phone.trim();
    } else if (payload.email) {
      requestPayload.email = payload.email.trim();
    }

    await authClient.post('/auth/company/reset-password', requestPayload);
    return { source: 'server' as const };
  } catch (error) {
    if (!shouldFallbackToLocal(error)) {
      throw error;
    }
  }
  resetLocalAccountPassword(payload);
  return { source: 'local' as const };
}

export async function loginCompanyAccount(payload: CompanyLoginPayload): Promise<CompanyAuthResult> {
  try {
    if (payload.type === 'password') {
      return await requestCompanyLogin('/auth/company/login', {
        account: payload.account,
        password: payload.password,
        rememberMe: payload.rememberMe ?? true,
      });
    }

    if (payload.channel === 'email') {
      throw new Error('当前版本暂不支持邮箱验证码登录');
    }

    try {
      return await requestCompanyLogin('/auth/company/login', {
        code: payload.code.trim(),
        phone: payload.phone.trim(),
        countryCode: payload.countryCode,
      });
    } catch (error) {
      if (axios.isAxiosError(error) && [404, 405].includes(error.response?.status ?? 0)) {
        return await requestCompanyLogin('/auth/company/code-login', {
          code: payload.code.trim(),
          phone: payload.phone.trim(),
          countryCode: payload.countryCode,
        });
      }

      throw error;
    }
  } catch (error) {
    if (!shouldFallbackToLocal(error)) {
      throw error;
    }
  }
  return loginLocally(payload);
}

export async function getCurrentCompanyUser(): Promise<CompanyAuthResult> {
  const token = getCompanyToken();
  if (!token) {
    throw new Error('未登录');
  }

  const localAccount = findLocalAccountByToken(token);
  if (localAccount) {
    return loginWithLocalAccount(localAccount);
  }

  const response = await authClient.get('/auth/company/current-user', {
    headers: {
      Authorization: token.startsWith('Bearer ') ? token : `Bearer ${token}`,
    },
  });
  const data = normalizeApiData<Record<string, unknown>>(response);
  const user = extractServerUser(data);
  const enterpriseInfo = extractServerEnterpriseInfo(data, user);

  return {
    token,
    user,
    enterpriseInfo,
    source: 'server',
  };
}

export async function logoutCompanyAccount() {
  const token = getCompanyToken();
  if (!token || isLocalCompanyToken(token)) {
    return;
  }

  await authClient.post(
    '/auth/company/logout',
    {},
    {
      headers: {
        Authorization: token.startsWith('Bearer ') ? token : `Bearer ${token}`,
      },
    },
  );
}
