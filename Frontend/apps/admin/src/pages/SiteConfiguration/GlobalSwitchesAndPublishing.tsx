import { useState } from "react";
import {
  Container,
  Paper,
  TextInput,
  Textarea,
  Button,
  Badge,
  Group,
  Text,
  Stack,
  Modal,
  ActionIcon,
  Title,
  Tabs,
  Switch,
  Select,
  Alert,
} from "@mantine/core";
import {
  Plus,
  Pencil,
  Trash,
  Power,
  Warning,
} from "@phosphor-icons/react";
import { notifications } from "@mantine/notifications";

interface FeatureSwitch {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  type: "feature" | "ab_test" | "gray_release";
  targetUsers?: string;
  percentage?: number;
}

interface MaintenanceConfig {
  enabled: boolean;
  title: string;
  message: string;
  estimatedTime: string;
  allowedIPs: string[];
}

export function GlobalSwitchesAndPublishing() {
  const [featureSwitches, setFeatureSwitches] = useState<FeatureSwitch[]>([
    { id: "1", name: "在线支付", description: "允许用户使用在线支付功能", enabled: true, type: "feature" },
    { id: "2", name: "评论系统", description: "允许用户发表评论", enabled: true, type: "feature" },
    { id: "3", name: "新版UI", description: "启用新版用户界面", enabled: false, type: "ab_test", percentage: 30 },
    { id: "4", name: "推荐算法V2", description: "启用新版推荐算法", enabled: true, type: "gray_release", targetUsers: "VIP用户" },
  ]);

  const [maintenance, setMaintenance] = useState<MaintenanceConfig>({
    enabled: false,
    title: "系统维护中",
    message: "我们正在进行系统升级，预计将在指定时间恢复服务。给您带来的不便，敬请谅解。",
    estimatedTime: "",
    allowedIPs: ["127.0.0.1"],
  });

  const [isSwitchDialogOpen, setIsSwitchDialogOpen] = useState(false);
  const [isMaintenanceDialogOpen, setIsMaintenanceDialogOpen] = useState(false);
  const [editingSwitch, setEditingSwitch] = useState<FeatureSwitch | null>(null);

  const [switchForm, setSwitchForm] = useState<{
    name: string;
    description: string;
    type: "feature" | "ab_test" | "gray_release";
    targetUsers: string;
    percentage: number;
  }>({
    name: "",
    description: "",
    type: "feature",
    targetUsers: "",
    percentage: 0,
  });

  const [maintenanceForm, setMaintenanceForm] = useState({ ...maintenance });
  const [newIP, setNewIP] = useState("");

  const handleToggleSwitch = (id: string) => {
    setFeatureSwitches(featureSwitches.map(s =>
      s.id === id ? { ...s, enabled: !s.enabled } : s
    ));
    const switchItem = featureSwitches.find(s => s.id === id);
    notifications.show({
      title: "成功",
      message: `${switchItem?.name} 已${switchItem?.enabled ? "关闭" : "开启"}`,
      color: "green",
    });
  };

  const handleAddSwitch = () => {
    if (!switchForm.name || !switchForm.description) {
      notifications.show({
        title: "错误",
        message: "请填写所有必填项",
        color: "red",
      });
      return;
    }

    const newSwitch: FeatureSwitch = {
      id: Date.now().toString(),
      name: switchForm.name,
      description: switchForm.description,
      enabled: false,
      type: switchForm.type,
      targetUsers: switchForm.targetUsers || undefined,
      percentage: switchForm.percentage || undefined,
    };

    setFeatureSwitches([...featureSwitches, newSwitch]);
    setSwitchForm({ name: "", description: "", type: "feature" as const, targetUsers: "", percentage: 0 });
    setIsSwitchDialogOpen(false);
    notifications.show({
      title: "成功",
      message: "功能开关添加成功",
      color: "green",
    });
  };

  const handleEditSwitch = () => {
    if (!editingSwitch) return;

    setFeatureSwitches(featureSwitches.map(s =>
      s.id === editingSwitch.id ? {
        ...s,
        name: switchForm.name,
        description: switchForm.description,
        type: switchForm.type,
        targetUsers: switchForm.targetUsers || undefined,
        percentage: switchForm.percentage || undefined,
      } : s
    ));
    setEditingSwitch(null);
    setSwitchForm({ name: "", description: "", type: "feature" as const, targetUsers: "", percentage: 0 });
    setIsSwitchDialogOpen(false);
    notifications.show({
      title: "成功",
      message: "功能开关更新成功",
      color: "green",
    });
  };

  const handleDeleteSwitch = (id: string) => {
    setFeatureSwitches(featureSwitches.filter(s => s.id !== id));
    notifications.show({
      title: "成功",
      message: "功能开关删除成功",
      color: "green",
    });
  };

  const openEditSwitchDialog = (switchItem: FeatureSwitch) => {
    setEditingSwitch(switchItem);
    setSwitchForm({
      name: switchItem.name,
      description: switchItem.description,
      type: switchItem.type,
      targetUsers: switchItem.targetUsers || "",
      percentage: switchItem.percentage || 0,
    });
    setIsSwitchDialogOpen(true);
  };

  const handleToggleMaintenance = () => {
    setMaintenance({ ...maintenance, enabled: !maintenance.enabled });
    notifications.show({
      title: "成功",
      message: maintenance.enabled ? "维护模式已关闭" : "维护模式已开启",
      color: "green",
    });
  };

  const handleSaveMaintenance = () => {
    setMaintenance(maintenanceForm);
    setIsMaintenanceDialogOpen(false);
    notifications.show({
      title: "成功",
      message: "维护配置保存成功",
      color: "green",
    });
  };

  const handleAddIP = () => {
    if (!newIP) return;
    setMaintenanceForm({
      ...maintenanceForm,
      allowedIPs: [...maintenanceForm.allowedIPs, newIP],
    });
    setNewIP("");
  };

  const handleRemoveIP = (ip: string) => {
    setMaintenanceForm({
      ...maintenanceForm,
      allowedIPs: maintenanceForm.allowedIPs.filter(i => i !== ip),
    });
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "feature": return "功能开关";
      case "ab_test": return "A/B测试";
      case "gray_release": return "灰度发布";
      default: return type;
    }
  };

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case "feature": return "blue";
      case "ab_test": return "violet";
      case "gray_release": return "orange";
      default: return "gray";
    }
  };

  const closeSwitchDialog = () => {
    setIsSwitchDialogOpen(false);
    setEditingSwitch(null);
    setSwitchForm({ name: "", description: "", type: "feature" as const, targetUsers: "", percentage: 0 });
  };

  const openAddSwitchDialog = () => {
    setEditingSwitch(null);
    setSwitchForm({ name: "", description: "", type: "feature" as const, targetUsers: "", percentage: 0 });
    setIsSwitchDialogOpen(true);
  };

  return (
    <Container size="xl" py="xl" style={{ height: '100%', overflowY: 'auto' }}>
      <Stack gap="lg">
        {/* 标题 */}
        <div>
          <Title order={1} size="h2" fw={600} c="gray.9">
            全局开关与发布
          </Title>
          <Text size="sm" c="gray.6" mt={4}>
            管理功能开关、A/B测试、灰度发布和系统维护模式
          </Text>
        </div>

        <Tabs defaultValue="switches">
          <Tabs.List>
            <Tabs.Tab value="switches">功能开关</Tabs.Tab>
            <Tabs.Tab value="maintenance">维护模式</Tabs.Tab>
          </Tabs.List>

          {/* 功能开关 */}
          <Tabs.Panel value="switches" pt="md">
            <Paper shadow="sm" radius="md" withBorder>
              <Stack gap="md" p="md">
                <Group justify="space-between" wrap="wrap">
                  <div>
                    <Title order={3} size="h4" fw={600}>
                      功能开关管理
                    </Title>
                    <Text size="sm" c="gray.6" mt={4}>
                      用于紧急下线功能、灰度发布或A/B测试
                    </Text>
                  </div>
                  <Button
                    leftSection={<Plus size={16} />}
                    onClick={openAddSwitchDialog}
                  >
                    添加开关
                  </Button>
                </Group>

                <Stack gap="md">
                  {featureSwitches.map(switchItem => (
                    <Paper
                      key={switchItem.id}
                      p="md"
                      withBorder
                      style={{ cursor: "pointer" }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "var(--mantine-color-gray-0)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                    >
                      <Group justify="space-between" wrap="nowrap">
                        <Stack gap="xs" style={{ flex: 1 }}>
                          <Group gap="xs" wrap="wrap">
                            <Text fw={500}>{switchItem.name}</Text>
                            <Badge color={getTypeBadgeColor(switchItem.type)} variant="light">
                              {getTypeLabel(switchItem.type)}
                            </Badge>
                            {switchItem.type === "ab_test" && switchItem.percentage && (
                              <Badge variant="outline">{switchItem.percentage}% 流量</Badge>
                            )}
                            {switchItem.type === "gray_release" && switchItem.targetUsers && (
                              <Badge variant="outline">{switchItem.targetUsers}</Badge>
                            )}
                          </Group>
                          <Text size="sm" c="gray.6">{switchItem.description}</Text>
                        </Stack>
                        <Group gap="xs">
                          <Switch
                            checked={switchItem.enabled}
                            onChange={() => handleToggleSwitch(switchItem.id)}
                          />
                          <ActionIcon
                            variant="subtle"
                            color="blue"
                            onClick={() => openEditSwitchDialog(switchItem)}
                          >
                            <Pencil size={16} />
                          </ActionIcon>
                          <ActionIcon
                            variant="subtle"
                            color="red"
                            onClick={() => handleDeleteSwitch(switchItem.id)}
                          >
                            <Trash size={16} />
                          </ActionIcon>
                        </Group>
                      </Group>
                    </Paper>
                  ))}
                </Stack>
              </Stack>
            </Paper>
          </Tabs.Panel>

          {/* 维护模式 */}
          <Tabs.Panel value="maintenance" pt="md">
            <Paper shadow="sm" radius="md" withBorder>
              <Stack gap="md" p="md">
                <Group justify="space-between" wrap="wrap">
                  <div>
                    <Title order={3} size="h4" fw={600}>
                      维护模式
                    </Title>
                    <Text size="sm" c="gray.6" mt={4}>
                      在系统升级时，让站点进入维护状态
                    </Text>
                  </div>
                  <Group gap="md">
                    <Group gap="xs">
                      <Power size={20} color={maintenance.enabled ? "var(--mantine-color-orange-6)" : "var(--mantine-color-gray-5)"} />
                      <Text size="sm">
                        {maintenance.enabled ? "维护中" : "正常运行"}
                      </Text>
                    </Group>
                    <Switch
                      checked={maintenance.enabled}
                      onChange={handleToggleMaintenance}
                    />
                  </Group>
                </Group>

                {maintenance.enabled && (
                  <Alert
                    icon={<Warning size={16} />}
                    title="维护模式已启用"
                    color="orange"
                    variant="light"
                  >
                    用户将看到维护页面，只有白名单内的IP地址可以正常访问
                  </Alert>
                )}

                <div>
                  <Group justify="space-between" mb="md">
                    <Title order={4} size="h5" fw={500}>
                      维护配置
                    </Title>
                    <Button
                      variant="light"
                      size="sm"
                      leftSection={<Pencil size={16} />}
                      onClick={() => {
                        setMaintenanceForm({ ...maintenance });
                        setIsMaintenanceDialogOpen(true);
                      }}
                    >
                      编辑配置
                    </Button>
                  </Group>

                  <Paper p="md" withBorder>
                    <Stack gap="md">
                      <div>
                        <Text size="sm" c="gray.6" mb={4}>标题</Text>
                        <Text>{maintenance.title}</Text>
                      </div>
                      <div>
                        <Text size="sm" c="gray.6" mb={4}>说明</Text>
                        <Text>{maintenance.message}</Text>
                      </div>
                      <div>
                        <Text size="sm" c="gray.6" mb={4}>预计恢复时间</Text>
                        <Text>{maintenance.estimatedTime || "未设置"}</Text>
                      </div>
                      <div>
                        <Text size="sm" c="gray.6" mb={4}>
                          白名单IP ({maintenance.allowedIPs.length}个)
                        </Text>
                        <Group gap="xs">
                          {maintenance.allowedIPs.map((ip, index) => (
                            <Badge key={index} variant="outline">{ip}</Badge>
                          ))}
                        </Group>
                      </div>
                    </Stack>
                  </Paper>
                </div>
              </Stack>
            </Paper>
          </Tabs.Panel>
        </Tabs>

        {/* 功能开关弹窗 */}
        <Modal
          opened={isSwitchDialogOpen}
          onClose={closeSwitchDialog}
          title={editingSwitch ? "编辑功能开关" : "添加功能开关"}
          size="lg"
        >
          <Stack gap="md">
            <Text size="sm" c="gray.6">
              配置功能开关参数
            </Text>

            <TextInput
              label="功能名称"
              placeholder="请输入功能名称"
              value={switchForm.name}
              onChange={(e) => setSwitchForm({ ...switchForm, name: e.target.value })}
              required
            />

            <Textarea
              label="功能描述"
              placeholder="请输入功能描述"
              value={switchForm.description}
              onChange={(e) => setSwitchForm({ ...switchForm, description: e.target.value })}
              required
              rows={3}
            />

            <Select
              label="类型"
              value={switchForm.type}
              onChange={(value) => {
                if (value === "feature" || value === "ab_test" || value === "gray_release") {
                  setSwitchForm({ ...switchForm, type: value as "feature" | "ab_test" | "gray_release" });
                }
              }}
              data={[
                { value: "feature", label: "功能开关" },
                { value: "ab_test", label: "A/B测试" },
                { value: "gray_release", label: "灰度发布" },
              ]}
            />

            {switchForm.type === "ab_test" && (
              <TextInput
                label="流量百分比 (%)"
                type="number"
                min={0}
                max={100}
                value={switchForm.percentage.toString()}
                onChange={(e) => setSwitchForm({ ...switchForm, percentage: Number(e.target.value) })}
                placeholder="0-100"
              />
            )}

            {switchForm.type === "gray_release" && (
              <TextInput
                label="目标用户"
                value={switchForm.targetUsers}
                onChange={(e) => setSwitchForm({ ...switchForm, targetUsers: e.target.value })}
                placeholder="例如: VIP用户、测试用户"
              />
            )}

            <Group justify="flex-end" mt="md">
              <Button variant="default" onClick={closeSwitchDialog}>
                取消
              </Button>
              <Button onClick={editingSwitch ? handleEditSwitch : handleAddSwitch}>
                {editingSwitch ? "保存" : "添加"}
              </Button>
            </Group>
          </Stack>
        </Modal>

        {/* 维护配置弹窗 */}
        <Modal
          opened={isMaintenanceDialogOpen}
          onClose={() => setIsMaintenanceDialogOpen(false)}
          title="编辑维护配置"
          size="lg"
        >
          <Stack gap="md">
            <Text size="sm" c="gray.6">
              设置维护页面的显示内容
            </Text>

            <TextInput
              label="维护标题"
              value={maintenanceForm.title}
              onChange={(e) => setMaintenanceForm({ ...maintenanceForm, title: e.target.value })}
            />

            <Textarea
              label="维护说明"
              value={maintenanceForm.message}
              onChange={(e) => setMaintenanceForm({ ...maintenanceForm, message: e.target.value })}
              rows={4}
            />

            <TextInput
              label="预计恢复时间"
              type="datetime-local"
              value={maintenanceForm.estimatedTime}
              onChange={(e) => setMaintenanceForm({ ...maintenanceForm, estimatedTime: e.target.value })}
            />

            <div>
              <Text size="sm" fw={500} mb="xs">
                白名单IP地址
              </Text>
              <Stack gap="xs">
                {maintenanceForm.allowedIPs.map((ip, index) => (
                  <Group key={index} gap="xs">
                    <TextInput value={ip} readOnly style={{ flex: 1 }} />
                    <ActionIcon
                      variant="subtle"
                      color="red"
                      onClick={() => handleRemoveIP(ip)}
                    >
                      <Trash size={16} />
                    </ActionIcon>
                  </Group>
                ))}
                <Group gap="xs">
                  <TextInput
                    placeholder="输入IP地址"
                    value={newIP}
                    onChange={(e) => setNewIP(e.target.value)}
                    style={{ flex: 1 }}
                  />
                  <Button onClick={handleAddIP}>
                    <Plus size={16} />
                  </Button>
                </Group>
              </Stack>
            </div>

            <Group justify="flex-end" mt="md">
              <Button variant="default" onClick={() => setIsMaintenanceDialogOpen(false)}>
                取消
              </Button>
              <Button onClick={handleSaveMaintenance}>
                保存
              </Button>
            </Group>
          </Stack>
        </Modal>
      </Stack>
    </Container>
  );
}
