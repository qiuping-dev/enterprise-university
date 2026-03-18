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
  Table,
} from "@mantine/core";
import {
  Plus,
  Pencil,
  Trash,
  Bell,
} from "@phosphor-icons/react";
import { notifications } from "@mantine/notifications";

interface Announcement {
  id: string;
  title: string;
  content: string;
  type: "info" | "warning" | "success" | "error";
  enabled: boolean;
  startDate?: string;
  endDate?: string;
  createdAt: string;
}

interface MenuItem {
  id: string;
  name: string;
  url: string;
  order: number;
  target: "_self" | "_blank";
  enabled: boolean;
  parentId?: string;
}

interface SeoConfig {
  page: string;
  title: string;
  keywords: string;
  description: string;
}

export function ContentAndDisplayManagement() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([
    {
      id: "1",
      title: "系统维护通知",
      content: "系统将于今晚22:00-23:00进行维护升级，期间暂停服务。",
      type: "warning",
      enabled: true,
      startDate: "2024-12-23",
      endDate: "2024-12-24",
      createdAt: "2024-12-20",
    },
    {
      id: "2",
      title: "新功能上线",
      content: "我们新增了数据导出功能，欢迎体验！",
      type: "success",
      enabled: true,
      createdAt: "2024-12-15",
    },
  ]);

  const [menuItems, setMenuItems] = useState<MenuItem[]>([
    { id: "1", name: "首页", url: "/", order: 1, target: "_self", enabled: true },
    { id: "2", name: "产品", url: "/products", order: 2, target: "_self", enabled: true },
    { id: "3", name: "关于我们", url: "/about", order: 3, target: "_self", enabled: true },
    { id: "4", name: "联系我们", url: "/contact", order: 4, target: "_self", enabled: true },
    { id: "5", name: "帮助中心", url: "https://help.example.com", order: 5, target: "_blank", enabled: true },
  ]);

  const [seoConfigs, setSeoConfigs] = useState<SeoConfig[]>([
    {
      page: "首页",
      title: "我的网站 - 专业的在线服务平台",
      keywords: "在线服务,平台,网站",
      description: "提供专业的在线服务，为用户创造价值",
    },
    {
      page: "产品页",
      title: "产品列表 - 我的网站",
      keywords: "产品,服务,解决方案",
      description: "浏览我们的产品和服务",
    },
  ]);

  const [isAnnouncementDialogOpen, setIsAnnouncementDialogOpen] = useState(false);
  const [isMenuDialogOpen, setIsMenuDialogOpen] = useState(false);
  const [isSeoDialogOpen, setIsSeoDialogOpen] = useState(false);

  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [editingMenu, setEditingMenu] = useState<MenuItem | null>(null);
  const [editingSeo, setEditingSeo] = useState<SeoConfig | null>(null);

  const [announcementForm, setAnnouncementForm] = useState<{
    title: string;
    content: string;
    type: "info" | "warning" | "success" | "error";
    startDate: string;
    endDate: string;
  }>({
    title: "",
    content: "",
    type: "info",
    startDate: "",
    endDate: "",
  });

  const [menuForm, setMenuForm] = useState<{
    name: string;
    url: string;
    target: "_self" | "_blank";
  }>({
    name: "",
    url: "",
    target: "_self",
  });

  const [seoForm, setSeoForm] = useState({
    page: "",
    title: "",
    keywords: "",
    description: "",
  });

  // 公告管理
  const handleAddAnnouncement = () => {
    if (!announcementForm.title || !announcementForm.content) {
      notifications.show({
        title: "错误",
        message: "请填写标题和内容",
        color: "red",
      });
      return;
    }

    const newAnnouncement: Announcement = {
      id: Date.now().toString(),
      title: announcementForm.title,
      content: announcementForm.content,
      type: announcementForm.type,
      enabled: true,
      startDate: announcementForm.startDate || undefined,
      endDate: announcementForm.endDate || undefined,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setAnnouncements([...announcements, newAnnouncement]);
    setAnnouncementForm({ title: "", content: "", type: "info", startDate: "", endDate: "" });
    setIsAnnouncementDialogOpen(false);
    notifications.show({
      title: "成功",
      message: "公告添加成功",
      color: "green",
    });
  };

  const handleEditAnnouncement = () => {
    if (!editingAnnouncement) return;

    setAnnouncements(announcements.map(a =>
      a.id === editingAnnouncement.id ? {
        ...a,
        title: announcementForm.title,
        content: announcementForm.content,
        type: announcementForm.type,
        startDate: announcementForm.startDate || undefined,
        endDate: announcementForm.endDate || undefined,
      } : a
    ));
    setEditingAnnouncement(null);
    setAnnouncementForm({ title: "", content: "", type: "info", startDate: "", endDate: "" });
    setIsAnnouncementDialogOpen(false);
    notifications.show({
      title: "成功",
      message: "公告更新成功",
      color: "green",
    });
  };

  const handleDeleteAnnouncement = (id: string) => {
    setAnnouncements(announcements.filter(a => a.id !== id));
    notifications.show({
      title: "成功",
      message: "公告删除成功",
      color: "green",
    });
  };

  const handleToggleAnnouncement = (id: string) => {
    setAnnouncements(announcements.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a));
    notifications.show({
      title: "成功",
      message: "公告状态已更新",
      color: "green",
    });
  };

  const openEditAnnouncementDialog = (announcement: Announcement) => {
    setEditingAnnouncement(announcement);
    setAnnouncementForm({
      title: announcement.title,
      content: announcement.content,
      type: announcement.type,
      startDate: announcement.startDate || "",
      endDate: announcement.endDate || "",
    });
    setIsAnnouncementDialogOpen(true);
  };

  // 导航菜单管理
  const handleAddMenu = () => {
    if (!menuForm.name || !menuForm.url) {
      notifications.show({
        title: "错误",
        message: "请填写菜单名称和链接",
        color: "red",
      });
      return;
    }

    const newMenu: MenuItem = {
      id: Date.now().toString(),
      name: menuForm.name,
      url: menuForm.url,
      order: menuItems.length + 1,
      target: menuForm.target,
      enabled: true,
    };

    setMenuItems([...menuItems, newMenu]);
    setMenuForm({ name: "", url: "", target: "_self" });
    setIsMenuDialogOpen(false);
    notifications.show({
      title: "成功",
      message: "菜单添加成功",
      color: "green",
    });
  };

  const handleEditMenu = () => {
    if (!editingMenu) return;

    setMenuItems(menuItems.map(m =>
      m.id === editingMenu.id ? {
        ...m,
        name: menuForm.name,
        url: menuForm.url,
        target: menuForm.target,
      } : m
    ));
    setEditingMenu(null);
    setMenuForm({ name: "", url: "", target: "_self" });
    setIsMenuDialogOpen(false);
    notifications.show({
      title: "成功",
      message: "菜单更新成功",
      color: "green",
    });
  };

  const handleDeleteMenu = (id: string) => {
    setMenuItems(menuItems.filter(m => m.id !== id));
    notifications.show({
      title: "成功",
      message: "菜单删除成功",
      color: "green",
    });
  };

  const handleToggleMenu = (id: string) => {
    setMenuItems(menuItems.map(m => m.id === id ? { ...m, enabled: !m.enabled } : m));
    notifications.show({
      title: "成功",
      message: "菜单状态已更新",
      color: "green",
    });
  };

  const openEditMenuDialog = (menu: MenuItem) => {
    setEditingMenu(menu);
    setMenuForm({
      name: menu.name,
      url: menu.url,
      target: menu.target,
    });
    setIsMenuDialogOpen(true);
  };

  // SEO配置
  const handleAddSeo = () => {
    if (!seoForm.page || !seoForm.title) {
      notifications.show({
        title: "错误",
        message: "请填写页面名称和标题",
        color: "red",
      });
      return;
    }

    const newSeo: SeoConfig = {
      page: seoForm.page,
      title: seoForm.title,
      keywords: seoForm.keywords,
      description: seoForm.description,
    };

    setSeoConfigs([...seoConfigs, newSeo]);
    setSeoForm({ page: "", title: "", keywords: "", description: "" });
    setIsSeoDialogOpen(false);
    notifications.show({
      title: "成功",
      message: "SEO配置添加成功",
      color: "green",
    });
  };

  const handleEditSeo = () => {
    if (!editingSeo) return;

    setSeoConfigs(seoConfigs.map(s =>
      s.page === editingSeo.page ? {
        ...s,
        title: seoForm.title,
        keywords: seoForm.keywords,
        description: seoForm.description,
      } : s
    ));
    setEditingSeo(null);
    setSeoForm({ page: "", title: "", keywords: "", description: "" });
    setIsSeoDialogOpen(false);
    notifications.show({
      title: "成功",
      message: "SEO配置更新成功",
      color: "green",
    });
  };

  const handleDeleteSeo = (page: string) => {
    setSeoConfigs(seoConfigs.filter(s => s.page !== page));
    notifications.show({
      title: "成功",
      message: "SEO配置删除成功",
      color: "green",
    });
  };

  const openEditSeoDialog = (seo: SeoConfig) => {
    setEditingSeo(seo);
    setSeoForm({
      page: seo.page,
      title: seo.title,
      keywords: seo.keywords,
      description: seo.description,
    });
    setIsSeoDialogOpen(true);
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "info": return "blue";
      case "warning": return "yellow";
      case "success": return "green";
      case "error": return "red";
      default: return "gray";
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "info": return "通知";
      case "warning": return "警告";
      case "success": return "成功";
      case "error": return "错误";
      default: return type;
    }
  };

  return (
    <Container size="xl" py="xl" style={{ height: '100%', overflowY: 'auto' }}>
      <Stack gap="lg">
        {/* 标题 */}
        <div>
          <Title order={1} size="h2" fw={600} c="gray.9">
            内容与展示管理
          </Title>
          <Text size="sm" c="gray.6" mt={4}>
            管理系统公告、导航菜单和SEO配置
          </Text>
        </div>

        <Tabs defaultValue="announcements">
          <Tabs.List>
            <Tabs.Tab value="announcements">公告管理</Tabs.Tab>
            <Tabs.Tab value="menu">导航菜单</Tabs.Tab>
            <Tabs.Tab value="seo">SEO配置</Tabs.Tab>
          </Tabs.List>

          {/* 公告管理 */}
          <Tabs.Panel value="announcements" pt="md">
            <Paper shadow="sm" radius="md" withBorder>
              <Stack gap="md" p="md">
                <Group justify="space-between" wrap="wrap">
                  <div>
                    <Title order={3} size="h4" fw={600}>
                      系统公告管理
                    </Title>
                    <Text size="sm" c="gray.6" mt={4}>
                      发布和管理系统公告、重要通知
                    </Text>
                  </div>
                  <Button
                    leftSection={<Plus size={16} />}
                    onClick={() => {
                      setEditingAnnouncement(null);
                      setAnnouncementForm({ title: "", content: "", type: "info", startDate: "", endDate: "" });
                      setIsAnnouncementDialogOpen(true);
                    }}
                  >
                    添加公告
                  </Button>
                </Group>

                <Stack gap="md">
                  {announcements.map(announcement => (
                    <Paper
                      key={announcement.id}
                      p="md"
                      withBorder
                      style={{ cursor: "pointer" }}
                    >
                      <Group justify="space-between" align="flex-start">
                        <Stack gap="xs" style={{ flex: 1 }}>
                          <Group gap="xs">
                            <Bell size={16} style={{ color: "var(--mantine-color-gray-6)" }} />
                            <Text fw={500}>{announcement.title}</Text>
                            <Badge color={getTypeColor(announcement.type)} variant="light">
                              {getTypeLabel(announcement.type)}
                            </Badge>
                          </Group>
                          <Text size="sm" c="gray.6">
                            {announcement.content}
                          </Text>
                          <Group gap="md">
                            <Text size="xs" c="gray.5">
                              创建于: {announcement.createdAt}
                            </Text>
                            {announcement.startDate && announcement.endDate && (
                              <Text size="xs" c="gray.5">
                                有效期: {announcement.startDate} - {announcement.endDate}
                              </Text>
                            )}
                          </Group>
                        </Stack>
                        <Group gap="xs">
                          <Switch
                            checked={announcement.enabled}
                            onChange={() => handleToggleAnnouncement(announcement.id)}
                          />
                          <ActionIcon
                            variant="subtle"
                            color="blue"
                            onClick={() => openEditAnnouncementDialog(announcement)}
                          >
                            <Pencil size={16} />
                          </ActionIcon>
                          <ActionIcon
                            variant="subtle"
                            color="red"
                            onClick={() => handleDeleteAnnouncement(announcement.id)}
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

          {/* 导航菜单 */}
          <Tabs.Panel value="menu" pt="md">
            <Paper shadow="sm" radius="md" withBorder>
              <Stack gap="md" p="md">
                <Group justify="space-between" wrap="wrap">
                  <div>
                    <Title order={3} size="h4" fw={600}>
                      导航菜单管理
                    </Title>
                    <Text size="sm" c="gray.6" mt={4}>
                      配置前台导航菜单结构
                    </Text>
                  </div>
                  <Button
                    leftSection={<Plus size={16} />}
                    onClick={() => {
                      setEditingMenu(null);
                      setMenuForm({ name: "", url: "", target: "_self" });
                      setIsMenuDialogOpen(true);
                    }}
                  >
                    添加菜单
                  </Button>
                </Group>

                <div style={{ overflowX: "auto" }}>
                  <Table striped highlightOnHover>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>排序</Table.Th>
                        <Table.Th>菜单名称</Table.Th>
                        <Table.Th>链接地址</Table.Th>
                        <Table.Th>打开方式</Table.Th>
                        <Table.Th>状态</Table.Th>
                        <Table.Th>操作</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {menuItems.sort((a, b) => a.order - b.order).map(menu => (
                        <Table.Tr key={menu.id}>
                          <Table.Td>{menu.order}</Table.Td>
                          <Table.Td>
                            <Text fw={500}>{menu.name}</Text>
                          </Table.Td>
                          <Table.Td>
                            <Text ff="monospace" size="sm">{menu.url}</Text>
                          </Table.Td>
                          <Table.Td>
                            <Badge variant="light">
                              {menu.target === "_self" ? "当前窗口" : "新窗口"}
                            </Badge>
                          </Table.Td>
                          <Table.Td>
                            <Switch
                              checked={menu.enabled}
                              onChange={() => handleToggleMenu(menu.id)}
                            />
                          </Table.Td>
                          <Table.Td>
                            <Group gap="xs">
                              <ActionIcon
                                variant="subtle"
                                color="blue"
                                onClick={() => openEditMenuDialog(menu)}
                              >
                                <Pencil size={16} />
                              </ActionIcon>
                              <ActionIcon
                                variant="subtle"
                                color="red"
                                onClick={() => handleDeleteMenu(menu.id)}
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

          {/* SEO配置 */}
          <Tabs.Panel value="seo" pt="md">
            <Paper shadow="sm" radius="md" withBorder>
              <Stack gap="md" p="md">
                <Group justify="space-between" wrap="wrap">
                  <div>
                    <Title order={3} size="h4" fw={600}>
                      SEO配置管理
                    </Title>
                    <Text size="sm" c="gray.6" mt={4}>
                      配置页面标题、关键词和描述，提升搜索引擎排名
                    </Text>
                  </div>
                  <Button
                    leftSection={<Plus size={16} />}
                    onClick={() => {
                      setEditingSeo(null);
                      setSeoForm({ page: "", title: "", keywords: "", description: "" });
                      setIsSeoDialogOpen(true);
                    }}
                  >
                    添加配置
                  </Button>
                </Group>

                <div style={{ overflowX: "auto" }}>
                  <Table striped highlightOnHover>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>页面</Table.Th>
                        <Table.Th>标题</Table.Th>
                        <Table.Th>关键词</Table.Th>
                        <Table.Th>描述</Table.Th>
                        <Table.Th>操作</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {seoConfigs.map(seo => (
                        <Table.Tr key={seo.page}>
                          <Table.Td>
                            <Text fw={500}>{seo.page}</Text>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm" style={{ maxWidth: 200 }} truncate>
                              {seo.title}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm" c="gray.6" style={{ maxWidth: 150 }} truncate>
                              {seo.keywords}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Text size="sm" c="gray.6" style={{ maxWidth: 250 }} truncate>
                              {seo.description}
                            </Text>
                          </Table.Td>
                          <Table.Td>
                            <Group gap="xs">
                              <ActionIcon
                                variant="subtle"
                                color="blue"
                                onClick={() => openEditSeoDialog(seo)}
                              >
                                <Pencil size={16} />
                              </ActionIcon>
                              <ActionIcon
                                variant="subtle"
                                color="red"
                                onClick={() => handleDeleteSeo(seo.page)}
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

        {/* 公告管理弹窗 */}
        <Modal
          opened={isAnnouncementDialogOpen}
          onClose={() => {
            setIsAnnouncementDialogOpen(false);
            setEditingAnnouncement(null);
            setAnnouncementForm({ title: "", content: "", type: "info", startDate: "", endDate: "" });
          }}
          title={editingAnnouncement ? "编辑公告" : "添加公告"}
          size="lg"
        >
          <Stack gap="md">
            <Text size="sm" c="gray.6">
              设置公告的内容和显示时间
            </Text>

            <TextInput
              label="公告标题"
              placeholder="请输入公告标题"
              value={announcementForm.title}
              onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })}
              required
            />

            <Textarea
              label="公告内容"
              placeholder="请输入公告内容"
              value={announcementForm.content}
              onChange={(e) => setAnnouncementForm({ ...announcementForm, content: e.target.value })}
              rows={4}
              required
            />

            <Select
              label="公告类型"
              value={announcementForm.type}
              onChange={(value) => {
                if (value && (value === "info" || value === "warning" || value === "success" || value === "error")) {
                  setAnnouncementForm({ ...announcementForm, type: value });
                }
              }}
              data={[
                { value: "info", label: "通知" },
                { value: "warning", label: "警告" },
                { value: "success", label: "成功" },
                { value: "error", label: "错误" },
              ]}
            />

            <Group grow>
              <TextInput
                label="开始日期"
                type="date"
                value={announcementForm.startDate}
                onChange={(e) => setAnnouncementForm({ ...announcementForm, startDate: e.target.value })}
              />
              <TextInput
                label="结束日期"
                type="date"
                value={announcementForm.endDate}
                onChange={(e) => setAnnouncementForm({ ...announcementForm, endDate: e.target.value })}
              />
            </Group>

            <Group justify="flex-end" mt="md">
              <Button
                variant="default"
                onClick={() => {
                  setIsAnnouncementDialogOpen(false);
                  setEditingAnnouncement(null);
                  setAnnouncementForm({ title: "", content: "", type: "info", startDate: "", endDate: "" });
                }}
              >
                取消
              </Button>
              <Button onClick={editingAnnouncement ? handleEditAnnouncement : handleAddAnnouncement}>
                {editingAnnouncement ? "保存" : "添加"}
              </Button>
            </Group>
          </Stack>
        </Modal>

        {/* 导航菜单弹窗 */}
        <Modal
          opened={isMenuDialogOpen}
          onClose={() => {
            setIsMenuDialogOpen(false);
            setEditingMenu(null);
            setMenuForm({ name: "", url: "", target: "_self" });
          }}
          title={editingMenu ? "编辑菜单" : "添加菜单"}
          size="lg"
        >
          <Stack gap="md">
            <Text size="sm" c="gray.6">
              设置菜单名称和链接地址
            </Text>

            <TextInput
              label="菜单名称"
              placeholder="请输入菜单名称"
              value={menuForm.name}
              onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
              required
            />

            <TextInput
              label="链接地址"
              placeholder="/page 或 https://..."
              value={menuForm.url}
              onChange={(e) => setMenuForm({ ...menuForm, url: e.target.value })}
              required
            />

            <Select
              label="打开方式"
              value={menuForm.target}
              onChange={(value) => {
                if (value && (value === "_self" || value === "_blank")) {
                  setMenuForm({ ...menuForm, target: value });
                }
              }}
              data={[
                { value: "_self", label: "当前窗口" },
                { value: "_blank", label: "新窗口" },
              ]}
            />

            <Group justify="flex-end" mt="md">
              <Button
                variant="default"
                onClick={() => {
                  setIsMenuDialogOpen(false);
                  setEditingMenu(null);
                  setMenuForm({ name: "", url: "", target: "_self" });
                }}
              >
                取消
              </Button>
              <Button onClick={editingMenu ? handleEditMenu : handleAddMenu}>
                {editingMenu ? "保存" : "添加"}
              </Button>
            </Group>
          </Stack>
        </Modal>

        {/* SEO配置弹窗 */}
        <Modal
          opened={isSeoDialogOpen}
          onClose={() => {
            setIsSeoDialogOpen(false);
            setEditingSeo(null);
            setSeoForm({ page: "", title: "", keywords: "", description: "" });
          }}
          title={editingSeo ? "编辑SEO配置" : "添加SEO配置"}
          size="lg"
        >
          <Stack gap="md">
            <Text size="sm" c="gray.6">
              设置页面的SEO信息
            </Text>

            <TextInput
              label="页面名称"
              placeholder="例如: 首页、产品页"
              value={seoForm.page}
              onChange={(e) => setSeoForm({ ...seoForm, page: e.target.value })}
              disabled={!!editingSeo}
              required
            />

            <TextInput
              label="页面标题"
              placeholder="请输入页面标题"
              value={seoForm.title}
              onChange={(e) => setSeoForm({ ...seoForm, title: e.target.value })}
              required
            />

            <TextInput
              label="关键词"
              placeholder="关键词1,关键词2,关键词3"
              value={seoForm.keywords}
              onChange={(e) => setSeoForm({ ...seoForm, keywords: e.target.value })}
            />

            <Textarea
              label="页面描述"
              placeholder="请输入页面描述"
              value={seoForm.description}
              onChange={(e) => setSeoForm({ ...seoForm, description: e.target.value })}
              rows={3}
            />

            <Group justify="flex-end" mt="md">
              <Button
                variant="default"
                onClick={() => {
                  setIsSeoDialogOpen(false);
                  setEditingSeo(null);
                  setSeoForm({ page: "", title: "", keywords: "", description: "" });
                }}
              >
                取消
              </Button>
              <Button onClick={editingSeo ? handleEditSeo : handleAddSeo}>
                {editingSeo ? "保存" : "添加"}
              </Button>
            </Group>
          </Stack>
        </Modal>
      </Stack>
    </Container>
  );
}
