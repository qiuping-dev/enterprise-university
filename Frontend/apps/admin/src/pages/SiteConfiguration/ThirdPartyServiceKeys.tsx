import { useState } from "react";
import {
  Container,
  Paper,
  TextInput,
  Button,
  Badge,
  Group,
  Text,
  Stack,
  Modal,
  ActionIcon,
  Title,
  Select,
  Switch,
  Alert,
  Code,
  Box,
} from "@mantine/core";
import {
  Plus,
  Pencil,
  Trash,
  Eye,
  EyeSlash,
  Warning,
  CreditCard,
  ChatCircle,
  Envelope,
  Cloud,
  MapPin,
  Wrench,
} from "@phosphor-icons/react";
import { notifications } from "@mantine/notifications";

interface ServiceKey {
  id: string;
  serviceName: string;
  serviceType: string;
  apiKey: string;
  apiSecret?: string;
  enabled: boolean;
  environment: "production" | "test";
  createdAt: string;
}

const SERVICE_TYPES = [
  { value: "payment", label: "支付服务", icon: CreditCard },
  { value: "sms", label: "短信服务", icon: ChatCircle },
  { value: "email", label: "邮件服务", icon: Envelope },
  { value: "storage", label: "存储服务(OSS)", icon: Cloud },
  { value: "map", label: "地图服务", icon: MapPin },
  { value: "other", label: "其他服务", icon: Wrench },
];

