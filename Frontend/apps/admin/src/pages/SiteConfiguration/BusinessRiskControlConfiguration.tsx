import { useState } from "react";
import {
  Container,
  Paper,
  TextInput,
  Button,
  Table,
  Badge,
  Group,
  Text,
  Stack,
  Modal,
  ActionIcon,
  Title,
  Tabs,
  Alert,
  Switch,
  Radio,
} from "@mantine/core";
import {
  Plus,
  Pencil,
  Trash,
  Warning,
} from "@phosphor-icons/react";
import { notifications } from "@mantine/notifications";

interface LoginRule {
  id: string;
  name: string;
  maxAttempts: number;
  lockDuration: number;
  checkRemoteLogin: boolean;
  enabled: boolean;
}

interface ApiLimit {
  id: string;
  apiPath: string;
  maxRequests: number;
  timeWindow: number;
  maxConcurrent: number;
  enabled: boolean;
}

interface SensitiveWord {
  id: string;
  word: string;
  category: string;
  severity: "high" | "medium" | "low";
  createdAt: string;
}

export function BusinessRiskControlConfiguration() {
  const [loginRules, setLoginRules] = useState<LoginRule[]>([
    { id: "1", name: "普通用户登录", maxAttempts: 5, lockDuration: 30, checkRemoteLogin: true, enabled: true },
    { id: "2", name: "管理员登录", maxAttempts: 3, lockDuration: 60, checkRemoteLogin: true, enabled: true },
  ]);

  const [apiLimits, setApiLimits] = useState<ApiLimit[]>([
    { id: "1", apiPath: "/api/user/*", maxRequests: 100, timeWindow: 60, maxConcurrent: 10, enabled: true },
    { id: "2", apiPath: "/api/upload", maxRequests: 10, timeWindow: 60, maxConcurrent: 3, enabled: true },
    { id: "3", apiPath: "/api/search", maxRequests: 50, timeWindow: 60, maxConcurrent: 20, enabled: true },
  ]);

  const [sensitiveWords, setSensitiveWords] = useState<SensitiveWord[]>([
    { id: "1", word: "违禁内容", category: "违法", severity: "high", createdAt: "2024-01-01" },
    { id: "2", word: "敏感词汇", category: "政治", severity: "high", createdAt: "2024-01-01" },
    { id: "3", word: "垃圾信息", category: "垃圾", severity: "medium", createdAt: "2024-02-01" },
    { id: "4", word: "广告推广", category: "广告", severity: "low", createdAt: "2024-03-01" },
  ]);

  const [isLoginRuleDialogOpen, setIsLoginRuleDialogOpen] = useState(false);
  const [isApiLimitDialogOpen, setIsApiLimitDialogOpen] = useState(false);
  const [isWordDialogOpen, setIsWordDialogOpen] = useState(false);
  
  const [editingLoginRule, setEditingLoginRule] = useState<LoginRule | null>(null);
  const [editingApiLimit, setEditingApiLimit] = useState<ApiLimit | null>(null);
  const [editingWord, setEditingWord] = useState<SensitiveWord | null>(null);

  const [loginRuleForm, setLoginRuleForm] = useState({
    name: "",
    maxAttempts: 5,
    lockDuration: 30,
    checkRemoteLogin: true,
  });

  const [apiLimitForm, setApiLimitForm] = useState({
    apiPath: "",
    maxRequests: 100,
    timeWindow: 60,
    maxConcurrent: 10,
  });

  const [wordForm, setWordForm] = useState<{
    word: string;
    category: string;
    severity: "high" | "medium" | "low";
  }>({
    word: "",
    category: "",
    severity: "medium",
  });

  // 登录风控规则
  const handleAddLoginRule = () => {
    if (!loginRuleForm.name || loginRuleForm.maxAttempts <= 0) {
      notifications.show({
        title: "错误",
        message: "请填写所有必填项且次数必须大于0",
        color: "red",
      });
      return;
    }

    const newRule: LoginRule = {
      id: Date.now().toString(),
      ...loginRuleForm,
      enabled: true,
    };

    setLoginRules([...loginRules, newRule]);
    setLoginRuleForm({ name: "", maxAttempts: 5, lockDuration: 30, checkRemoteLogin: true });
    setIsLoginRuleDialogOpen(false);
    notifications.show({
      title: "成功",
      message: "登录风控规则添加成功",
      color: "green",
    });
  };

  const handleEditLoginRule = () => {
    if (!editingLoginRule) return;

    setLoginRules(loginRules.map(r => r.id === editingLoginRule.id ? { ...editingLoginRule, ...loginRuleForm } : r));
    setEditingLoginRule(null);
    setLoginRuleForm({ name: "", maxAttempts: 5, lockDuration: 30, checkRemoteLogin: true });
    setIsLoginRuleDialogOpen(false);
    notifications.show({
      title: "成功",
      message: "登录风控规则更新成功",
      color: "green",
    });
  };

  const handleDeleteLoginRule = (id: string) => {
    setLoginRules(loginRules.filter(r => r.id !== id));
    notifications.show({
      title: "成功",
      message: "登录风控规则删除成功",
      color: "green",
    });
  };

  const handleToggleLoginRule = (id: string) => {
    setLoginRules(loginRules.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
    notifications.show({
      title: "成功",
      message: "规则状态已更新",
      color: "green",
    });
  };

  const openEditLoginRuleDialog = (rule: LoginRule) => {
    setEditingLoginRule(rule);
    setLoginRuleForm({
      name: rule.name,
      maxAttempts: rule.maxAttempts,
      lockDuration: rule.lockDuration,
      checkRemoteLogin: rule.checkRemoteLogin,
    });
    setIsLoginRuleDialogOpen(true);
  };

  // API限流规则
  const handleAddApiLimit = () => {
    if (!apiLimitForm.apiPath || apiLimitForm.maxRequests <= 0) {
      notifications.show({
        title: "错误",
        message: "请填写所有必填项且限制必须大于0",
        color: "red",
      });
      return;
    }

    const newLimit: ApiLimit = {
      id: Date.now().toString(),
      ...apiLimitForm,
      enabled: true,
    };

    setApiLimits([...apiLimits, newLimit]);
    setApiLimitForm({ apiPath: "", maxRequests: 100, timeWindow: 60, maxConcurrent: 10 });
    setIsApiLimitDialogOpen(false);
    notifications.show({
      title: "成功",
      message: "API限流规则添加成功",
      color: "green",
    });
  };

  const handleEditApiLimit = () => {
    if (!editingApiLimit) return;

    setApiLimits(apiLimits.map(a => a.id === editingApiLimit.id ? { ...editingApiLimit, ...apiLimitForm } : a));
    setEditingApiLimit(null);
    setApiLimitForm({ apiPath: "", maxRequests: 100, timeWindow: 60, maxConcurrent: 10 });
    setIsApiLimitDialogOpen(false);
    notifications.show({
      title: "成功",
      message: "API限流规则更新成功",
      color: "green",
    });
  };

  const handleDeleteApiLimit = (id: string) => {
    setApiLimits(apiLimits.filter(a => a.id !== id));
    notifications.show({
      title: "成功",
      message: "API限流规则删除成功",
      color: "green",
    });
  };

  const handleToggleApiLimit = (id: string) => {
    setApiLimits(apiLimits.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a));
    notifications.show({
      title: "成功",
      message: "规则状态已更新",
      color: "green",
    });
  };

  const openEditApiLimitDialog = (limit: ApiLimit) => {
    setEditingApiLimit(limit);
    setApiLimitForm({
      apiPath: limit.apiPath,
      maxRequests: limit.maxRequests,
      timeWindow: limit.timeWindow,
      maxConcurrent: limit.maxConcurrent,
    });
    setIsApiLimitDialogOpen(true);
  };

  // 敏感词管理
  const handleAddWord = () => {
    if (!wordForm.word || !wordForm.category) {
      notifications.show({
        title: "错误",
        message: "请填写所有必填项",
        color: "red",
      });
      return;
    }

    const newWord: SensitiveWord = {
      id: Date.now().toString(),
      ...wordForm,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setSensitiveWords([...sensitiveWords, newWord]);
    setWordForm({ word: "", category: "", severity: "medium" });
    setIsWordDialogOpen(false);
    notifications.show({
      title: "成功",
      message: "敏感词添加成功",
      color: "green",
    });
  };

  const handleEditWord = () => {
    if (!editingWord) return;

    setSensitiveWords(sensitiveWords.map(w => w.id === editingWord.id ? { ...editingWord, ...wordForm } : w));
    setEditingWord(null);
    setWordForm({ word: "", category: "", severity: "medium" });
    setIsWordDialogOpen(false);
    notifications.show({
      title: "成功",
      message: "敏感词更新成功",
      color: "green",
    });
  };

  const handleDeleteWord = (id: string) => {
    setSensitiveWords(sensitiveWords.filter(w => w.id !== id));
    notifications.show({
      title: "成功",
      message: "敏感词删除成功",
      color: "green",
    });
  };

  const openEditWordDialog = (word: SensitiveWord) => {
    setEditingWord(word);
    setWordForm({
      word: word.word,
      category: word.category,
      severity: word.severity,
    });
    setIsWordDialogOpen(true);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high": return "red";
      case "medium": return "yellow";
      case "low": return "gray";
      default: return "gray";
    }
  };

  const getSeverityLabel = (severity: string) => {
    switch (severity) {
      case "high": return "高";
      case "medium": return "中";
      case "low": return "低";
      default: return severity;
    }
  };

  return (
    <Container size="xl" py="xl" style={{ height: '100%', overflowY: 'auto' }}>
      <Stack gap="lg">
        {/* 标题 */}
        <div>
          <Title order={1} size="h2" fw={600} c="gray.9">
            业务风控配置
          </Title>
          <Text size="sm" c="gray.6" mt={4}>
            设置登录风控、API限流和内容审核规则
          </Text>
        </div>

        <Tabs defaultValue="login">
          <Tabs.List>
            <Tabs.Tab value="login">登录风控</Tabs.Tab>
            <Tabs.Tab value="api">API限流</Tabs.Tab>
            <Tabs.Tab value="sensitive">敏感词过滤</Tabs.Tab>
          </Tabs.List>

          {/* 登录风控 */}
          <Tabs.Panel value="login" pt="md">
            <Paper shadow="sm" radius="md" withBorder>
              <Stack gap="md" p="md">
                <Group justify="space-between" wrap="wrap">
                  <div>
                    <Title order={3} size="h4" fw={600}>
                      登录风控规则
                    </Title>
                    <Text size="sm" c="gray.6" mt={4}>
                      设置登录尝试次数限制、账号锁定和异地登录检测
                    </Text>
                  </div>
                  <Button
                    leftSection={<Plus size={16} />}
                    onClick={() => {
                      setEditingLoginRule(null);
                      setLoginRuleForm({ name: "", maxAttempts: 5, lockDuration: 30, checkRemoteLogin: true });
                      setIsLoginRuleDialogOpen(true);
                    }}
                  >
                    添加规则
                  </Button>
                </Group>

                <div style={{ overflowX: "auto" }}>
                  <Table striped highlightOnHover>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>规则名称</Table.Th>
                        <Table.Th>最大尝试次数</Table.Th>
                        <Table.Th>锁定时长</Table.Th>
                        <Table.Th>异地登录检测</Table.Th>
                        <Table.Th>状态</Table.Th>
                        <Table.Th>操作</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {loginRules.map(rule => (
                        <Table.Tr key={rule.id}>
                          <Table.Td>{rule.name}</Table.Td>
                          <Table.Td>{rule.maxAttempts} 次</Table.Td>
                          <Table.Td>{rule.lockDuration} 分钟</Table.Td>
                          <Table.Td>
                            <Badge variant="light" color={rule.checkRemoteLogin ? "blue" : "gray"}>
                              {rule.checkRemoteLogin ? "已启用" : "未启用"}
                            </Badge>
                          </Table.Td>
                          <Table.Td>
                            <Switch
                              checked={rule.enabled}
                              onChange={() => handleToggleLoginRule(rule.id)}
                            />
                          </Table.Td>
                          <Table.Td>
                            <Group gap="xs">
                              <ActionIcon
                                variant="subtle"
                                color="blue"
                                onClick={() => openEditLoginRuleDialog(rule)}
                              >
                                <Pencil size={16} />
                              </ActionIcon>
                              <ActionIcon
                                variant="subtle"
                                color="red"
                                onClick={() => handleDeleteLoginRule(rule.id)}
                              >
                                <Trash size={16} />
                              </ActionIcon>
                            </Group>
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </div>
              </Stack>
            </Paper>
          </Tabs.Panel>

          {/* API限流 */}
          <Tabs.Panel value="api" pt="md">
            <Paper shadow="sm" radius="md" withBorder>
              <Stack gap="md" p="md">
                <Group justify="space-between" wrap="wrap">
                  <div>
                    <Title order={3} size="h4" fw={600}>
                      API限流规则
                    </Title>
                    <Text size="sm" c="gray.6" mt={4}>
                      设置API调用频率限制和并发控制
                    </Text>
                  </div>
                  <Button
                    leftSection={<Plus size={16} />}
                    onClick={() => {
                      setEditingApiLimit(null);
                      setApiLimitForm({ apiPath: "", maxRequests: 100, timeWindow: 60, maxConcurrent: 10 });
                      setIsApiLimitDialogOpen(true);
                    }}
                  >
                    添加规则
                  </Button>
                </Group>

                <div style={{ overflowX: "auto" }}>
                  <Table striped highlightOnHover>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>API路径</Table.Th>
                        <Table.Th>最大请求数</Table.Th>
                        <Table.Th>时间窗口</Table.Th>
                        <Table.Th>最大并发</Table.Th>
                        <Table.Th>状态</Table.Th>
                        <Table.Th>操作</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {apiLimits.map(limit => (
                        <Table.Tr key={limit.id}>
                          <Table.Td>
                            <Text ff="monospace" size="sm">{limit.apiPath}</Text>
                          </Table.Td>
                          <Table.Td>{limit.maxRequests} 次</Table.Td>
                          <Table.Td>{limit.timeWindow} 秒</Table.Td>
                          <Table.Td>{limit.maxConcurrent} 个</Table.Td>
                          <Table.Td>
                            <Switch
                              checked={limit.enabled}
                              onChange={() => handleToggleApiLimit(limit.id)}
                            />
                          </Table.Td>
                          <Table.Td>
                            <Group gap="xs">
                              <ActionIcon
                                variant="subtle"
                                color="blue"
                                onClick={() => openEditApiLimitDialog(limit)}
                              >
                                <Pencil size={16} />
                              </ActionIcon>
                              <ActionIcon
                                variant="subtle"
                                color="red"
                                onClick={() => handleDeleteApiLimit(limit.id)}
                              >
                                <Trash size={16} />
                              </ActionIcon>
                            </Group>
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </div>
              </Stack>
            </Paper>
          </Tabs.Panel>

          {/* 敏感词过滤 */}
          <Tabs.Panel value="sensitive" pt="md">
            <Paper shadow="sm" radius="md" withBorder>
              <Stack gap="md" p="md">
                <Group justify="space-between" wrap="wrap">
                  <div>
                    <Title order={3} size="h4" fw={600}>
                      敏感词过滤库
                    </Title>
                    <Text size="sm" c="gray.6" mt={4}>
                      管理文本和内容的违禁词、敏感词列表
                    </Text>
                  </div>
                  <Button
                    leftSection={<Plus size={16} />}
                    onClick={() => {
                      setEditingWord(null);
                      setWordForm({ word: "", category: "", severity: "medium" });
                      setIsWordDialogOpen(true);
                    }}
                  >
                    添加敏感词
                  </Button>
                </Group>

                <div style={{ overflowX: "auto" }}>
                  <Table striped highlightOnHover>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>敏感词</Table.Th>
                        <Table.Th>分类</Table.Th>
                        <Table.Th>严重程度</Table.Th>
                        <Table.Th>创建日期</Table.Th>
                        <Table.Th>操作</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {sensitiveWords.map(word => (
                        <Table.Tr key={word.id}>
                          <Table.Td>{word.word}</Table.Td>
                          <Table.Td>
                            <Badge variant="light">{word.category}</Badge>
                          </Table.Td>
                          <Table.Td>
                            <Badge color={getSeverityColor(word.severity)} variant="light">
                              {getSeverityLabel(word.severity)}
                            </Badge>
                          </Table.Td>
                          <Table.Td>{word.createdAt}</Table.Td>
                          <Table.Td>
                            <Group gap="xs">
                              <ActionIcon
                                variant="subtle"
                                color="blue"
                                onClick={() => openEditWordDialog(word)}
                              >
                                <Pencil size={16} />
                              </ActionIcon>
                              <ActionIcon
                                variant="subtle"
                                color="red"
                                onClick={() => handleDeleteWord(word.id)}
                              >
                                <Trash size={16} />
                              </ActionIcon>
                            </Group>
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </div>
              </Stack>
            </Paper>
          </Tabs.Panel>
        </Tabs>

        {/* 登录风控规则弹窗 */}
        <Modal
          opened={isLoginRuleDialogOpen}
          onClose={() => {
            setIsLoginRuleDialogOpen(false);
            setEditingLoginRule(null);
            setLoginRuleForm({ name: "", maxAttempts: 5, lockDuration: 30, checkRemoteLogin: true });
          }}
          title={editingLoginRule ? "编辑登录风控规则" : "添加登录风控规则"}
          size="lg"
        >
          <Stack gap="md">
            <Text size="sm" c="gray.6">
              配置登录安全参数
            </Text>

            <TextInput
              label="规则名称"
              placeholder="例如: 普通用户登录"
              value={loginRuleForm.name}
              onChange={(e) => setLoginRuleForm({ ...loginRuleForm, name: e.target.value })}
              required
            />

            <Group grow>
              <TextInput
                label="最大尝试次数"
                type="number"
                value={loginRuleForm.maxAttempts.toString()}
                onChange={(e) => setLoginRuleForm({ ...loginRuleForm, maxAttempts: Number(e.target.value) })}
                placeholder="5"
                required
              />
              <TextInput
                label="锁定时长 (分钟)"
                type="number"
                value={loginRuleForm.lockDuration.toString()}
                onChange={(e) => setLoginRuleForm({ ...loginRuleForm, lockDuration: Number(e.target.value) })}
                placeholder="30"
                required
              />
            </Group>

            <Switch
              label="启用异地登录检测"
              checked={loginRuleForm.checkRemoteLogin}
              onChange={(e) => setLoginRuleForm({ ...loginRuleForm, checkRemoteLogin: e.currentTarget.checked })}
            />

            <Alert
              icon={<Warning size={16} />}
              title="提示"
              color="blue"
              variant="light"
            >
              超过最大尝试次数后，账号将被锁定指定时长
            </Alert>

            <Group justify="flex-end" mt="md">
              <Button
                variant="default"
                onClick={() => {
                  setIsLoginRuleDialogOpen(false);
                  setEditingLoginRule(null);
                  setLoginRuleForm({ name: "", maxAttempts: 5, lockDuration: 30, checkRemoteLogin: true });
                }}
              >
                取消
              </Button>
              <Button onClick={editingLoginRule ? handleEditLoginRule : handleAddLoginRule}>
                {editingLoginRule ? "保存" : "添加"}
              </Button>
            </Group>
          </Stack>
        </Modal>

        {/* API限流规则弹窗 */}
        <Modal
          opened={isApiLimitDialogOpen}
          onClose={() => {
            setIsApiLimitDialogOpen(false);
            setEditingApiLimit(null);
            setApiLimitForm({ apiPath: "", maxRequests: 100, timeWindow: 60, maxConcurrent: 10 });
          }}
          title={editingApiLimit ? "编辑API限流规则" : "添加API限流规则"}
          size="lg"
        >
          <Stack gap="md">
            <Text size="sm" c="gray.6">
              配置API调用限制参数
            </Text>

            <TextInput
              label="API路径"
              placeholder="例如: /api/user/* 或 /api/upload"
              value={apiLimitForm.apiPath}
              onChange={(e) => setApiLimitForm({ ...apiLimitForm, apiPath: e.target.value })}
              required
            />

            <Group grow>
              <TextInput
                label="最大请求数"
                type="number"
                value={apiLimitForm.maxRequests.toString()}
                onChange={(e) => setApiLimitForm({ ...apiLimitForm, maxRequests: Number(e.target.value) })}
                placeholder="100"
                required
              />
              <TextInput
                label="时间窗口 (秒)"
                type="number"
                value={apiLimitForm.timeWindow.toString()}
                onChange={(e) => setApiLimitForm({ ...apiLimitForm, timeWindow: Number(e.target.value) })}
                placeholder="60"
              />
            </Group>

            <TextInput
              label="最大并发数"
              type="number"
              value={apiLimitForm.maxConcurrent.toString()}
              onChange={(e) => setApiLimitForm({ ...apiLimitForm, maxConcurrent: Number(e.target.value) })}
              placeholder="10"
            />

            <Alert
              icon={<Warning size={16} />}
              title="提示"
              color="blue"
              variant="light"
            >
              超过限制的请求将被拒绝并返回429状态码
            </Alert>

            <Group justify="flex-end" mt="md">
              <Button
                variant="default"
                onClick={() => {
                  setIsApiLimitDialogOpen(false);
                  setEditingApiLimit(null);
                  setApiLimitForm({ apiPath: "", maxRequests: 100, timeWindow: 60, maxConcurrent: 10 });
                }}
              >
                取消
              </Button>
              <Button onClick={editingApiLimit ? handleEditApiLimit : handleAddApiLimit}>
                {editingApiLimit ? "保存" : "添加"}
              </Button>
            </Group>
          </Stack>
        </Modal>

        {/* 敏感词弹窗 */}
        <Modal
          opened={isWordDialogOpen}
          onClose={() => {
            setIsWordDialogOpen(false);
            setEditingWord(null);
            setWordForm({ word: "", category: "", severity: "medium" });
          }}
          title={editingWord ? "编辑敏感词" : "添加敏感词"}
          size="lg"
        >
          <Stack gap="md">
            <Text size="sm" c="gray.6">
              添加需要过滤的敏感词汇
            </Text>

            <TextInput
              label="敏感词"
              placeholder="请输入敏感词"
              value={wordForm.word}
              onChange={(e) => setWordForm({ ...wordForm, word: e.target.value })}
              required
            />

            <TextInput
              label="分类"
              placeholder="例如: 违法、政治、广告"
              value={wordForm.category}
              onChange={(e) => setWordForm({ ...wordForm, category: e.target.value })}
              required
            />

            <div>
              <Text size="sm" fw={500} mb="xs">
                严重程度
              </Text>
              <Radio.Group
                value={wordForm.severity}
                onChange={(value) => setWordForm({ ...wordForm, severity: value as "high" | "medium" | "low" })}
              >
                <Group mt="xs">
                  <Radio value="high" label="高" />
                  <Radio value="medium" label="中" />
                  <Radio value="low" label="低" />
                </Group>
              </Radio.Group>
            </div>

            <Group justify="flex-end" mt="md">
              <Button
                variant="default"
                onClick={() => {
                  setIsWordDialogOpen(false);
                  setEditingWord(null);
                  setWordForm({ word: "", category: "", severity: "medium" });
                }}
              >
                取消
              </Button>
              <Button onClick={editingWord ? handleEditWord : handleAddWord}>
                {editingWord ? "保存" : "添加"}
              </Button>
            </Group>
          </Stack>
        </Modal>
      </Stack>
    </Container>
  );
}
