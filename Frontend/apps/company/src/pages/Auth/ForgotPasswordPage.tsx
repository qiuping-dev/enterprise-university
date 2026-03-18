import {
  Button,
  Group,
  NativeSelect,
  Paper,
  PasswordInput,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { ArrowRight, CheckCircle } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  resetCompanyPassword,
  sendCompanyEmailCode,
  sendCompanySmsCode,
  sendCompanyVoiceCode,
  verifyCompanyEmailCode,
  verifyCompanySmsCode,
} from '../../auth/companyAuth';
import { AuthFooterLink, AuthLayout } from './AuthLayout';

const COUNTRY_CODE_OPTIONS = ['+86', '+852', '+853', '+886', '+60', '+65', '+1'];

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [recoveryType, setRecoveryType] = useState<'phone' | 'email'>('phone');
  const [form, setForm] = useState({
    countryCode: '+86',
    phone: '',
    email: '',
    verificationCode: '',
    password: '',
    confirmPassword: '',
    phoneCodeType: 'sms' as 'sms' | 'voice',
  });
  const [sendingCode, setSendingCode] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!countdown) {
      return;
    }

    const timer = window.setTimeout(() => {
      setCountdown(value => value - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [countdown]);

  const handleSendCode = async () => {
    if (recoveryType === 'phone') {
      if (!form.phone.trim()) {
        notifications.show({ color: 'red', title: '请输入手机号', message: '发送验证码前请先填写手机号。' });
        return;
      }

      setSendingCode(true);
      try {
        if (form.phoneCodeType === 'voice') {
          await sendCompanyVoiceCode(form.phone.trim(), form.countryCode);
          notifications.show({
            color: 'teal',
            title: '语音验证码已发送',
            message: '验证码已通过语音电话发送，请接听电话并填写收到的验证码。',
          });
        } else {
          await sendCompanySmsCode(form.phone.trim(), form.countryCode);
          notifications.show({
            color: 'teal',
            title: '短信验证码已发送',
            message: '验证码已发送，请查收短信并填写收到的验证码。',
          });
        }
        setCountdown(60);
      } catch (error) {
        const message = error instanceof Error ? error.message : '验证码发送失败，请稍后重试';
        notifications.show({ color: 'red', title: '发送失败', message });
      } finally {
        setSendingCode(false);
      }
    } else {
      if (!form.email.trim()) {
        notifications.show({ color: 'red', title: '请输入邮箱', message: '发送验证码前请先填写邮箱。' });
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(form.email.trim())) {
        notifications.show({ color: 'red', title: '邮箱格式不正确', message: '请输入有效的邮箱地址。' });
        return;
      }

      setSendingCode(true);
      try {
        await sendCompanyEmailCode(form.email.trim());
        setCountdown(60);
        notifications.show({
          color: 'teal',
          title: '验证码已发送',
          message: '验证码已发送，请查收邮件并填写收到的验证码。',
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : '验证码发送失败，请稍后重试';
        notifications.show({ color: 'red', title: '发送失败', message });
      } finally {
        setSendingCode(false);
      }
    }
  };

  const handleVerifyIdentity = async () => {
    if (recoveryType === 'phone') {
      if (!form.phone.trim()) {
        notifications.show({ color: 'red', title: '请输入手机号', message: '请先填写注册手机号。' });
        return;
      }
    } else {
      if (!form.email.trim()) {
        notifications.show({ color: 'red', title: '请输入邮箱', message: '请先填写注册邮箱。' });
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(form.email.trim())) {
        notifications.show({ color: 'red', title: '邮箱格式不正确', message: '请输入有效的邮箱地址。' });
        return;
      }
    }

    if (!form.verificationCode.trim()) {
      notifications.show({
        color: 'red',
        title: '请输入验证码',
        message: recoveryType === 'phone' ? '请输入短信验证码后继续。' : '请输入邮箱验证码后继续。',
      });
      return;
    }

    setSubmitting(true);
    try {
      // 验证验证码
      if (recoveryType === 'phone') {
        await verifyCompanySmsCode(form.phone.trim(), form.verificationCode.trim(), form.countryCode);
      } else {
        await verifyCompanyEmailCode(form.email.trim(), form.verificationCode.trim());
      }

      notifications.show({
        color: 'teal',
        title: '验证成功',
        message: '身份验证通过，请继续设置新的登录密码。',
      });
      setActiveStep(1);
    } catch (error) {
      const message = error instanceof Error ? error.message : '身份信息校验失败，请稍后重试';
      notifications.show({ color: 'red', title: '验证失败', message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async () => {
    if (!form.password) {
      notifications.show({ color: 'red', title: '请输入新密码', message: '新密码不能为空。' });
      return;
    }

    if (form.password.length < 6) {
      notifications.show({ color: 'red', title: '密码过短', message: '密码长度至少 6 位。' });
      return;
    }

    if (form.password !== form.confirmPassword) {
      notifications.show({ color: 'red', title: '两次输入不一致', message: '请确认两次输入的新密码一致。' });
      return;
    }

    setSubmitting(true);
    try {
      const resetPayload: {
        countryCode?: string;
        phone?: string;
        email?: string;
        newPassword: string;
      } = {
        newPassword: form.password,
      };

      if (recoveryType === 'phone') {
        resetPayload.countryCode = form.countryCode;
        resetPayload.phone = form.phone.trim();
      } else {
        resetPayload.email = form.email.trim();
      }

      await resetCompanyPassword(resetPayload);
      notifications.show({
        color: 'teal',
        title: '密码重置成功',
        message: '请使用新密码重新登录系统。',
      });
      const account = recoveryType === 'phone' ? form.phone.trim() : form.email.trim();
      navigate(`/login?reset=1&account=${encodeURIComponent(account)}`, {
        replace: true,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '密码重置失败，请稍后重试';
      notifications.show({ color: 'red', title: '重置失败', message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="找回密码"
      subtitle="您可通过验证手机号或邮箱找回登录密码。完成身份校验后，系统将引导您设置新的登录密码。"
      footer={
        <Group gap={18} className="company-auth-footer-actions">
          <AuthFooterLink label="想起密码了?" to="/login" text="去登录" />
          <Button
            radius="xl"
            rightSection={activeStep === 1 ? <CheckCircle size={16} /> : <ArrowRight size={16} />}
            onClick={() => {
              if (activeStep === 0) {
                void handleVerifyIdentity();
                return;
              }
              void handleResetPassword();
            }}
            loading={submitting}
          >
            {activeStep === 0 ? '下一步' : '重置密码'}
          </Button>
        </Group>
      }
    >
      <Stack gap="lg">
        <Stack gap={4}>
          <Text className="company-auth-section-title">
            {activeStep === 0 ? '验证身份' : '设置新密码'}
          </Text>
          <Text className="company-auth-section-desc">
            {activeStep === 0
              ? recoveryType === 'phone'
                ? '请先验证注册手机号和短信验证码，验证通过后即可重置密码。'
                : '请先验证注册邮箱和邮箱验证码，验证通过后即可重置密码。'
              : '请输入两次相同的新密码。重置完成后将自动返回登录页。'}
          </Text>
        </Stack>

        {activeStep === 0 ? (
          <Paper className="company-auth-panel company-auth-simple-panel">
            <Stack gap="md" className="company-auth-input">
              <SegmentedControl
                value={recoveryType}
                onChange={(value) => {
                  setRecoveryType(value as 'phone' | 'email');
                  setForm(prev => ({ ...prev, verificationCode: '' }));
                }}
                data={[
                  { label: '手机号找回', value: 'phone' },
                  { label: '邮箱找回', value: 'email' },
                ]}
                fullWidth
              />

              {recoveryType === 'phone' ? (
                <>
                  <div className="company-auth-phone-row">
                    <div className="company-auth-prefix">
                      <NativeSelect
                        label="手机号"
                        data={COUNTRY_CODE_OPTIONS}
                        value={form.countryCode}
                        onChange={event => {
                          const value = event.currentTarget.value;
                          setForm(prev => ({ ...prev, countryCode: value }));
                        }}
                      />
                    </div>
                    <TextInput
                      label="&nbsp;"
                      placeholder="请输入手机号"
                      value={form.phone}
                      onChange={event => {
                        const value = event.currentTarget.value;
                        setForm(prev => ({ ...prev, phone: value }));
                      }}
                    />
                  </div>
                  <SegmentedControl
                    value={form.phoneCodeType}
                    onChange={(value) => setForm(prev => ({ ...prev, phoneCodeType: value as 'sms' | 'voice' }))}
                    data={[
                      { label: '短信验证码', value: 'sms' },
                      { label: '语音验证码', value: 'voice' },
                    ]}
                    fullWidth
                  />
                </>
              ) : (
                <TextInput
                  label="邮箱"
                  placeholder="请输入邮箱"
                  type="email"
                  value={form.email}
                  onChange={event => {
                    const value = event.currentTarget.value;
                    setForm(prev => ({ ...prev, email: value }));
                  }}
                />
              )}

              <Group grow align="end">
                <TextInput
                  label="验证码"
                  placeholder="请输入验证码"
                  value={form.verificationCode}
                  onChange={event => {
                    const value = event.currentTarget.value;
                    setForm(prev => ({ ...prev, verificationCode: value }));
                  }}
                />
                <Button
                  variant="outline"
                  onClick={() => void handleSendCode()}
                  loading={sendingCode}
                  disabled={countdown > 0}
                >
                  {countdown > 0 ? `${countdown}s后重发` : '获取验证码'}
                </Button>
              </Group>
              <Text className="company-auth-plain-note">
                {recoveryType === 'phone'
                  ? form.phoneCodeType === 'voice'
                    ? '验证码将通过语音电话发送，请接听电话并填写收到的验证码完成身份验证。'
                    : '请输入短信中收到的验证码完成身份验证。'
                  : '请输入邮件中收到的验证码完成身份验证。'}
              </Text>
            </Stack>
          </Paper>
        ) : null}

        {activeStep === 1 ? (
          <Paper className="company-auth-panel company-auth-simple-panel">
            <Stack gap="md" className="company-auth-input">
              <TextInput
                label={recoveryType === 'phone' ? '手机号' : '邮箱'}
                value={recoveryType === 'phone' ? form.phone : form.email}
                readOnly
              />
              <PasswordInput
                label="新密码"
                placeholder="请输入新密码"
                value={form.password}
                onChange={event => {
                  const value = event.currentTarget.value;
                  setForm(prev => ({ ...prev, password: value }));
                }}
              />
              <PasswordInput
                label="确认新密码"
                placeholder="请再次输入新密码"
                value={form.confirmPassword}
                onChange={event => {
                  const value = event.currentTarget.value;
                  setForm(prev => ({ ...prev, confirmPassword: value }));
                }}
              />
              <Text className="company-auth-plain-note">
                为保证账号安全，新密码长度至少 6 位，且需与原密码区分。
              </Text>
            </Stack>
          </Paper>
        ) : null}
      </Stack>
    </AuthLayout>
  );
}
