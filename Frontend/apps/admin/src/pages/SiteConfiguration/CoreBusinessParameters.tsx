import { useState } from "react";
import {
  Container,
  Paper,
  TextInput,
  Button,
  Group,
  Text,
  Stack,
  Title,
  Tabs,
  Select,
  Switch,
} from "@mantine/core";
import {
  FloppyDisk,
  Upload as UploadIcon,
  X,
} from "@phosphor-icons/react";
import { notifications } from "@mantine/notifications";

interface SiteConfig {
  siteName: string;
  logoUrl: string;
}

interface SystemParams {
  sessionTimeout: number;
  maxUploadSize: number;
  pageSize: number;
  enableCache: boolean;
  cacheExpire: number;
  timezone: string;
}

interface EmailConfig {
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPassword: string;
  fromEmail: string;
  fromName: string;
  enableSSL: boolean;
}

export function CoreBusinessParameters() {
  const [siteConfig, setSiteConfig] = useState<SiteConfig>({
    siteName: "我的网站",
    logoUrl: "",
  });

  const [systemParams, setSystemParams] = useState<SystemParams>({
    sessionTimeout: 30,
    maxUploadSize: 10,
    pageSize: 20,
    enableCache: true,
    cacheExpire: 3600,
    timezone: "Asia/Shanghai",
  });

  const [emailConfig, setEmailConfig] = useState<EmailConfig>({
    smtpHost: "smtp.example.com",
    smtpPort: 465,
    smtpUser: "noreply@example.com",
    smtpPassword: "",
    fromEmail: "noreply@example.com",
    fromName: "系统通知",
    enableSSL: true,
  });

  const [tempSiteConfig, setTempSiteConfig] = useState<SiteConfig>({ ...siteConfig });
  const [tempSystemParams, setTempSystemParams] = useState<SystemParams>({ ...systemParams });
  const [tempEmailConfig, setTempEmailConfig] = useState<EmailConfig>({ ...emailConfig });

  const handleSaveSiteConfig = () => {
    setSiteConfig(tempSiteConfig);
    notifications.show({
      title: "成功",
      message: "站点配置保存成功",
      color: "green",
    });
  };

  const handleResetSiteConfig = () => {
    setTempSiteConfig({ ...siteConfig });
    notifications.show({
      title: "提示",
      message: "已重置为上次保存的配置",
      color: "blue",
    });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 模拟文件上传，实际应该上传到服务器
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempSiteConfig({ ...tempSiteConfig, logoUrl: reader.result as string });
        notifications.show({
          title: "成功",
          message: "Logo上传成功",
          color: "green",
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setTempSiteConfig({ ...tempSiteConfig, logoUrl: "" });
    notifications.show({
      title: "提示",
      message: "Logo已移除",
      color: "blue",
    });
  };

  const handleSaveSystemParams = () => {
    setSystemParams(tempSystemParams);
    notifications.show({
      title: "成功",
      message: "系统参数保存成功",
      color: "green",
    });
  };

  const handleResetSystemParams = () => {
    setTempSystemParams({ ...systemParams });
    notifications.show({
      title: "提示",
      message: "已重置为上次保存的配置",
      color: "blue",
    });
  };

  const handleSaveEmailConfig = () => {
    if (!tempEmailConfig.smtpHost || !tempEmailConfig.fromEmail) {
      notifications.show({
        title: "错误",
        message: "请填写SMTP主机和发件人邮箱",
        color: "red",
      });
      return;
    }
    setEmailConfig(tempEmailConfig);
    notifications.show({
      title: "成功",
      message: "邮件配置保存成功",
      color: "green",
    });
  };

  const handleResetEmailConfig = () => {
    setTempEmailConfig({ ...emailConfig });
    notifications.show({
      title: "提示",
      message: "已重置为上次保存的配置",
      color: "blue",
    });
  };

  const handleTestEmail = () => {
    notifications.show({
      title: "提示",
      message: "正在发送测试邮件...",
      color: "blue",
    });
    setTimeout(() => {
      notifications.show({
        title: "成功",
        message: "测试邮件发送成功！请检查收件箱",
        color: "green",
      });
    }, 1500);
  };

  return (
    <Container size="xl" py="xl" style={{ height: '100%', overflowY: 'auto' }}>
      <Stack gap="lg">
        {/* 标题 */}
        <div>
          <Title order={1} size="h2" fw={600} c="gray.9">
            核心业务参数
          </Title>
          <Text size="sm" c="gray.6" mt={4}>
            管理站点基础信息、系统参数和邮件配置
          </Text>
        </div>

        <Tabs defaultValue="site">
          <Tabs.List>
            <Tabs.Tab value="site">基础文案管理</Tabs.Tab>
            <Tabs.Tab value="system">系统参数</Tabs.Tab>
            <Tabs.Tab value="email">邮件配置</Tabs.Tab>
          </Tabs.List>

          {/* 基础文案管理 */}
          <Tabs.Panel value="site" pt="md">
            <Paper shadow="sm" radius="md" withBorder>
              <Stack gap="md" p="md">
                <div>
                  <Title order={3} size="h4" fw={600}>
                    基础文案管理
                  </Title>
                  <Text size="sm" c="gray.6" mt={4}>
                    快速修改网站名称和Logo，无需改代码
                  </Text>
                </div>

                <Stack gap="md">
                  <TextInput
                    label="网站名称"
                    value={tempSiteConfig.siteName}
                    onChange={(e) => setTempSiteConfig({ ...tempSiteConfig, siteName: e.target.value })}
                    placeholder="请输入网站名称"
                  />

                  <div>
                    <Text size="sm" fw={500} mb="xs">
                      网站Logo
                    </Text>
                    <Group gap="xs">
                      <input
                        id="logoUrl"
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        style={{ display: "none" }}
                      />
                      <Button
                        variant="light"
                        leftSection={<UploadIcon size={16} />}
                        onClick={() => document.getElementById("logoUrl")?.click()}
                      >
                        上传Logo
                      </Button>
                      {tempSiteConfig.logoUrl && (
                        <Button
                          variant="light"
                          color="red"
                          leftSection={<X size={16} />}
                          onClick={handleRemoveLogo}
                        >
                          移除Logo
                        </Button>
                      )}
                    </Group>
                    {tempSiteConfig.logoUrl && (
                      <div style={{ marginTop: 16 }}>
                        <img
                          src={tempSiteConfig.logoUrl}
                          alt="Logo预览"
                          style={{ height: 64, width: "auto", objectFit: "contain", borderRadius: 4, border: "1px solid var(--mantine-color-gray-3)", padding: 8, backgroundColor: "white" }}
                        />
                      </div>
                    )}
                    <Text size="xs" c="gray.6" mt={4}>
                      推荐尺寸：200x60px，支持PNG、JPG、SVG格式
                    </Text>
                  </div>

                  <Group gap="md" mt="md">
                    <Button
                      leftSection={<FloppyDisk size={16} />}
                      onClick={handleSaveSiteConfig}
                    >
                      保存配置
                    </Button>
                    <Button variant="default" onClick={handleResetSiteConfig}>
                      重置
                    </Button>
                  </Group>

                  <div style={{ marginTop: 32, paddingTop: 24, borderTop: "1px solid var(--mantine-color-gray-3)" }}>
                    <Text fw={500} mb="md">当前配置预览</Text>
                    <Paper p="md" withBorder>
                      <Stack gap="md">
                        <div>
                          <Text size="sm" c="gray.6">网站名称：</Text>
                          <Text fw={500}>{siteConfig.siteName}</Text>
                        </div>
                        {siteConfig.logoUrl && (
                          <div>
                            <Text size="sm" c="gray.6" mb="xs">Logo：</Text>
                            <img
                              src={siteConfig.logoUrl}
                              alt="Logo"
                              style={{ height: 64, width: "auto", objectFit: "contain", borderRadius: 4, border: "1px solid var(--mantine-color-gray-3)", padding: 8, backgroundColor: "white" }}
                            />
                          </div>
                        )}
                      </Stack>
                    </Paper>
                  </div>
                </Stack>
              </Stack>
            </Paper>
          </Tabs.Panel>

          {/* 系统参数 */}
          <Tabs.Panel value="system" pt="md">
            <Paper shadow="sm" radius="md" withBorder>
              <Stack gap="md" p="md">
                <div>
                  <Title order={3} size="h4" fw={600}>
                    系统参数配置
                  </Title>
                  <Text size="sm" c="gray.6" mt={4}>
                    配置系统运行的核心参数
                  </Text>
                </div>

                <Stack gap="md">
                  <Group grow>
                    <TextInput
                      label="会话超时 (分钟)"
                      type="number"
                      value={tempSystemParams.sessionTimeout.toString()}
                      onChange={(e) => setTempSystemParams({ ...tempSystemParams, sessionTimeout: Number(e.target.value) })}
                      placeholder="30"
                    />
                    <TextInput
                      label="最大上传大小 (MB)"
                      type="number"
                      value={tempSystemParams.maxUploadSize.toString()}
                      onChange={(e) => setTempSystemParams({ ...tempSystemParams, maxUploadSize: Number(e.target.value) })}
                      placeholder="10"
                    />
                  </Group>

                  <Group grow>
                    <TextInput
                      label="默认分页大小"
                      type="number"
                      value={tempSystemParams.pageSize.toString()}
                      onChange={(e) => setTempSystemParams({ ...tempSystemParams, pageSize: Number(e.target.value) })}
                      placeholder="20"
                    />
                    <Select
                      label="时区设置"
                      value={tempSystemParams.timezone}
                      onChange={(value) => {
                        if (value) {
                          setTempSystemParams({ ...tempSystemParams, timezone: value });
                        }
                      }}
                      data={[
                        { value: "Asia/Shanghai", label: "Asia/Shanghai (UTC+8)" },
                        { value: "America/New_York", label: "America/New_York (UTC-5)" },
                        { value: "Europe/London", label: "Europe/London (UTC+0)" },
                        { value: "Asia/Tokyo", label: "Asia/Tokyo (UTC+9)" },
                      ]}
                    />
                  </Group>

                  <div>
                    <Group justify="space-between" p="md" style={{ border: "1px solid var(--mantine-color-gray-3)", borderRadius: 8 }}>
                      <div>
                        <Text fw={500}>启用缓存</Text>
                        <Text size="sm" c="gray.6">开启后可提升系统性能</Text>
                      </div>
                      <Switch
                        checked={tempSystemParams.enableCache}
                        onChange={(e) => setTempSystemParams({ ...tempSystemParams, enableCache: e.currentTarget.checked })}
                      />
                    </Group>

                    {tempSystemParams.enableCache && (
                      <TextInput
                        label="缓存过期时间 (秒)"
                        type="number"
                        value={tempSystemParams.cacheExpire.toString()}
                        onChange={(e) => setTempSystemParams({ ...tempSystemParams, cacheExpire: Number(e.target.value) })}
                        placeholder="3600"
                        mt="md"
                      />
                    )}
                  </div>

                  <Group gap="md" mt="md">
                    <Button
                      leftSection={<FloppyDisk size={16} />}
                      onClick={handleSaveSystemParams}
                    >
                      保存配置
                    </Button>
                    <Button variant="default" onClick={handleResetSystemParams}>
                      重置
                    </Button>
                  </Group>

                  <div style={{ marginTop: 32, paddingTop: 24, borderTop: "1px solid var(--mantine-color-gray-3)" }}>
                    <Text fw={500} mb="md">当前参数</Text>
                    <Paper p="md" withBorder>
                      <Group grow>
                        <div>
                          <Text size="sm" c="gray.6">会话超时：</Text>
                          <Text fw={500}>{systemParams.sessionTimeout} 分钟</Text>
                        </div>
                        <div>
                          <Text size="sm" c="gray.6">最大上传：</Text>
                          <Text fw={500}>{systemParams.maxUploadSize} MB</Text>
                        </div>
                        <div>
                          <Text size="sm" c="gray.6">分页大小：</Text>
                          <Text fw={500}>{systemParams.pageSize} 条/页</Text>
                        </div>
                        <div>
                          <Text size="sm" c="gray.6">时区：</Text>
                          <Text fw={500}>{systemParams.timezone}</Text>
                        </div>
                        <div>
                          <Text size="sm" c="gray.6">缓存状态：</Text>
                          <Text fw={500}>{systemParams.enableCache ? "已启用" : "已禁用"}</Text>
                        </div>
                        {systemParams.enableCache && (
                          <div>
                            <Text size="sm" c="gray.6">缓存过期：</Text>
                            <Text fw={500}>{systemParams.cacheExpire} 秒</Text>
                          </div>
                        )}
                      </Group>
                    </Paper>
                  </div>
                </Stack>
              </Stack>
            </Paper>
          </Tabs.Panel>

          {/* 邮件配置 */}
          <Tabs.Panel value="email" pt="md">
            <Paper shadow="sm" radius="md" withBorder>
              <Stack gap="md" p="md">
                <div>
                  <Title order={3} size="h4" fw={600}>
                    邮件服务配置
                  </Title>
                  <Text size="sm" c="gray.6" mt={4}>
                    配置SMTP服务器用于发送系统邮件
                  </Text>
                </div>

                <Stack gap="md">
                  <Group grow>
                    <TextInput
                      label="SMTP主机"
                      placeholder="smtp.example.com"
                      value={tempEmailConfig.smtpHost}
                      onChange={(e) => setTempEmailConfig({ ...tempEmailConfig, smtpHost: e.target.value })}
                      required
                    />
                    <TextInput
                      label="SMTP端口"
                      type="number"
                      placeholder="465"
                      value={tempEmailConfig.smtpPort.toString()}
                      onChange={(e) => setTempEmailConfig({ ...tempEmailConfig, smtpPort: Number(e.target.value) })}
                    />
                  </Group>

                  <Group grow>
                    <TextInput
                      label="SMTP用户名"
                      placeholder="用户名"
                      value={tempEmailConfig.smtpUser}
                      onChange={(e) => setTempEmailConfig({ ...tempEmailConfig, smtpUser: e.target.value })}
                    />
                    <TextInput
                      label="SMTP密码"
                      type="password"
                      placeholder="密码"
                      value={tempEmailConfig.smtpPassword}
                      onChange={(e) => setTempEmailConfig({ ...tempEmailConfig, smtpPassword: e.target.value })}
                    />
                  </Group>

                  <Group grow>
                    <TextInput
                      label="发件人邮箱"
                      type="email"
                      placeholder="noreply@example.com"
                      value={tempEmailConfig.fromEmail}
                      onChange={(e) => setTempEmailConfig({ ...tempEmailConfig, fromEmail: e.target.value })}
                      required
                    />
                    <TextInput
                      label="发件人名称"
                      placeholder="系统通知"
                      value={tempEmailConfig.fromName}
                      onChange={(e) => setTempEmailConfig({ ...tempEmailConfig, fromName: e.target.value })}
                    />
                  </Group>

                  <Group justify="space-between" p="md" style={{ border: "1px solid var(--mantine-color-gray-3)", borderRadius: 8 }}>
                    <div>
                      <Text fw={500}>启用SSL/TLS</Text>
                      <Text size="sm" c="gray.6">推荐开启以保证邮件传输安全</Text>
                    </div>
                    <Switch
                      checked={tempEmailConfig.enableSSL}
                      onChange={(e) => setTempEmailConfig({ ...tempEmailConfig, enableSSL: e.currentTarget.checked })}
                    />
                  </Group>

                  <Group gap="md" mt="md">
                    <Button
                      leftSection={<FloppyDisk size={16} />}
                      onClick={handleSaveEmailConfig}
                    >
                      保存配置
                    </Button>
                    <Button variant="default" onClick={handleResetEmailConfig}>
                      重置
                    </Button>
                    <Button variant="default" onClick={handleTestEmail}>
                      发送测试邮件
                    </Button>
                  </Group>

                  <div style={{ marginTop: 32, paddingTop: 24, borderTop: "1px solid var(--mantine-color-gray-3)" }}>
                    <Text fw={500} mb="md">当前配置</Text>
                    <Paper p="md" withBorder>
                      <Stack gap="sm">
                        <div>
                          <Text size="sm" c="gray.6">SMTP服务器：</Text>
                          <Text fw={500}>{emailConfig.smtpHost}:{emailConfig.smtpPort}</Text>
                        </div>
                        <div>
                          <Text size="sm" c="gray.6">SMTP用户：</Text>
                          <Text fw={500}>{emailConfig.smtpUser}</Text>
                        </div>
                        <div>
                          <Text size="sm" c="gray.6">发件人：</Text>
                          <Text fw={500}>{emailConfig.fromName} &lt;{emailConfig.fromEmail}&gt;</Text>
                        </div>
                        <div>
                          <Text size="sm" c="gray.6">SSL/TLS：</Text>
                          <Text fw={500}>{emailConfig.enableSSL ? "已启用" : "未启用"}</Text>
                        </div>
                      </Stack>
                    </Paper>
                  </div>
                </Stack>
              </Stack>
            </Paper>
          </Tabs.Panel>
        </Tabs>
      </Stack>
    </Container>
  );
}