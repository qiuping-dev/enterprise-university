import {
  Box,
  Button,
  Checkbox,
  FileButton,
  Group,
  NativeSelect,
  Paper,
  PasswordInput,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  FileArrowUp,
} from '@phosphor-icons/react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  recognizeCompanyBusinessLicense,
  recognizeCompanyIdCard,
  uploadFile,
  verifyBusinessLicenseTwoFactors,
  verifyIdCardTwoFactors,
  type CompanyBusinessLicenseOcrResult,
  type CompanyIdCardOcrResult,
} from '../../api/company';
import {
  COMPANY_REGISTRATION_DRAFT_KEY,
  registerCompanyAccount,
  sendCompanyEmailCode,
  sendCompanySmsCode,
  sendCompanyVoiceCode,
  verifyCompanyEmailCode,
  verifyCompanySmsCode,
} from '../../auth/companyAuth';
import { AuthFooterLink, AuthLayout } from './AuthLayout';

const COUNTRY_CODE_OPTIONS = ['+86', '+852', '+853', '+886', '+60', '+65', '+1'];
const REGISTER_SUCCESS_STEP = 7;
const FINAL_SUBMIT_STEP = 6;

type UploadField =
  | 'businessLicense'
  | 'legalRepIdCardFront'
  | 'legalRepIdCardBack';

interface RegisterDraft {
  phone: string;
  verificationCode: string;
  email: string;
  emailVerificationCode: string;
  nickname: string;
  invitationCode: string;
  password: string;
  confirmPassword: string;
  idCardName: string;
  idCardNumber: string;
  idCardAddress: string;
  idCardValidPeriod: string;
  companyName: string;
  creditCode: string;
  legalPersonName: string;
  companyAddress: string;
  idCardOcrRaw: Record<string, unknown> | null;
  businessLicenseOcrRaw: Record<string, unknown> | null;
  countryCode: string;
  phoneCodeType: 'sms' | 'voice';
  agreedToTerms: boolean;
}

const initialDraft: RegisterDraft = {
  phone: '',
  verificationCode: '',
  email: '',
  emailVerificationCode: '',
  nickname: '',
  invitationCode: '',
  password: '',
  confirmPassword: '',
  idCardName: '',
  idCardNumber: '',
  idCardAddress: '',
  idCardValidPeriod: '',
  companyName: '',
  creditCode: '',
  legalPersonName: '',
  companyAddress: '',
  idCardOcrRaw: null,
  businessLicenseOcrRaw: null,
  countryCode: '+86',
  phoneCodeType: 'sms',
  agreedToTerms: false,
};

const uploadLabels: Record<UploadField, string> = {
  businessLicense: '营业执照',
  legalRepIdCardFront: '法人身份证正面',
  legalRepIdCardBack: '法人身份证反面',
};

function flattenOcrRawFields(
  value: unknown,
  currentKey = '',
): Array<{ key: string; value: string }> {
  if (value === null || value === undefined) {
    return [];
  }
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    const text = String(value).trim();
    if (!text) {
      return [];
    }
    return [{ key: currentKey, value: text }];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, index) =>
      flattenOcrRawFields(item, currentKey ? `${currentKey}[${index}]` : `[${index}]`),
    );
  }
  if (typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).flatMap(([key, nestedValue]) =>
      flattenOcrRawFields(nestedValue, currentKey ? `${currentKey}.${key}` : key),
    );
  }
  return [];
}

function normalizeOcrFieldKey(key: string): string {
  const lastSegment = key.split('.').pop() ?? key;
  return lastSegment.replace(/\[\d+\]/g, '').replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '').toLowerCase();
}

function getOcrFieldValue(
  raw: Record<string, unknown> | null | undefined,
  candidateKeys: string[],
  fallback = '',
): string {
  if (!raw) {
    return fallback;
  }

  const candidateKeySet = new Set(candidateKeys.map(key => key.toLowerCase()));
  const fields = flattenOcrRawFields(raw);
  for (const field of fields) {
    const normalizedKey = normalizeOcrFieldKey(field.key);
    if (candidateKeySet.has(normalizedKey)) {
      return field.value;
    }
  }
  return fallback;
}

function showOcrStatusNotification(
  documentName: string,
  result: CompanyIdCardOcrResult | CompanyBusinessLicenseOcrResult,
) {
  const detailMessage =
    typeof result.raw?.errorMessage === 'string' && result.raw.errorMessage.trim()
      ? result.raw.errorMessage.trim()
      : `${documentName}识别结果不完整，请人工核对并补全后继续。`;

  if (result.ocrStatus === 'SUCCESS') {
    notifications.show({
      color: 'teal',
      title: `${documentName}识别成功`,
      message: '已返回正式识别结果，可直接核对后继续。',
    });
    return;
  }

  if (result.ocrStatus === 'PARTIAL_SUCCESS') {
    notifications.show({
      color: 'orange',
      title: `${documentName}识别不完整`,
      message: detailMessage,
    });
  }
}

