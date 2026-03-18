import { useState } from "react";
import {
  Container,
  Paper,
  Textarea,
  Button,
  Badge,
  Group,
  Text,
  Stack,
  Title,
  Tabs,
  Modal,
  ScrollArea,
} from "@mantine/core";
import {
  FloppyDisk,
  FileText,
  Eye,
} from "@phosphor-icons/react";
import { notifications } from "@mantine/notifications";

interface LegalDocument {
  content: string;
  version: string;
  lastUpdated: string;
}

export function BasicComplianceConfiguration() {
  const [userAgreement, setUserAgreement] = useState<LegalDocument>({
    content: `# 用户服务协议

## 1. 协议的范围
本协议是您与本网站之间关于使用本网站服务所订立的协议。

## 2. 账号注册
2.1 用户需要注册一个账号才能使用本网站的某些服务。
2.2 用户应当提供真实、准确、完整的个人信息。
2.3 用户应当妥善保管账号和密码，对账号下的所有活动负责。

## 3. 使用规则
3.1 用户在使用本网站服务时，必须遵守中华人民共和国相关法律法规。
3.2 用户不得利用本网站服务从事违法违规活动。
3.3 用户不得干扰本网站的正常运营。

## 4. 隐私保护
本网站重视用户隐私保护，具体请查看《隐私政策》。

## 5. 知识产权
5.1 本网站的内容受知识产权法保护。
5.2 未经许可，用户不得复制、传播本网站内容。

## 6. 免责声明
本网站对服务不作任何明示或暗示的保证，包括但不限于可用性、准确性、可靠性。

## 7. 协议修改
本网站有权随时修改本协议，修改后的协议将在网站上公布。

## 8. 法律适用和争议解决
本协议适用中华人民共和国法律。如发生争议，应友好协商解决。

最后更新：2024年1月1日
版本：v1.0`,
    version: "v1.0",
    lastUpdated: "2024-01-01",
  });

  const [privacyPolicy, setPrivacyPolicy] = useState<LegalDocument>({
    content: `# 隐私政策

## 引言
本隐私政策说明我们如何收集、使用、存储和保护您的个人信息。

## 1. 我们收集的信息
1.1 账号信息：用户名、邮箱、电话号码等。
1.2 使用信息：访问时间、IP地址、浏览记录等。
1.3 设备信息：设备型号、操作系统、浏览器类型等。

## 2. 信息的使用
2.1 提供和改进服务。
2.2 发送服务通知和营销信息（经用户同意）。
2.3 保护账号安全，防止欺诈。
2.4 遵守法律法规要求。

## 3. 信息的共享
3.1 我们不会向第三方出售您的个人信息。
3.2 在以下情况下，我们可能共享信息：
   - 获得您的明确同意
   - 法律法规要求
   - 与服务提供商共享（仅限提供服务所需）

## 4. 信息的存储
4.1 我们将信息存储在安全的服务器上。
4.2 我们采用加密等技术保护信息安全。
4.3 我们会保留信息至服务终止或法律要求的期限。

## 5. 您的权利
5.1 访问和更新您的个人信息。
5.2 删除您的个人信息。
5.3 撤回同意。
5.4 投诉和举报。

## 6. Cookie的使用
我们使用Cookie来改善用户体验。您可以在浏览器设置中管理Cookie。

## 7. 未成年人保护
我们不会故意收集未满18岁未成年人的个人信息。

## 8. 隐私政策的更新
我们可能会更新本隐私政策。更新后的政策将在网站上公布。

## 9. 联系我们
如有疑问，请通过以下方式联系我们：
- 邮箱：privacy@example.com
- 电话：400-123-4567

最后更新：2024年1月1日
版本：v1.0`,
    version: "v1.0",
    lastUpdated: "2024-01-01",
  });

  const [tempUserAgreement, setTempUserAgreement] = useState(userAgreement.content);
  const [tempPrivacyPolicy, setTempPrivacyPolicy] = useState(privacyPolicy.content);
  const [showPreview, setShowPreview] = useState(false);
  const [previewContent, setPreviewContent] = useState("");

  const handleSaveUserAgreement = () => {
    const version = `v${parseFloat(userAgreement.version.replace('v', '')) + 0.1}`;
    setUserAgreement({
      content: tempUserAgreement,
      version,
      lastUpdated: new Date().toISOString().split('T')[0],
    });
    notifications.show({
      title: "成功",
      message: "用户协议已保存",
      color: "green",
    });
  };

  const handleSavePrivacyPolicy = () => {
    const version = `v${parseFloat(privacyPolicy.version.replace('v', '')) + 0.1}`;
    setPrivacyPolicy({
      content: tempPrivacyPolicy,
      version,
      lastUpdated: new Date().toISOString().split('T')[0],
    });
    notifications.show({
      title: "成功",
      message: "隐私政策已保存",
      color: "green",
    });
  };

  const handleResetUserAgreement = () => {
    setTempUserAgreement(userAgreement.content);
    notifications.show({
      title: "提示",
      message: "已重置为上次保存的版本",
      color: "blue",
    });
  };

  const handleResetPrivacyPolicy = () => {
    setTempPrivacyPolicy(privacyPolicy.content);
    notifications.show({
      title: "提示",
      message: "已重置为上次保存的版本",
      color: "blue",
    });
  };

  const handlePreview = (content: string) => {
    setPreviewContent(content);
    setShowPreview(true);
  };

  return (
    <Container size="xl" py="md" style={{ height: '100%', overflowY: 'auto' }}>
      <Stack gap="lg">
        <div>
          <Title order={2} mb="xs">基本合规配置</Title>
          <Text c="dimmed" size="sm">
            管理用户协议与隐私政策，方便更新法律文件版本
          </Text>
        </div>

        <Tabs defaultValue="agreement">
          <Tabs.List>
            <Tabs.Tab value="agreement">用户服务协议</Tabs.Tab>
            <Tabs.Tab value="privacy">隐私政策</Tabs.Tab>
          </Tabs.List>

          {/* 用户服务协议 */}
          <Tabs.Panel value="agreement" pt="lg">
            <Paper shadow="sm" p="md" withBorder>
              <Stack gap="lg">
                <Group justify="space-between" align="flex-start">
                  <div>
                    <Title order={4} mb={4}>用户服务协议</Title>
                    <Text c="dimmed" size="sm">
                      管理用户注册和使用服务时需要同意的条款
                    </Text>
                  </div>
                  <Group gap="xs">
                    <Badge variant="light">{userAgreement.version}</Badge>
                    <Text size="sm" c="dimmed">
                      最后更新: {userAgreement.lastUpdated}
                    </Text>
                  </Group>
                </Group>

                <div>
                  <Group justify="space-between" mb="xs">
                    <Text size="sm" fw={500}>协议内容</Text>
                    <Button
                      variant="light"
                      size="xs"
                      leftSection={<Eye size={16} />}
                      onClick={() => handlePreview(tempUserAgreement)}
                    >
                      预览
                    </Button>
                  </Group>
                  <Textarea
                    value={tempUserAgreement}
                    onChange={(e) => setTempUserAgreement(e.target.value)}
                    rows={20}
                    placeholder="请输入用户服务协议内容（支持Markdown格式）"
                    styles={{
                      input: {
                        fontFamily: "monospace",
                        fontSize: "14px",
                      },
                    }}
                  />
                  <Text size="xs" c="dimmed" mt="xs">
                    支持Markdown格式。保存后将自动生成新版本号。
                  </Text>
                </div>

                <Group gap="sm">
                  <Button
                    leftSection={<FloppyDisk size={18} />}
                    onClick={handleSaveUserAgreement}
                  >
                    保存协议
                  </Button>
                  <Button variant="light" onClick={handleResetUserAgreement}>
                    重置
                  </Button>
                </Group>

                <Paper p="md" withBorder bg="gray.0" mt="xl">
                  <Group justify="space-between" mb="md">
                    <Group gap="xs">
                      <FileText size={18} />
                      <Text fw={500}>当前发布版本</Text>
                    </Group>
                  </Group>
                  <Group justify="space-between" mb="md">
                    <Group gap="xs">
                      <Badge>{userAgreement.version}</Badge>
                      <Text size="sm" c="dimmed">
                        {userAgreement.lastUpdated}
                      </Text>
                    </Group>
                    <Button
                      variant="light"
                      size="xs"
                      leftSection={<Eye size={16} />}
                      onClick={() => handlePreview(userAgreement.content)}
                    >
                      查看
                    </Button>
                  </Group>
                  <ScrollArea h={160}>
                    <Paper p="sm" bg="white" style={{ fontFamily: "monospace" }}>
                      <Text size="xs" style={{ whiteSpace: "pre-wrap" }}>
                        {userAgreement.content.substring(0, 300)}...
                      </Text>
                    </Paper>
                  </ScrollArea>
                </Paper>
              </Stack>
            </Paper>
          </Tabs.Panel>

          {/* 隐私政策 */}
          <Tabs.Panel value="privacy" pt="lg">
            <Paper shadow="sm" p="md" withBorder>
              <Stack gap="lg">
                <Group justify="space-between" align="flex-start">
                  <div>
                    <Title order={4} mb={4}>隐私政策</Title>
                    <Text c="dimmed" size="sm">
                      说明如何收集、使用、存储和保护用户的个人信息
                    </Text>
                  </div>
                  <Group gap="xs">
                    <Badge variant="light">{privacyPolicy.version}</Badge>
                    <Text size="sm" c="dimmed">
                      最后更新: {privacyPolicy.lastUpdated}
                    </Text>
                  </Group>
                </Group>

                <div>
                  <Group justify="space-between" mb="xs">
                    <Text size="sm" fw={500}>政策内容</Text>
                    <Button
                      variant="light"
                      size="xs"
                      leftSection={<Eye size={16} />}
                      onClick={() => handlePreview(tempPrivacyPolicy)}
                    >
                      预览
                    </Button>
                  </Group>
                  <Textarea
                    value={tempPrivacyPolicy}
                    onChange={(e) => setTempPrivacyPolicy(e.target.value)}
                    rows={20}
                    placeholder="请输入隐私政策内容（支持Markdown格式）"
                    styles={{
                      input: {
                        fontFamily: "monospace",
                        fontSize: "14px",
                      },
                    }}
                  />
                  <Text size="xs" c="dimmed" mt="xs">
                    支持Markdown格式。保存后将自动生成新版本号。
                  </Text>
                </div>

                <Group gap="sm">
                  <Button
                    leftSection={<FloppyDisk size={18} />}
                    onClick={handleSavePrivacyPolicy}
                  >
                    保存政策
                  </Button>
                  <Button variant="light" onClick={handleResetPrivacyPolicy}>
                    重置
                  </Button>
                </Group>

                <Paper p="md" withBorder bg="gray.0" mt="xl">
                  <Group justify="space-between" mb="md">
                    <Group gap="xs">
                      <FileText size={18} />
                      <Text fw={500}>当前发布版本</Text>
                    </Group>
                  </Group>
                  <Group justify="space-between" mb="md">
                    <Group gap="xs">
                      <Badge>{privacyPolicy.version}</Badge>
                      <Text size="sm" c="dimmed">
                        {privacyPolicy.lastUpdated}
                      </Text>
                    </Group>
                    <Button
                      variant="light"
                      size="xs"
                      leftSection={<Eye size={16} />}
                      onClick={() => handlePreview(privacyPolicy.content)}
                    >
                      查看
                    </Button>
                  </Group>
                  <ScrollArea h={160}>
                    <Paper p="sm" bg="white" style={{ fontFamily: "monospace" }}>
                      <Text size="xs" style={{ whiteSpace: "pre-wrap" }}>
                        {privacyPolicy.content.substring(0, 300)}...
                      </Text>
                    </Paper>
                  </ScrollArea>
                </Paper>
              </Stack>
            </Paper>
          </Tabs.Panel>
        </Tabs>

        {/* 预览对话框 */}
        <Modal
          opened={showPreview}
          onClose={() => setShowPreview(false)}
          title="文档预览"
          size="xl"
        >
          <ScrollArea h="calc(90vh - 120px)">
            <Paper p="md" bg="gray.0">
              <Text
                size="sm"
                style={{
                  whiteSpace: "pre-wrap",
                  fontFamily: "monospace",
                }}
              >
                {previewContent}
              </Text>
            </Paper>
          </ScrollArea>
        </Modal>
      </Stack>
    </Container>
  );
}