export function ThirdPartyServiceKeys() {
  const [serviceKeys, setServiceKeys] = useState<ServiceKey[]>([
    {
      id: "1",
      serviceName: "支付宝支付",
      serviceType: "payment",
      apiKey: "2088************1234",
      apiSecret: "MIIEvQIB************",
      enabled: true,
      environment: "production",
      createdAt: "2024-01-01",
    },
    {
      id: "2",
      serviceName: "阿里云短信",
      serviceType: "sms",
      apiKey: "LTAI5t************",
      apiSecret: "u4gF************",
      enabled: true,
      environment: "production",
      createdAt: "2024-01-15",
    },
    {
      id: "3",
      serviceName: "腾讯云OSS",
      serviceType: "storage",
      apiKey: "AKIDz8************",
      apiSecret: "pxPgR************",
      enabled: true,
      environment: "production",
      createdAt: "2024-02-01",
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingKey, setEditingKey] = useState<ServiceKey | null>(null);
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());

  const [keyForm, setKeyForm] = useState<{
    serviceName: string;
    serviceType: string;
    apiKey: string;
    apiSecret: string;
    environment: "production" | "test";
  }>({
    serviceName: "",
    serviceType: "",
    apiKey: "",
    apiSecret: "",
    environment: "production",
  });

  const toggleKeyVisibility = (id: string) => {
    const newVisible = new Set(visibleKeys);
    if (newVisible.has(id)) {
      newVisible.delete(id);
    } else {
      newVisible.add(id);
    }
    setVisibleKeys(newVisible);
  };

  const maskKey = (key: string) => {
    if (key.length <= 8) return "***";
    return key.substring(0, 4) + "************" + key.substring(key.length - 4);
  };

  const handleAddKey = () => {
    if (!keyForm.serviceName || !keyForm.serviceType || !keyForm.apiKey) {
      notifications.show({
        title: "错误",
        message: "请填写所有必填项",
        color: "red",
      });
      return;
    }

    const newKey: ServiceKey = {
      id: Date.now().toString(),
      serviceName: keyForm.serviceName,
      serviceType: keyForm.serviceType,
      apiKey: keyForm.apiKey,
      apiSecret: keyForm.apiSecret || undefined,
      enabled: true,
      environment: keyForm.environment,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setServiceKeys([...serviceKeys, newKey]);
    setKeyForm({ serviceName: "", serviceType: "", apiKey: "", apiSecret: "", environment: "production" });
    setIsModalOpen(false);
    notifications.show({
      title: "成功",
      message: "服务密钥添加成功",
      color: "green",
    });
  };

  const handleEditKey = () => {
    if (!editingKey) return;

    setServiceKeys(serviceKeys.map(k =>
      k.id === editingKey.id ? {
        ...k,
        serviceName: keyForm.serviceName,
        serviceType: keyForm.serviceType,
        apiKey: keyForm.apiKey,
        apiSecret: keyForm.apiSecret || undefined,
        environment: keyForm.environment,
      } : k
    ));
    setEditingKey(null);
    setKeyForm({ serviceName: "", serviceType: "", apiKey: "", apiSecret: "", environment: "production" });
    setIsModalOpen(false);
    notifications.show({
      title: "成功",
      message: "服务密钥更新成功",
      color: "green",
    });
  };

  const handleDeleteKey = (id: string) => {
    setServiceKeys(serviceKeys.filter(k => k.id !== id));
    notifications.show({
      title: "成功",
      message: "服务密钥删除成功",
      color: "green",
    });
  };

  const handleToggleKey = (id: string) => {
    setServiceKeys(serviceKeys.map(k =>
      k.id === id ? { ...k, enabled: !k.enabled } : k
    ));
    notifications.show({
      title: "成功",
      message: "密钥状态已更新",
      color: "green",
    });
  };

  const openEditDialog = (key: ServiceKey) => {
    setEditingKey(key);
    setKeyForm({
      serviceName: key.serviceName,
      serviceType: key.serviceType,
      apiKey: key.apiKey,
      apiSecret: key.apiSecret || "",
      environment: key.environment,
    });
    setIsModalOpen(true);
  };

  const getServiceTypeLabel = (type: string) => {
    const service = SERVICE_TYPES.find(s => s.value === type);
    if (service) {
      const Icon = service.icon;
      return (
        <Group gap={8}>
          <Icon size={18} />
          <Text>{service.label}</Text>
        </Group>
      );
    }
    return type;
  };

  const groupedKeys = serviceKeys.reduce((acc, key) => {
    if (!acc[key.serviceType]) {
      acc[key.serviceType] = [];
    }
    acc[key.serviceType].push(key);
    return acc;
  }, {} as Record<string, ServiceKey[]>);

  return (
    <Container size="xl" py="md" style={{ height: '100%', overflowY: 'auto' }}>
      <Stack gap="lg">
        <div>
          <Title order={2} mb="xs">第三方服务密钥</Title>
          <Text c="dimmed" size="sm">
            集中管理支付、短信、邮件、存储等第三方服务的密钥和账户信息
          </Text>
        </div>

        <Alert
          icon={<Warning size={20} />}
          title="安全提示"
          color="yellow"
          variant="light"
        >
          <Text size="sm">
            密钥信息高度敏感，请妥善保管。建议定期更换密钥，并启用双因素认证。生产环境和测试环境使用不同的密钥。
          </Text>
        </Alert>

        <Paper shadow="sm" p="md" withBorder>
          <Group justify="space-between" mb="md">
            <div>
              <Title order={4} mb={4}>服务密钥管理</Title>
              <Text c="dimmed" size="sm">配置和管理第三方服务的API密钥</Text>
            </div>
            <Button
              leftSection={<Plus size={18} />}
              onClick={() => {
                setEditingKey(null);
                setKeyForm({ serviceName: "", serviceType: "", apiKey: "", apiSecret: "", environment: "production" });
                setIsModalOpen(true);
              }}
            >
              添加密钥
            </Button>
          </Group>

          <Stack gap="lg">
            {Object.entries(groupedKeys).map(([type, keys]) => (
              <Box key={type}>
                <Group mb="md">
                  {getServiceTypeLabel(type)}
                </Group>
                <Stack gap="md">
                  {keys.map(key => (
                    <Paper
                      key={key.id}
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
                      <Group justify="space-between" align="flex-start">
                        <Stack gap="sm" style={{ flex: 1 }}>
                          <Group gap="xs">
                            <Text fw={500}>{key.serviceName}</Text>
                            <Badge color={key.environment === "production" ? "blue" : "gray"}>
                              {key.environment === "production" ? "生产" : "测试"}
                            </Badge>
                            <Badge color={key.enabled ? "green" : "gray"} variant="light">
                              {key.enabled ? "启用" : "禁用"}
                            </Badge>
                          </Group>
                          <Stack gap="xs">
                            <Group gap="xs" align="center">
                              <Text size="sm" c="dimmed" style={{ width: 100 }}>API Key:</Text>
                              <Code style={{ flex: 1 }}>{visibleKeys.has(key.id) ? key.apiKey : maskKey(key.apiKey)}</Code>
                              <ActionIcon
                                variant="subtle"
                                onClick={() => toggleKeyVisibility(key.id)}
                              >
                                {visibleKeys.has(key.id) ? (
                                  <EyeSlash size={18} />
                                ) : (
                                  <Eye size={18} />
                                )}
                              </ActionIcon>
                            </Group>
                            {key.apiSecret && (
                              <Group gap="xs" align="center">
                                <Text size="sm" c="dimmed" style={{ width: 100 }}>API Secret:</Text>
                                <Code style={{ flex: 1 }}>{visibleKeys.has(key.id) ? key.apiSecret : maskKey(key.apiSecret)}</Code>
                              </Group>
                            )}
                            <Text size="xs" c="dimmed">
                              创建于: {key.createdAt}
                            </Text>
                          </Stack>
                        </Stack>
                        <Group gap="xs">
                          <Switch
                            checked={key.enabled}
                            onChange={() => handleToggleKey(key.id)}
                          />
                          <ActionIcon
                            variant="subtle"
                            color="blue"
                            onClick={() => openEditDialog(key)}
                          >
                            <Pencil size={18} />
                          </ActionIcon>
                          <ActionIcon
                            variant="subtle"
                            color="red"
                            onClick={() => handleDeleteKey(key.id)}
                          >
                            <Trash size={18} />
                          </ActionIcon>
                        </Group>
                      </Group>
                    </Paper>
                  ))}
                </Stack>
              </Box>
            ))}

            {serviceKeys.length === 0 && (
              <Box ta="center" py="xl">
                <Text c="dimmed">暂无服务密钥配置</Text>
                <Text c="dimmed" size="sm" mt="xs">
                  点击上方"添加密钥"按钮开始配置
                </Text>
              </Box>
            )}
          </Stack>
        </Paper>
      </Stack>

      <Modal
        opened={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingKey(null);
          setKeyForm({ serviceName: "", serviceType: "", apiKey: "", apiSecret: "", environment: "production" });
        }}
        title={editingKey ? "编辑服务密钥" : "添加服务密钥"}
        size="md"
      >
        <Stack gap="md">
          <TextInput
            label="服务名称"
            placeholder="例如: 支付宝支付、阿里云短信"
            required
            value={keyForm.serviceName}
            onChange={(e) => setKeyForm({ ...keyForm, serviceName: e.target.value })}
          />
          <Select
            label="服务类型"
            placeholder="选择服务类型"
            required
            value={keyForm.serviceType}
            onChange={(value) => setKeyForm({ ...keyForm, serviceType: value || "" })}
            data={SERVICE_TYPES.map(type => ({
              value: type.value,
              label: type.label,
            }))}
          />
          <TextInput
            label="API Key"
            placeholder="请输入API Key"
            required
            type="password"
            value={keyForm.apiKey}
            onChange={(e) => setKeyForm({ ...keyForm, apiKey: e.target.value })}
          />
          <TextInput
            label="API Secret"
            placeholder="请输入API Secret (可选)"
            type="password"
            value={keyForm.apiSecret}
            onChange={(e) => setKeyForm({ ...keyForm, apiSecret: e.target.value })}
          />
          <Select
            label="环境"
            value={keyForm.environment}
            onChange={(value) => {
              if (value === "production" || value === "test") {
                setKeyForm({ ...keyForm, environment: value });
              }
            }}
            data={[
              { value: "production", label: "生产环境" },
              { value: "test", label: "测试环境" },
            ]}
          />
        </Stack>

        <Group justify="flex-end" mt="xl">
          <Button
            variant="subtle"
            onClick={() => {
              setIsModalOpen(false);
              setEditingKey(null);
              setKeyForm({ serviceName: "", serviceType: "", apiKey: "", apiSecret: "", environment: "production" });
            }}
          >
            取消
          </Button>
          <Button onClick={editingKey ? handleEditKey : handleAddKey}>
            {editingKey ? "保存" : "添加"}
          </Button>
        </Group>
      </Modal>
    </Container>
  );
}
