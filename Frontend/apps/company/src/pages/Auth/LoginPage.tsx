import {
  Anchor,
  Button,
  Checkbox,
  Group,
  NativeSelect,
  Paper,
  PasswordInput,
  SegmentedControl,
  Stack,
  Tabs,
  Text,
  TextInput,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { ArrowRight } from '@phosphor-icons/react';
import { useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../../auth/AuthContext';
import { sendCompanySmsCode, sendCompanyVoiceCode } from '../../auth/companyAuth';
import { AuthFooterLink, AuthLayout } from './AuthLayout';

const COUNTRY_CODE_OPTIONS = ['+86', '+852', '+853', '+886', '+60', '+65', '+1'];

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const authContext = useContext(AuthContext);
  const login = authContext?.login || (async () => {
    throw new Error('认证服务未初始化，请刷新页面重试');
  });
  const [activeTab, setActiveTab] = useState<string>('password');
  const [passwordForm, setPasswordForm] = useState({
    account: '',
    password: '',
    rememberMe: true,
  });
  const [codeForm, setCodeForm] = useState({
    phone: '',
    code: '',
    countryCode: '+86',
    codeType: 'sms' as 'sms' | 'voice',
  });
  const [sendingCode, setSendingCode] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const redirectTarget = useMemo(() => searchParams.get('redirect') || '/', [searchParams]);
  const presetAccount = searchParams.get('account') || '';

  useEffect(() => {
    if (presetAccount) {
      setPasswordForm(prev => ({ ...prev, account: presetAccount }));
    }
  }, [presetAccount]);

  useEffect(() => {
    if (!countdown) {
      return;
    }

    const timer = window.setTimeout(() => {
      setCountdown(prev => Math.max(prev - 1, 0));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [countdown]);

  const handlePasswordLogin = async () => {
    if (!passwordForm.account.trim()) {
      notifications.show({ color: 'red', title: '请输入账号', message: '支持手机号或邮箱登录。' });
      return;
    }

    if (!passwordForm.password) {
      notifications.show({ color: 'red', title: '请输入密码', message: '密码不能为空。' });
      return;
    }

    setSubmitting(true);
    try {
      await login({
        type: 'password',
        account: passwordForm.account.trim(),
        password: passwordForm.password,
        rememberMe: passwordForm.rememberMe,
      });
      notifications.show({ color: 'teal', title: '登录成功', message: '欢迎进入企业大学系统。' });
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : '登录失败，请稍后重试';
      notifications.show({ color: 'red', title: '登录失败', message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCodeLogin = async () => {
    if (!codeForm.phone.trim()) {
      notifications.show({ color: 'red', title: '请输入手机号', message: '验证码登录需要先填写手机号。' });
      return;
    }

    if (!codeForm.code.trim()) {
      notifications.show({ color: 'red', title: '请输入验证码', message: '验证码不能为空。' });
      return;
    }

    setSubmitting(true);
    try {
      await login({
        type: 'code',
        channel: codeForm.codeType,
        phone: codeForm.phone.trim(),
        code: codeForm.code.trim(),
        countryCode: codeForm.countryCode,
      });
      notifications.show({ color: 'teal', title: '登录成功', message: '已完成企业身份验证。' });
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : '验证码登录失败，请稍后重试';
      notifications.show({ color: 'red', title: '登录失败', message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendCode = async () => {
    if (!codeForm.phone.trim()) {
      notifications.show({ color: 'red', title: '请输入手机号', message: '发送验证码前请先填写手机号。' });
      return;
    }

    setSendingCode(true);
    try {
      if (codeForm.codeType === 'voice') {
        await sendCompanyVoiceCode(codeForm.phone.trim(), codeForm.countryCode);
        notifications.show({
          color: 'teal',
          title: '语音验证码已发送',
          message: '验证码已通过语音电话发送，请接听电话并填写收到的验证码。',
        });
      } else {
        await sendCompanySmsCode(codeForm.phone.trim(), codeForm.countryCode);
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
  };

  return (
    <AuthLayout
      title="登录"
      subtitle="请输入您的企业账号信息，登录后将直接进入企业端系统。"
      footer={
        <Group gap={18} className="company-auth-footer-actions">
          <AuthFooterLink label="没有账号?" to="/register" text="去注册" />
          <Button
            radius="xl"
            rightSection={<ArrowRight size={16} />}
            onClick={() => {
              if (activeTab === 'password') {
                void handlePasswordLogin();
                return;
              }
              void handleCodeLogin();
            }}
            loading={submitting}
          >
            下一步
          </Button>
        </Group>
      }
    >
      <Stack gap={18}>

        <Tabs
          value={activeTab}
          onChange={value => setActiveTab(value || 'password')}
          className="company-auth-tabs"
        >
          <Tabs.List>
            <Tabs.Tab value="password">密码登录</Tabs.Tab>
            <Tabs.Tab value="code">验证码登录</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="password" pt="lg">
            <Paper className="company-auth-panel company-auth-simple-panel">
              <Stack gap="md" className="company-auth-input">
                <TextInput
                  label="手机号/邮箱"
                  placeholder="请输入手机号或邮箱"
                  value={passwordForm.account}
                  onChange={event => {
                    const value = event.currentTarget.value;
                    setPasswordForm(prev => ({ ...prev, account: value }));
                  }}
                />
                <PasswordInput
                  label="密码"
                  placeholder="请输入密码"
                  value={passwordForm.password}
                  onChange={event => {
                    const value = event.currentTarget.value;
                    setPasswordForm(prev => ({ ...prev, password: value }));
                  }}
                />
                <Group justify="space-between" align="center">
                  <Checkbox
                    checked={passwordForm.rememberMe}
                    onChange={event => {
                      const checked = event.currentTarget.checked;
                      setPasswordForm(prev => ({ ...prev, rememberMe: checked }));
                    }}
                    label="记住本机登录状态"
                  />
                  <Anchor
                    component="button"
                    type="button"
                    c="blue.6"
                    size="sm"
                    onClick={() => navigate('/forgot-password')}
                  >
                    忘记密码?
                  </Anchor>
                </Group>
              </Stack>
            </Paper>
          </Tabs.Panel>

          <Tabs.Panel value="code" pt="lg">
            <Paper className="company-auth-panel company-auth-simple-panel">
              <Stack gap="md" className="company-auth-input">
                <SegmentedControl
                  value={codeForm.codeType}
                  onChange={(value) => setCodeForm(prev => ({ ...prev, codeType: value as 'sms' | 'voice' }))}
                  data={[
                    { label: '短信验证码', value: 'sms' },
                    { label: '语音验证码', value: 'voice' },
                  ]}
                  fullWidth
                />
                <div className="company-auth-phone-row">
                  <div className="company-auth-prefix">
                    <NativeSelect
                      label="手机号"
                      data={COUNTRY_CODE_OPTIONS}
                      value={codeForm.countryCode}
                      onChange={event => {
                        const value = event.currentTarget.value;
                        setCodeForm(prev => ({ ...prev, countryCode: value }));
                      }}
                    />
                  </div>
                  <TextInput
                    label="&nbsp;"
                    placeholder="请输入手机号"
                    value={codeForm.phone}
                    onChange={event => {
                      const value = event.currentTarget.value;
                      setCodeForm(prev => ({ ...prev, phone: value }));
                    }}
                  />
                </div>
                <div className="company-auth-code-row">
                  <TextInput
                    label="验证码"
                    placeholder="请输入验证码"
                    value={codeForm.code}
                    onChange={event => {
                      const value = event.currentTarget.value;
                      setCodeForm(prev => ({ ...prev, code: value }));
                    }}
                  />
                  <Button
                    variant="outline"
                    className="company-auth-code-button"
                    onClick={() => void handleSendCode()}
                    loading={sendingCode}
                    disabled={countdown > 0}
                  >
                    {countdown > 0 ? `${countdown}s后重发` : '获取验证码'}
                  </Button>
                </div>
                <Text className="company-auth-plain-note">
                  {codeForm.codeType === 'voice' 
                    ? '验证码将通过语音电话发送，请接听电话并填写收到的验证码。'
                    : '请输入短信中收到的验证码完成登录。页面保留区号选择，短信接口按手机号进行校验。'}
                </Text>
              </Stack>
            </Paper>
          </Tabs.Panel>
        </Tabs>

        <Text className="company-auth-caption">
          登录即表示您同意企业服务协议与隐私政策。若企业仍在审核中，登录后将进入审核状态页。
        </Text>
      </Stack>
    </AuthLayout>
  );
}
