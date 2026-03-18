import { useState } from "react";
import {
  Container,
  Paper,
  TextInput,
  Select,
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
} from "@mantine/core";
import {
  Plus,
  Trash,
  MagnifyingGlass,
  Warning,
} from "@phosphor-icons/react";
import { notifications } from "@mantine/notifications";

interface OperationLog {
  id: string;
  user: string;
  action: string;
  module: string;
  details: string;
  ip: string;
  timestamp: string;
  status: "success" | "failed";
}

interface WhitelistItem {
  id: string;
  type: "ip" | "account";
  value: string;
  description: string;
  createdAt: string;
}

export function SecurityAndAccessControl() {
  const [logs] = useState<OperationLog[]>([
    { id: "1", user: "张三", action: "登录系统", module: "认证", details: "登录成功", ip: "192.168.1.100", timestamp: "2024-12-23 10:30:00", status: "success" },
    { id: "2", user: "李四", action: "修改配置", module: "系统配置", details: "更新站点名称", ip: "192.168.1.101", timestamp: "2024-12-23 11:15:00", status: "success" },
    { id: "3", user: "王五", action: "删除用户", module: "用户管理", details: "删除用户ID: 123", ip: "192.168.1.102", timestamp: "2024-12-23 12:00:00", status: "success" },
    { id: "4", user: "未知", action: "登录尝试", module: "认证", details: "密码错误", ip: "203.0.113.5", timestamp: "2024-12-23 13:45:00", status: "failed" },
  ]);

  const [whitelist, setWhitelist] = useState<WhitelistItem[]>([
    { id: "1", type: "ip", value: "192.168.1.0/24", description: "公司内网", createdAt: "2024-01-01" },
    { id: "2", type: "ip", value: "203.0.113.10", description: "管理员家庭网络", createdAt: "2024-01-15" },
    { id: "3", type: "account", value: "admin@example.com", description: "超级管理员", createdAt: "2024-01-01" },
  ]);

  const [logSearchTerm, setLogSearchTerm] = useState("");
  const [logFilterModule, setLogFilterModule] = useState<string | null>("all");
  const [logFilterStatus, setLogFilterStatus] = useState<string | null>("all");
  const [isWhitelistModalOpen, setIsWhitelistModalOpen] = useState(false);
  const [whitelistForm, setWhitelistForm] = useState<{ type: "ip" | "account"; value: string; description: string }>({ type: "ip", value: "", description: "" });

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.user.toLowerCase().includes(logSearchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(logSearchTerm.toLowerCase()) ||
      log.ip.includes(logSearchTerm);
    const matchesModule = logFilterModule === "all" || log.module === logFilterModule;
    const matchesStatus = logFilterStatus === "all" || log.status === logFilterStatus;
    return matchesSearch && matchesModule && matchesStatus;
  });

  const modules = Array.from(new Set(logs.map(log => log.module)));

  const handleAddWhitelist = () => {
    if (!whitelistForm.value || !whitelistForm.description) {
      notifications.show({
        title: "错误",
        message: "请填写所有必填项",
        color: "red",
      });
      return;
    }

    const newItem: WhitelistItem = {
      id: Date.now().toString(),
      type: whitelistForm.type,
      value: whitelistForm.value,
      description: whitelistForm.description,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setWhitelist([...whitelist, newItem]);
    setWhitelistForm({ type: "ip", value: "", description: "" });
    setIsWhitelistModalOpen(false);
    notifications.show({
      title: "成功",
      message: "白名单添加成功",
      color: "green",
    });
  };

  const handleDeleteWhitelist = (id: string) => {
    setWhitelist(whitelist.filter(item => item.id !== id));
    notifications.show({
      title: "成功",
      message: "白名单删除成功",
      color: "green",
    });
  };

  const openWhitelistModal = () => {
    setWhitelistForm({ type: "ip", value: "", description: "" });
    setIsWhitelistModalOpen(true);
  };

  const closeWhitelistModal = () => {
    setIsWhitelistModalOpen(false);
    setWhitelistForm({ type: "ip", value: "", description: "" });
  };

  return (
    <Container size="xl" py="xl" style={{ height: '100%', overflowY: 'auto' }}>
      <Stack gap="lg">
        {/* 标题 */}
        <div>
          <Title order={1} size="h2" fw={600} c="gray.9">
            安全与访问控制
          </Title>
          <Text size="sm" c="gray.6" mt={4}>
            管理操作日志和访问白名单，严防未授权访问
          </Text>
        </div>

        <Tabs defaultValue="logs">
          <Tabs.List>
            <Tabs.Tab value="logs">操作日志</Tabs.Tab>
            <Tabs.Tab value="whitelist">访问白名单</Tabs.Tab>
          </Tabs.List>

          {/* 操作日志 */}
          <Tabs.Panel value="logs" pt="md">
            <Paper shadow="sm" radius="md" withBorder>
              <Stack gap="md" p="md">
                <div>
                  <Title order={3} size="h4" fw={600}>
                    操作日志
                  </Title>
                  <Text size="sm" c="gray.6" mt={4}>
                    记录所有关键操作，便于追溯和审计
                  </Text>
                </div>

                <Group gap="md" wrap="wrap">
                  <TextInput
                    placeholder="搜索用户、操作或IP..."
                    leftSection={<MagnifyingGlass size={16} />}
                    value={logSearchTerm}
                    onChange={(e) => setLogSearchTerm(e.target.value)}
                    style={{ flex: 1, minWidth: 200 }}
                  />
                  <Select
                    placeholder="选择模块"
                    value={logFilterModule}
                    onChange={setLogFilterModule}
                    data={[
                      { value: "all", label: "全部模块" },
                      ...modules.map(module => ({ value: module, label: module }))
                    ]}
                    style={{ width: 160 }}
                  />
                  <Select
                    placeholder="状态"
                    value={logFilterStatus}
                    onChange={setLogFilterStatus}
                    data={[
                      { value: "all", label: "全部" },
                      { value: "success", label: "成功" },
                      { value: "failed", label: "失败" },
                    ]}
                    style={{ width: 120 }}
                  />
                </Group>

                <div style={{ overflowX: "auto" }}>
                  <Table striped highlightOnHover>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>时间</Table.Th>
                        <Table.Th>用户</Table.Th>
                        <Table.Th>模块</Table.Th>
                        <Table.Th>操作</Table.Th>
                        <Table.Th>详情</Table.Th>
                        <Table.Th>IP地址</Table.Th>
                        <Table.Th>状态</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {filteredLogs.map(log => (
                        <Table.Tr key={log.id}>
                          <Table.Td>
                            <Text size="sm" c="gray.6">{log.timestamp}</Text>
                          </Table.Td>
                          <Table.Td>{log.user}</Table.Td>
                          <Table.Td>
                            <Badge variant="light">{log.module}</Badge>
                          </Table.Td>
                          <Table.Td>{log.action}</Table.Td>
                          <Table.Td>
                            <Text size="sm" c="gray.6">{log.details}</Text>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm" ff="monospace">{log.ip}</Text>
                          </Table.Td>
                          <Table.Td>
                            <Badge color={log.status === "success" ? "green" : "red"} variant="light">
                              {log.status === "success" ? "成功" : "失败"}
                            </Badge>
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </div>
              </Stack>
            </Paper>
          </Tabs.Panel>

          {/* 访问白名单 */}
          <Tabs.Panel value="whitelist" pt="md">
            <Paper shadow="sm" radius="md" withBorder>
              <Stack gap="md" p="md">
                <Group justify="space-between" wrap="wrap">
                  <div>
                    <Title order={3} size="h4" fw={600}>
                      IP/账号白名单
                    </Title>
                    <Text size="sm" c="gray.6" mt={4}>
                      限制后台、数据库等核心系统的访问来源
                    </Text>
                  </div>
                  <Button
                    leftSection={<Plus size={16} />}
                    onClick={openWhitelistModal}
                  >
                    添加白名单
                  </Button>
                </Group>

                <Stack gap="md">
                  {whitelist.map(item => (
                    <Paper
                      key={item.id}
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
                          <Group gap="xs">
                            <Badge color={item.type === "ip" ? "blue" : "gray"} variant="light">
                              {item.type === "ip" ? "IP地址" : "账号"}
                            </Badge>
                            <Text ff="monospace" fw={500}>{item.value}</Text>
                          </Group>
                          <Text size="sm" c="gray.6">{item.description}</Text>
                          <Text size="xs" c="gray.5">创建于: {item.createdAt}</Text>
                        </Stack>
                        <ActionIcon
                          variant="subtle"
                          color="red"
                          onClick={() => handleDeleteWhitelist(item.id)}
                        >
                          <Trash size={16} />
                        </ActionIcon>
                      </Group>
                    </Paper>
                  ))}
                </Stack>
              </Stack>
            </Paper>
          </Tabs.Panel>
        </Tabs>

        {/* 添加白名单弹窗 */}
        <Modal
          opened={isWhitelistModalOpen}
          onClose={closeWhitelistModal}
          title="添加白名单"
          size="lg"
        >
          <Stack gap="md">
            <Text size="sm" c="gray.6">
              添加IP地址或账号到访问白名单
            </Text>

            <Select
              label="类型"
              placeholder="选择类型"
              value={whitelistForm.type}
              onChange={(value) => {
                if (value === "ip" || value === "account") {
                  setWhitelistForm({ ...whitelistForm, type: value });
                }
              }}
              data={[
                { value: "ip", label: "IP地址" },
                { value: "account", label: "账号" },
              ]}
              required
            />

            <TextInput
              label={whitelistForm.type === "ip" ? "IP地址" : "账号"}
              placeholder={whitelistForm.type === "ip" ? "例如: 192.168.1.100 或 192.168.1.0/24" : "例如: admin@example.com"}
              value={whitelistForm.value}
              onChange={(e) => setWhitelistForm({ ...whitelistForm, value: e.target.value })}
              required
            />

            <TextInput
              label="描述"
              placeholder="请输入描述信息"
              value={whitelistForm.description}
              onChange={(e) => setWhitelistForm({ ...whitelistForm, description: e.target.value })}
              required
            />

            <Alert
              icon={<Warning size={16} />}
              title="安全提示"
              color="yellow"
              variant="light"
            >
              添加到白名单后，只有白名单内的IP或账号可以访问受保护的资源。请谨慎操作。
            </Alert>

            <Group justify="flex-end" mt="md">
              <Button variant="default" onClick={closeWhitelistModal}>
                取消
              </Button>
              <Button onClick={handleAddWhitelist}>
                添加
              </Button>
            </Group>
          </Stack>
        </Modal>
      </Stack>
    </Container>
  );
}