function UploadCard(props: {
  title: string;
  description: string;
  required?: boolean;
  file: File | null;
  onSelect: (file: File | null) => void;
}) {
  return (
    <Paper className="company-auth-upload" p="md" radius="lg">
      <Stack gap="xs">
        <Group justify="space-between" align="flex-start">
          <Box>
            <Text fw={600}>
              {props.title}
              {props.required ? (
                <Text span c="red.4">
                  {' '}
                  *
                </Text>
              ) : null}
            </Text>
            <Text size="sm" c="rgba(255,255,255,0.66)">
              {props.description}
            </Text>
          </Box>
          <ThemeIcon variant="light" color="cyan" radius="xl" size={38}>
            <FileArrowUp size={18} />
          </ThemeIcon>
        </Group>

        <Group justify="space-between" mt="sm">
          <Text size="sm" c={props.file ? 'teal.2' : 'rgba(255,255,255,0.58)'}>
            {props.file ? props.file.name : '未选择文件'}
          </Text>
          <FileButton onChange={props.onSelect} accept="image/*,.pdf">
            {buttonProps => (
              <Button {...buttonProps} variant="light" color="cyan">
                {props.file ? '重新选择' : '上传文件'}
              </Button>
            )}
          </FileButton>
        </Group>
      </Stack>
    </Paper>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [draft, setDraft] = useState<RegisterDraft>(initialDraft);
  const [files, setFiles] = useState<Record<UploadField, File | null>>({
    businessLicense: null,
    legalRepIdCardFront: null,
    legalRepIdCardBack: null,
  });
  const [uploadedUrls, setUploadedUrls] = useState<Record<UploadField, string>>({
    businessLicense: '',
    legalRepIdCardFront: '',
    legalRepIdCardBack: '',
  });
  const [sendingPhoneCode, setSendingPhoneCode] = useState(false);
  const [sendingEmailCode, setSendingEmailCode] = useState(false);
  const [phoneCountdown, setPhoneCountdown] = useState(0);
  const [emailCountdown, setEmailCountdown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingLabel, setUploadingLabel] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(COMPANY_REGISTRATION_DRAFT_KEY);
      if (!raw) {
        return;
      }
      const parsed = JSON.parse(raw) as Partial<RegisterDraft>;
      setDraft(prev => ({ ...prev, ...parsed }));
    } catch {
      // ignore broken draft
    }
  }, []);

  useEffect(() => {
    const { confirmPassword, password, ...persistableDraft } = draft;
    localStorage.setItem(
      COMPANY_REGISTRATION_DRAFT_KEY,
      JSON.stringify({
        ...persistableDraft,
        password,
        confirmPassword,
      }),
    );
  }, [draft]);

  useEffect(() => {
    if (!phoneCountdown) {
      return;
    }

    const timer = window.setTimeout(() => {
      setPhoneCountdown(value => value - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [phoneCountdown]);

  useEffect(() => {
    if (!emailCountdown) {
      return;
    }

    const timer = window.setTimeout(() => {
      setEmailCountdown(value => value - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [emailCountdown]);

  const completedUploads = useMemo(() => {
    return Object.values(files).filter(Boolean).length;
  }, [files]);

  const idCardDisplay = useMemo(
    () => ({
      name: getOcrFieldValue(draft.idCardOcrRaw, ['name', 'idcardname', 'holdername'], draft.idCardName),
      gender: getOcrFieldValue(draft.idCardOcrRaw, ['gender', 'sex']),
      nation: getOcrFieldValue(draft.idCardOcrRaw, ['nation', 'ethnicity']),
      birthday: getOcrFieldValue(draft.idCardOcrRaw, ['birthday', 'birth', 'birthdate']),
      idCardNumber: getOcrFieldValue(
        draft.idCardOcrRaw,
        ['idcardnumber', 'idnumber', 'cardnumber', 'citizenidnumber'],
        draft.idCardNumber,
      ),
      address: getOcrFieldValue(
        draft.idCardOcrRaw,
        ['address', 'idcardaddress', 'residentaddress'],
        draft.idCardAddress,
      ),
      issuingAuthority: getOcrFieldValue(
        draft.idCardOcrRaw,
        ['issuingauthority', 'authority', 'issueauthority', 'issuedby'],
      ),
      validPeriod: getOcrFieldValue(
        draft.idCardOcrRaw,
        ['validperiod', 'validfromto', 'startenddate', 'validdate'],
        draft.idCardValidPeriod,
      ),
    }),
    [draft.idCardAddress, draft.idCardName, draft.idCardNumber, draft.idCardOcrRaw, draft.idCardValidPeriod],
  );

  const businessLicenseDisplay = useMemo(
    () => ({
      legalPersonName: getOcrFieldValue(
        draft.businessLicenseOcrRaw,
        ['legalpersonname', 'legalperson', 'legalrepresentative', 'representative'],
        draft.legalPersonName,
      ),
      companyName: getOcrFieldValue(
        draft.businessLicenseOcrRaw,
        ['companyname', 'enterprisename', 'name'],
        draft.companyName,
      ),
      creditCode: getOcrFieldValue(
        draft.businessLicenseOcrRaw,
        ['creditcode', 'registrationnumber', 'unifiedsocialcreditcode'],
        draft.creditCode,
      ),
      establishDate: getOcrFieldValue(
        draft.businessLicenseOcrRaw,
        ['establishdate', 'registrationdate', 'foundeddate'],
      ),
      residence: getOcrFieldValue(
        draft.businessLicenseOcrRaw,
        ['residence', 'address', 'companyaddress', 'registeredaddress', 'businessaddress'],
        draft.companyAddress,
      ),
    }),
    [
      draft.businessLicenseOcrRaw,
      draft.companyAddress,
      draft.companyName,
      draft.creditCode,
      draft.legalPersonName,
    ],
  );

  const updateDraft = <K extends keyof RegisterDraft>(key: K, value: RegisterDraft[K]) => {
    setDraft(prev => ({ ...prev, [key]: value }));
  };

  const validateStep = (step: number) => {
    if (step === 0) {
      if (!draft.phone.trim()) return '请输入手机号';
      if (!draft.verificationCode.trim()) return '请输入短信验证码';
    }

    if (step === 1) {
      if (!draft.email.trim()) return '请输入企业邮箱';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) return '请输入有效的邮箱地址';
      if (!draft.emailVerificationCode.trim()) return '请输入邮箱验证码';
    }

    if (step === 2) {
      if (!files.legalRepIdCardFront) return '请上传法人身份证正面';
      if (!files.legalRepIdCardBack) return '请上传法人身份证反面';
    }

    if (step === 3) {
      if (!draft.idCardName.trim()) return '请确认身份证姓名';
      if (!draft.idCardNumber.trim()) return '请确认身份证号码';
      if (!/^(\d{15}|\d{17}[\dXx])$/.test(draft.idCardNumber.trim())) {
        return '身份证号码格式不正确（应为15位或18位）';
      }
      if (!draft.idCardAddress.trim()) return '请确认身份证地址';
      if (!draft.idCardValidPeriod.trim()) return '请确认身份证有效期';
    }

    if (step === 4) {
      if (!files.businessLicense) return '请上传营业执照';
    }

    if (step === 5) {
      if (!draft.companyName.trim()) return '请确认企业名称';
      if (!draft.creditCode.trim()) return '请确认统一社会信用代码';
      if (!/^[0-9A-HJ-NPQRTUWXY]{2}\d{6}[0-9A-HJ-NPQRTUWXY]{10}$/.test(draft.creditCode.trim())) {
        return '统一社会信用代码格式不正确（应为18位字母数字组合）';
      }
      if (!draft.companyAddress.trim()) return '请确认企业注册地址';
      if (!draft.legalPersonName.trim()) return '请确认法定代表人姓名';
    }

    if (step === FINAL_SUBMIT_STEP) {
      if (!draft.password) return '请输入登录密码';
      if (draft.password.length < 6) return '密码长度至少 6 位';
      if (!draft.confirmPassword) return '请再次输入登录密码';
      if (draft.password !== draft.confirmPassword) return '两次输入的密码不一致';
      if (!draft.nickname.trim()) return '请输入昵称';
      if (!draft.agreedToTerms) return '请先勾选并同意相关协议';
    }

    return null;
  };

  const handleFileSelect = (field: UploadField, file: File | null) => {
    setFiles(prev => ({ ...prev, [field]: file }));
    setUploadedUrls(prev => ({ ...prev, [field]: '' }));
  };

  const ensureUploadedFile = async (field: UploadField) => {
    if (uploadedUrls[field]) {
      return uploadedUrls[field];
    }

    const file = files[field];
    if (!file) {
      throw new Error(`请先选择${uploadLabels[field]}`);
    }

    setUploadingLabel(uploadLabels[field]);
    const url = await uploadFile(file);
    setUploadedUrls(prev => ({ ...prev, [field]: url }));
    return url;
  };

  const handleNext = async () => {
    const errorMessage = validateStep(activeStep);
    if (errorMessage) {
      notifications.show({ color: 'red', title: '信息未完成', message: errorMessage });
      return;
    }

    if (activeStep === 0) {
      setSubmitting(true);
      try {
        await verifyCompanySmsCode(draft.phone.trim(), draft.verificationCode.trim(), draft.countryCode);
        notifications.show({
          color: 'teal',
          title: '手机号验证成功',
          message: '已完成手机号校验，请继续验证企业邮箱。',
        });
        setActiveStep(1);
      } catch (error) {
        const message = error instanceof Error ? error.message : '手机号验证码校验失败';
        notifications.show({ color: 'red', title: '验证失败', message });
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (activeStep === 1) {
      setSubmitting(true);
      try {
        await verifyCompanyEmailCode(draft.email.trim(), draft.emailVerificationCode.trim());
        notifications.show({
          color: 'teal',
          title: '邮箱验证成功',
          message: '已完成邮箱验证，请继续上传法人身份证。',
        });
        setActiveStep(2);
      } catch (error) {
        const message = error instanceof Error ? error.message : '邮箱验证码校验失败';
        notifications.show({ color: 'red', title: '验证失败', message });
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (activeStep === 3) {
      setSubmitting(true);
      try {
        const result = await verifyIdCardTwoFactors(
          draft.idCardName.trim(),
          draft.idCardNumber.trim(),
        );
        if (!result.verified) {
          notifications.show({
            color: 'red',
            title: '身份证二要素核验未通过',
            message: result.message || '姓名与身份证号码不匹配，请核对后重试。',
          });
          return;
        }
        notifications.show({
          color: 'teal',
          title: '身份证核验通过',
          message: '姓名与身份证号码一致，身份验证成功。',
        });
        setActiveStep(4);
      } catch (error) {
        const message = error instanceof Error ? error.message : '身份证核验服务暂不可用';
        notifications.show({
          color: 'orange',
          title: '身份证核验失败',
          message: `${message}，已跳过核验继续注册流程。`,
        });
        setActiveStep(4);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (activeStep === 5) {
      setSubmitting(true);
      try {
        // 三要素核验：企业名称 + 统一社会信用代码 + 法人姓名（使用OCR识别显示的值）
        const verifyCompanyName = (businessLicenseDisplay.companyName || draft.companyName).trim();
        const verifyCreditCode = (businessLicenseDisplay.creditCode || draft.creditCode).trim();
        const verifyLegalPerson = (businessLicenseDisplay.legalPersonName || draft.legalPersonName).trim();
        const result = await verifyBusinessLicenseTwoFactors(
          verifyCompanyName,
          verifyCreditCode,
          verifyLegalPerson,
        );
        if (!result.verified) {
          notifications.show({
            color: 'red',
            title: '营业执照核验未通过',
            message: result.message || '企业信息不匹配，请核对后重试。',
          });
          return;
        }
        notifications.show({
          color: 'teal',
          title: '企业核验通过',
          message: `企业工商信息核验一致${result.registrationStatus ? `，工商状态：${result.registrationStatus}` : ''}。`,
        });
        setActiveStep(FINAL_SUBMIT_STEP);
      } catch (error) {
        const message = error instanceof Error ? error.message : '营业执照核验服务暂不可用';
        notifications.show({
          color: 'red',
          title: '营业执照核验失败',
          message,
        });
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (activeStep !== 2 && activeStep !== 4) {
      setActiveStep(step => Math.min(step + 1, FINAL_SUBMIT_STEP));
      return;
    }

    setSubmitting(true);
    try {
      if (activeStep === 2) {
        const frontUrl = await ensureUploadedFile('legalRepIdCardFront');
        const backUrl = await ensureUploadedFile('legalRepIdCardBack');

          const ocrResult = await recognizeCompanyIdCard(frontUrl, backUrl);
          setDraft(prev => ({
            ...prev,
            idCardName: prev.idCardName || ocrResult.idCardName,
            idCardNumber: prev.idCardNumber || ocrResult.idCardNumber,
            idCardAddress: prev.idCardAddress || ocrResult.idCardAddress,
            idCardValidPeriod: prev.idCardValidPeriod || ocrResult.idCardValidPeriod,
            // 注意：法人姓名(legalPersonName)应从营业执照OCR获取，不从身份证获取
            idCardOcrRaw: ocrResult.raw ?? null,
          }));
          showOcrStatusNotification('身份证', ocrResult);
      }

      if (activeStep === 4) {
        const businessLicenseUrl = await ensureUploadedFile('businessLicense');

          const ocrResult = await recognizeCompanyBusinessLicense(businessLicenseUrl);
        const raw = ocrResult.raw ?? null;
        const recognizedCompanyName = getOcrFieldValue(raw, ['companyname', 'enterprisename', 'name']);
        const recognizedCreditCode = getOcrFieldValue(raw, [
          'creditcode',
          'registrationnumber',
          'unifiedsocialcreditcode',
        ]);
        const recognizedLegalPerson = getOcrFieldValue(raw, [
          'legalpersonname',
          'legalperson',
          'legalrepresentative',
          'representative',
        ]);
        const recognizedAddress = getOcrFieldValue(raw, [
          'residence',
          'address',
          'companyaddress',
          'registeredaddress',
          'businessaddress',
        ]);

          setDraft(prev => ({
            ...prev,
          companyName: prev.companyName || ocrResult.companyName || recognizedCompanyName,
          creditCode: prev.creditCode || ocrResult.creditCode || recognizedCreditCode,
          legalPersonName: prev.legalPersonName || ocrResult.legalPersonName || recognizedLegalPerson,
          companyAddress: prev.companyAddress || ocrResult.companyAddress || recognizedAddress,
          businessLicenseOcrRaw: raw,
          }));
          showOcrStatusNotification('营业执照', ocrResult);
      }

      setActiveStep(step => Math.min(step + 1, FINAL_SUBMIT_STEP));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'OCR识别失败，请检查后端OCR配置后重试';
      notifications.show({ color: 'red', title: '处理失败', message });
    } finally {
      setUploadingLabel('');
      setSubmitting(false);
    }
  };

  const handleSendPhoneCode = async () => {
    if (!draft.phone.trim()) {
      notifications.show({ color: 'red', title: '请输入手机号', message: '发送验证码前需要先填写企业联系人手机号。' });
      return;
    }

    setSendingPhoneCode(true);
    try {
      if (draft.phoneCodeType === 'voice') {
        await sendCompanyVoiceCode(draft.phone.trim(), draft.countryCode);
        notifications.show({
          color: 'teal',
          title: '语音验证码已发送',
          message: '验证码已通过语音电话发送，请接听电话并填写收到的验证码。',
        });
      } else {
        await sendCompanySmsCode(draft.phone.trim(), draft.countryCode);
        notifications.show({
          color: 'teal',
          title: '短信验证码已发送',
          message: '验证码已发送，请查收短信并填写收到的验证码。',
        });
      }
      setPhoneCountdown(60);
    } catch (error) {
      const message = error instanceof Error ? error.message : '验证码发送失败，请稍后重试';
      notifications.show({ color: 'red', title: '发送失败', message });
    } finally {
      setSendingPhoneCode(false);
    }
  };

  const handleSendEmailCode = async () => {
    if (!draft.email.trim()) {
      notifications.show({ color: 'red', title: '请输入邮箱', message: '发送验证码前请先填写企业邮箱。' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
      notifications.show({ color: 'red', title: '邮箱格式错误', message: '请输入有效的邮箱地址后再发送验证码。' });
      return;
    }

    setSendingEmailCode(true);
    try {
      await sendCompanyEmailCode(draft.email.trim());
      setEmailCountdown(60);
      notifications.show({
        color: 'teal',
        title: '邮箱验证码已发送',
        message: '验证码已发送，请查收邮箱并填写收到的验证码。',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '邮箱验证码发送失败，请稍后重试';
      notifications.show({ color: 'red', title: '发送失败', message });
    } finally {
      setSendingEmailCode(false);
    }
  };

  const handleSubmit = async () => {
    const errorMessage = validateStep(FINAL_SUBMIT_STEP);
    if (errorMessage) {
      notifications.show({ color: 'red', title: '资料未完成', message: errorMessage });
      return;
    }

    setSubmitting(true);
    try {
      const legalRepIdCardFrontUrl = await ensureUploadedFile('legalRepIdCardFront');
      const legalRepIdCardBackUrl = await ensureUploadedFile('legalRepIdCardBack');
      const businessLicenseUrl = await ensureUploadedFile('businessLicense');

      await registerCompanyAccount({
        companyName: draft.companyName.trim(),
        contactName: draft.nickname.trim(),
        phone: draft.phone.trim(),
        email: draft.email.trim(),
        password: draft.password,
        countryCode: draft.countryCode,
        creditCode: draft.creditCode.trim(),
        legalPersonName: draft.legalPersonName.trim(),
        companyAddress: draft.companyAddress.trim(),
        businessLicenseUrl,
        legalRepIdCardFrontUrl,
        legalRepIdCardBackUrl,
        idCardName: draft.idCardName.trim(),
        idCardNumber: draft.idCardNumber.trim(),
        idCardAddress: draft.idCardAddress.trim(),
        idCardValidPeriod: draft.idCardValidPeriod.trim(),
        agreedToTerms: draft.agreedToTerms,
      });

      localStorage.removeItem(COMPANY_REGISTRATION_DRAFT_KEY);
      notifications.show({
        color: 'teal',
        title: '注册完成',
        message: '企业账号已创建完成，请前往登录页使用注册信息登录系统。',
      });
      setActiveStep(REGISTER_SUCCESS_STEP);
    } catch (error) {
      const message = error instanceof Error ? error.message : '注册失败，请稍后重试';
      notifications.show({ color: 'red', title: '注册失败', message });
    } finally {
      setUploadingLabel('');
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title={activeStep === REGISTER_SUCCESS_STEP ? '注册完成' : '注册'}
      subtitle={
        activeStep === REGISTER_SUCCESS_STEP
          ? '企业账号资料已提交完成，您现在可以返回登录页使用注册手机号登录系统。'
          : activeStep === 0
            ? '请先完成手机号验证。'
            : activeStep === 1
              ? '请完成企业邮箱验证后继续注册。'
              : activeStep === 2
                ? '上传法人身份证正反面，系统将自动识别证件信息。'
                : activeStep === 3
                  ? '请确认身份证识别信息。'
                  : activeStep === 4
                    ? '上传营业执照，系统将自动识别企业信息。'
                    : activeStep === 5
                      ? '请确认营业执照识别结果。'
                      : '请设置账号信息并完成注册。'
      }
      footer={null}
    >
      <Stack gap="lg">
        {activeStep !== REGISTER_SUCCESS_STEP ? (
          <Stack gap={4}>
            <Text className="company-auth-section-title">
              {activeStep === 0
                ? '手机号验证'
                : activeStep === 1
                  ? '邮箱验证'
                  : activeStep === 2
                    ? '上传身份证'
                    : activeStep === 3
                      ? '确认身份证信息'
                      : activeStep === 4
                        ? '上传营业执照'
                        : activeStep === 5
                          ? '确认营业执照信息'
                          : '完成注册'}
            </Text>
            <Text className="company-auth-section-desc">
              {activeStep === 0
                ? '先验证您的手机号，确认后再继续填写企业注册资料。'
                : activeStep === 1
                  ? '请输入企业邮箱并完成邮箱验证码校验。'
                  : activeStep === 2
                    ? '身份证信息放在同一页上传，先完成个人身份核验。'
                    : activeStep === 3
                      ? '系统已提取身份证基本信息，请核对并按需修改。'
                      : activeStep === 4
                        ? '上传营业执照后，系统将自动提取企业名称、统一社会信用代码和注册地址。'
                        : activeStep === 5
                          ? '请确认营业执照识别结果，避免企业基础信息有误。'
                          : '请设置登录密码、昵称并同意协议后提交注册。'}
            </Text>
          </Stack>
        ) : null}

        {activeStep === 0 ? (
          <Paper className="company-auth-panel company-auth-simple-panel">
            <Stack gap="md" className="company-auth-input">
              <div className="company-auth-phone-row">
                <div className="company-auth-prefix">
                  <NativeSelect
                    label="手机号"
                    data={COUNTRY_CODE_OPTIONS}
                    value={draft.countryCode}
                    onChange={event => {
                      const value = event.currentTarget.value;
                      updateDraft('countryCode', value);
                    }}
                  />
                </div>
                <TextInput
                  label="&nbsp;"
                  placeholder="请输入手机号"
                  value={draft.phone}
                  onChange={event => {
                    const value = event.currentTarget.value;
                    updateDraft('phone', value);
                  }}
                />
              </div>
              <SegmentedControl
                value={draft.phoneCodeType}
                onChange={(value) => updateDraft('phoneCodeType', value as 'sms' | 'voice')}
                data={[
                  { label: '短信验证码', value: 'sms' },
                  { label: '语音验证码', value: 'voice' },
                ]}
                fullWidth
              />
              <Group grow align="end">
                <TextInput
                  label="验证码"
                  placeholder="请输入验证码"
                  value={draft.verificationCode}
                  onChange={event => {
                    const value = event.currentTarget.value;
                    updateDraft('verificationCode', value);
                  }}
                />
                <Button
                  variant="outline"
                  onClick={() => void handleSendPhoneCode()}
                  loading={sendingPhoneCode}
                  disabled={phoneCountdown > 0}
                >
                  {phoneCountdown > 0 ? `${phoneCountdown}s后重发` : '获取验证码'}
                </Button>
              </Group>
              <Text className="company-auth-plain-note">
                {draft.phoneCodeType === 'voice'
                  ? '验证码将通过语音电话发送，请接听电话并填写收到的验证码完成手机号验证。'
                  : '请输入短信中收到的验证码完成手机号验证。'}
              </Text>
            </Stack>
          </Paper>
        ) : null}

        {activeStep === 1 ? (
          <Paper className="company-auth-panel company-auth-simple-panel">
            <Stack gap="md" className="company-auth-input">
              <TextInput
                label="邮箱地址"
                placeholder="请输入邮箱地址"
                value={draft.email}
                onChange={event => {
                  const value = event.currentTarget.value;
                  updateDraft('email', value);
                }}
              />
              <Group grow align="end">
                <TextInput
                  label="验证码"
                  placeholder="请输入验证码"
                  value={draft.emailVerificationCode}
                  onChange={event => {
                    const value = event.currentTarget.value;
                    updateDraft('emailVerificationCode', value);
                  }}
                />
                <Button
                  variant="outline"
                  onClick={() => void handleSendEmailCode()}
                  loading={sendingEmailCode}
                  disabled={emailCountdown > 0}
                >
                  {emailCountdown > 0 ? `${emailCountdown}s后重发` : '发送验证码'}
                </Button>
              </Group>
              <Text className="company-auth-plain-note">
                请填写可正常接收邮件的企业邮箱，并输入邮件中的验证码完成验证。
              </Text>
            </Stack>
          </Paper>
        ) : null}

        {activeStep === 2 ? (
          <Paper className="company-auth-panel company-auth-simple-panel">
            <Stack gap="md">
              <Text className="company-auth-plain-note">
                请上传法人身份证正反面，信息需清晰完整。
              </Text>
              <Stack gap="sm">
                <UploadCard
                  title="法人身份证正面"
                  description="请确保姓名、头像和证件号码清晰"
                  required={true}
                  file={files.legalRepIdCardFront}
                  onSelect={file => handleFileSelect('legalRepIdCardFront', file)}
                />
                <UploadCard
                  title="法人身份证反面"
                  description="需包含签发机关和有效期限"
                  required={true}
                  file={files.legalRepIdCardBack}
                  onSelect={file => handleFileSelect('legalRepIdCardBack', file)}
                />
              </Stack>
            </Stack>
          </Paper>
        ) : null}

        {activeStep === 3 ? (
          <Paper className="company-auth-panel company-auth-simple-panel">
            <Stack gap="md">
              <div className="company-auth-ocr-grid">
                <div className="company-auth-ocr-display-item">
                  <Text className="company-auth-ocr-display-label">姓名</Text>
                  <Text className="company-auth-ocr-display-value">{idCardDisplay.name || '-'}</Text>
                </div>
                <div className="company-auth-ocr-display-item">
                  <Text className="company-auth-ocr-display-label">性别</Text>
                  <Text className="company-auth-ocr-display-value">{idCardDisplay.gender || '-'}</Text>
                </div>
                <div className="company-auth-ocr-display-item">
                  <Text className="company-auth-ocr-display-label">民族</Text>
                  <Text className="company-auth-ocr-display-value">{idCardDisplay.nation || '-'}</Text>
                </div>
                <div className="company-auth-ocr-display-item">
                  <Text className="company-auth-ocr-display-label">出生</Text>
                  <Text className="company-auth-ocr-display-value">{idCardDisplay.birthday || '-'}</Text>
                </div>
                <div className="company-auth-ocr-grid-full company-auth-ocr-display-item">
                  <Text className="company-auth-ocr-display-label">身份证号码</Text>
                  <Text className="company-auth-ocr-display-value">{idCardDisplay.idCardNumber || '-'}</Text>
                </div>
                <div className="company-auth-ocr-grid-full company-auth-ocr-display-item">
                  <Text className="company-auth-ocr-display-label">住址</Text>
                  <Text className="company-auth-ocr-display-value">{idCardDisplay.address || '-'}</Text>
                </div>
                <div className="company-auth-ocr-grid-full company-auth-ocr-display-item">
                  <Text className="company-auth-ocr-display-label">签证机关</Text>
                  <Text className="company-auth-ocr-display-value">{idCardDisplay.issuingAuthority || '-'}</Text>
                </div>
                <div className="company-auth-ocr-grid-full company-auth-ocr-display-item">
                  <Text className="company-auth-ocr-display-label">有效期</Text>
                  <Text className="company-auth-ocr-display-value">{idCardDisplay.validPeriod || '-'}</Text>
                </div>
              </div>
              <Text className="company-auth-plain-note">
                身份证识别信息已按固定中文字段展示，内容自动换行避免溢出。
              </Text>
            </Stack>
          </Paper>
        ) : null}

        {activeStep === 4 ? (
          <Paper className="company-auth-panel company-auth-simple-panel">
            <Stack gap="md">
              <Text className="company-auth-plain-note">
                已准备 {completedUploads}/3 项资料。上传营业执照后将自动提取企业信息，无需手动填写。
                {uploadingLabel ? ` 当前正在上传：${uploadingLabel}` : ''}
              </Text>

              <UploadCard
                title="营业执照"
                description="支持 JPG / PNG / PDF，系统将自动识别企业名称、统一社会信用代码和注册地址"
                required={true}
                file={files.businessLicense}
                onSelect={file => handleFileSelect('businessLicense', file)}
              />
            </Stack>
          </Paper>
        ) : null}

        {activeStep === 5 ? (
          <Paper className="company-auth-panel company-auth-simple-panel">
            <Stack gap="md">
              <div className="company-auth-ocr-grid">
                <div className="company-auth-ocr-grid-full">
                  <div className="company-auth-ocr-display-item">
                    <Text className="company-auth-ocr-display-label">法定代表人</Text>
                    <Text className="company-auth-ocr-display-value">
                      {businessLicenseDisplay.legalPersonName || '-'}
                    </Text>
                  </div>
                </div>
                <div className="company-auth-ocr-grid-full">
                  <div className="company-auth-ocr-display-item">
                    <Text className="company-auth-ocr-display-label">名称</Text>
                    <Text className="company-auth-ocr-display-value">{businessLicenseDisplay.companyName || '-'}</Text>
                  </div>
                </div>
                <div className="company-auth-ocr-grid-full">
                  <div className="company-auth-ocr-display-item">
                    <Text className="company-auth-ocr-display-label">法信用代码</Text>
                    <Text className="company-auth-ocr-display-value">{businessLicenseDisplay.creditCode || '-'}</Text>
                  </div>
                </div>
                <div className="company-auth-ocr-grid-full">
                  <div className="company-auth-ocr-display-item">
                    <Text className="company-auth-ocr-display-label">成立日期</Text>
                    <Text className="company-auth-ocr-display-value">
                      {businessLicenseDisplay.establishDate || '-'}
                    </Text>
                  </div>
                </div>
                <div className="company-auth-ocr-grid-full">
                  <div className="company-auth-ocr-display-item">
                    <Text className="company-auth-ocr-display-label">住所</Text>
                    <Text className="company-auth-ocr-display-value">{businessLicenseDisplay.residence || '-'}</Text>
                  </div>
                </div>
              </div>
              <Text className="company-auth-plain-note">
                营业执照识别信息已按固定中文字段展示，内容自动换行避免溢出。
              </Text>
            </Stack>
          </Paper>
        ) : null}

        {activeStep === FINAL_SUBMIT_STEP ? (
          <Paper className="company-auth-panel company-auth-simple-panel">
            <Stack gap="md" className="company-auth-input">
              <PasswordInput
                label="密码"
                placeholder="请输入登录密码"
                value={draft.password}
                onChange={event => {
                  const value = event.currentTarget.value;
                  updateDraft('password', value);
                }}
              />
              <PasswordInput
                label="确认密码"
                placeholder="请再次输入密码"
                value={draft.confirmPassword}
                onChange={event => {
                  const value = event.currentTarget.value;
                  updateDraft('confirmPassword', value);
                }}
              />
              <TextInput
                label="昵称"
                placeholder="请输入昵称"
                value={draft.nickname}
                onChange={event => {
                  const value = event.currentTarget.value;
                  updateDraft('nickname', value);
                }}
              />
              <TextInput
                label="邀请码（可选）"
                placeholder="可选填写邀请码"
                value={draft.invitationCode}
                onChange={event => {
                  const value = event.currentTarget.value;
                  updateDraft('invitationCode', value);
                }}
              />
              <Checkbox
                checked={draft.agreedToTerms}
                onChange={event => {
                  const checked = event.currentTarget.checked;
                  updateDraft('agreedToTerms', checked);
                }}
                label="我已阅读并同意《用户协议》和《隐私政策》"
              />
            </Stack>
          </Paper>
        ) : null}

        {activeStep === REGISTER_SUCCESS_STEP ? (
          <Paper className="company-auth-panel company-auth-simple-panel">
            <Stack gap="md" align="center" justify="center" py="xl">
              <ThemeIcon size={64} radius="xl" color="teal" variant="light">
                <CheckCircle size={32} />
              </ThemeIcon>
              <Stack gap={6} align="center">
                <Text fw={700} size="lg">
                  注册成功
                </Text>
                <Text ta="center" className="company-auth-plain-note">
                  企业账号已创建完成，请前往登录页使用注册手机号和密码登录系统。
                </Text>
              </Stack>
            </Stack>
          </Paper>
        ) : null}

        <div className="company-auth-action-row">
          {activeStep !== 0 && activeStep !== REGISTER_SUCCESS_STEP ? (
            <Button
              variant="transparent"
              color="blue"
              leftSection={<ArrowLeft size={16} />}
              className="company-auth-text-action"
              disabled={submitting}
              onClick={() => setActiveStep(step => Math.max(step - 1, 0))}
            >
              上一步
            </Button>
          ) : null}

          {activeStep === 0 ? (
            <AuthFooterLink label="已有账号?" to="/login" text="去登录" />
          ) : null}

          <Button
            radius="xl"
            rightSection={activeStep >= 5 ? <CheckCircle size={16} /> : <ArrowRight size={16} />}
            onClick={() => {
              if (activeStep === REGISTER_SUCCESS_STEP) {
                navigate(`/login?registered=1&account=${encodeURIComponent(draft.phone.trim())}`, {
                  replace: true,
                });
                return;
              }

              if (activeStep === FINAL_SUBMIT_STEP) {
                void handleSubmit();
                return;
              }

              void handleNext();
            }}
            loading={submitting}
          >
            {activeStep === REGISTER_SUCCESS_STEP
                ? '去登录'
                : activeStep === FINAL_SUBMIT_STEP
                  ? '完成注册'
                  : '下一步'}
          </Button>
        </div>
      </Stack>
    </AuthLayout>
  );
}
