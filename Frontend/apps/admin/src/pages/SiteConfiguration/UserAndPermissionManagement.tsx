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
  ActionIcon,
  Title,
} from "@mantine/core";
import {
  Plus,
  Pencil,
  Trash,
  MagnifyingGlass,
} from "@phosphor-icons/react";
import { notifications } from "@mantine/notifications";
import { FormModal } from "../../components/FormModal";
import type { FieldConfig } from "../../components/FormModal";

// 管理员接口
interface Admin {
  id: string;
  name: string;
  email: string;
  roleGroupId: string;
  status: "active" | "inactive";
  createdAt: string;
}

// 角色组接口
interface RoleGroup {
  id: string;
  name: string;
  permissionGroupIds: string[];
  description: string;
  createdAt: string;
}

// 权限组接口
interface PermissionGroup {
  id: string;
  name: string;
  permissionIds: string[];
  description: string;
  createdAt: string;
}

// 权限配置接口
interface Permission {
  id: string;
  code: string;
  name: string;
  description: string;
  category: string;
  status: "active" | "inactive";
}

export function UserAndPermissionManagement() {
  // 权限配置初始数据
  const [permissions, setPermissions] = useState<Permission[]>([
    { id: "1", code: "user_view", name: "查看用户", description: "查看用户列表和详情", category: "用户管理", status: "active" },
    { id: "2", code: "user_edit", name: "编辑用户", description: "编辑用户信息", category: "用户管理", status: "active" },
    { id: "3", code: "user_delete", name: "删除用户", description: "删除用户账户", category: "用户管理", status: "active" },
    { id: "4", code: "content_view", name: "查看内容", description: "查看内容列表和详情", category: "内容管理", status: "active" },
    { id: "5", code: "content_edit", name: "编辑内容", description: "编辑内容信息", category: "内容管理", status: "active" },
    { id: "6", code: "config_view", name: "查看配置", description: "查看系统配置", category: "系统配置", status: "active" },
    { id: "7", code: "config_edit", name: "编辑配置", description: "编辑系统配置", category: "系统配置", status: "active" },
    { id: "8", code: "log_view", name: "查看日志", description: "查看系统日志", category: "系统日志", status: "active" },
  ]);

  // 权限组初始数据
  const [permissionGroups, setPermissionGroups] = useState<PermissionGroup[]>([
    { id: "1", name: "用户管理权限组", permissionIds: ["1", "2", "3"], description: "包含用户相关的所有权限", createdAt: "2024-01-15" },
    { id: "2", name: "内容管理权限组", permissionIds: ["4", "5"], description: "包含内容相关的所有权限", createdAt: "2024-01-15" },
    { id: "3", name: "系统配置权限组", permissionIds: ["6", "7"], description: "包含系统配置相关的权限", createdAt: "2024-01-15" },
  ]);

  // 角色组初始数据
  const [roleGroups, setRoleGroups] = useState<RoleGroup[]>([
    { id: "1", name: "超级管理员", permissionGroupIds: ["1", "2", "3"], description: "拥有所有权限", createdAt: "2024-01-15" },
    { id: "2", name: "内容管理员", permissionGroupIds: ["2"], description: "负责内容管理", createdAt: "2024-01-15" },
    { id: "3", name: "普通管理员", permissionGroupIds: ["1"], description: "负责用户管理", createdAt: "2024-01-15" },
  ]);

  // 管理员初始数据
  const [admins, setAdmins] = useState<Admin[]>([
    { id: "1", name: "张三", email: "zhangsan@example.com", roleGroupId: "1", status: "active", createdAt: "2024-01-15" },
    { id: "2", name: "李四", email: "lisi@example.com", roleGroupId: "2", status: "active", createdAt: "2024-02-20" },
    { id: "3", name: "王五", email: "wangwu@example.com", roleGroupId: "3", status: "inactive", createdAt: "2024-03-10" },
  ]);

  // 搜索状态
  const [adminSearchTerm, setAdminSearchTerm] = useState("");
  const [roleGroupSearchTerm, setRoleGroupSearchTerm] = useState("");
  const [permissionGroupSearchTerm, setPermissionGroupSearchTerm] = useState("");
  const [permissionSearchTerm, setPermissionSearchTerm] = useState("");

  // 模态框状态
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isRoleGroupModalOpen, setIsRoleGroupModalOpen] = useState(false);
  const [isPermissionGroupModalOpen, setIsPermissionGroupModalOpen] = useState(false);
  const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);

  // 编辑状态
  const [editingAdmin, setEditingAdmin] = useState<Admin | null>(null);
  const [editingRoleGroup, setEditingRoleGroup] = useState<RoleGroup | null>(null);
  const [editingPermissionGroup, setEditingPermissionGroup] = useState<PermissionGroup | null>(null);
  const [editingPermission, setEditingPermission] = useState<Permission | null>(null);

  // 表单状态
  const [adminForm, setAdminForm] = useState<{ name: string; email: string; roleGroupId: string; status: "active" | "inactive" }>({ 
    name: "", 
    email: "", 
    roleGroupId: "", 
    status: "active" 
  });
  const [roleGroupForm, setRoleGroupForm] = useState({ name: "", permissionGroupIds: [] as string[], description: "" });
  const [permissionGroupForm, setPermissionGroupForm] = useState({ name: "", permissionIds: [] as string[], description: "" });
  const [permissionForm, setPermissionForm] = useState<{ code: string; name: string; description: string; category: string; status: "active" | "inactive" }>({
    code: "",
    name: "",
    description: "",
    category: "",
    status: "active"
  });

  // 过滤函数
  const filteredAdmins = admins.filter(admin =>
    admin.name.toLowerCase().includes(adminSearchTerm.toLowerCase()) ||
    admin.email.toLowerCase().includes(adminSearchTerm.toLowerCase())
  );

  const filteredRoleGroups = roleGroups.filter(roleGroup =>
    roleGroup.name.toLowerCase().includes(roleGroupSearchTerm.toLowerCase()) ||
    roleGroup.description.toLowerCase().includes(roleGroupSearchTerm.toLowerCase())
  );

  const filteredPermissionGroups = permissionGroups.filter(permissionGroup =>
    permissionGroup.name.toLowerCase().includes(permissionGroupSearchTerm.toLowerCase()) ||
    permissionGroup.description.toLowerCase().includes(permissionGroupSearchTerm.toLowerCase())
  );

  const filteredPermissions = permissions.filter(permission =>
    permission.name.toLowerCase().includes(permissionSearchTerm.toLowerCase()) ||
    permission.code.toLowerCase().includes(permissionSearchTerm.toLowerCase()) ||
    permission.category.toLowerCase().includes(permissionSearchTerm.toLowerCase())
  );

  // 获取权限组名称
  const getPermissionGroupName = (id: string) => {
    return permissionGroups.find(pg => pg.id === id)?.name || id;
  };

  // 获取角色组名称
  const getRoleGroupName = (id: string) => {
    return roleGroups.find(rg => rg.id === id)?.name || id;
  };

  // 获取权限名称
  const getPermissionName = (id: string) => {
    return permissions.find(p => p.id === id)?.name || id;
  };

  // 管理员相关函数
  const handleAddAdmin = () => {
    if (!adminForm.name || !adminForm.email || !adminForm.roleGroupId) {
      notifications.show({
        title: "错误",
        message: "请填写所有必填项",
        color: "red",
      });
      return;
    }

    const newAdmin: Admin = {
      id: Date.now().toString(),
      name: adminForm.name,
      email: adminForm.email,
      roleGroupId: adminForm.roleGroupId,
      status: adminForm.status,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setAdmins([...admins, newAdmin]);
    setAdminForm({ name: "", email: "", roleGroupId: "", status: "active" });
    setIsAdminModalOpen(false);
    notifications.show({
      title: "成功",
      message: "管理员添加成功",
      color: "green",
    });
  };

  const handleEditAdmin = () => {
    if (!editingAdmin) return;

    setAdmins(admins.map(a => a.id === editingAdmin.id ? { ...editingAdmin, ...adminForm } : a));
    setEditingAdmin(null);
    setAdminForm({ name: "", email: "", roleGroupId: "", status: "active" });
    setIsAdminModalOpen(false);
    notifications.show({
      title: "成功",
      message: "管理员更新成功",
      color: "green",
    });
  };

  const handleDeleteAdmin = (id: string) => {
    setAdmins(admins.filter(a => a.id !== id));
    notifications.show({
      title: "成功",
      message: "管理员删除成功",
      color: "green",
    });
  };

  // 角色组相关函数
  const handleAddRoleGroup = () => {
    if (!roleGroupForm.name) {
      notifications.show({
        title: "错误",
        message: "请输入角色组名称",
        color: "red",
      });
      return;
    }

    const newRoleGroup: RoleGroup = {
      id: Date.now().toString(),
      name: roleGroupForm.name,
      permissionGroupIds: roleGroupForm.permissionGroupIds,
      description: roleGroupForm.description,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setRoleGroups([...roleGroups, newRoleGroup]);
    setRoleGroupForm({ name: "", permissionGroupIds: [], description: "" });
    setIsRoleGroupModalOpen(false);
    notifications.show({
      title: "成功",
      message: "角色组添加成功",
      color: "green",
    });
  };

  const handleEditRoleGroup = () => {
    if (!editingRoleGroup) return;

    setRoleGroups(roleGroups.map(rg => rg.id === editingRoleGroup.id ? { ...editingRoleGroup, ...roleGroupForm } : rg));
    setEditingRoleGroup(null);
    setRoleGroupForm({ name: "", permissionGroupIds: [], description: "" });
    setIsRoleGroupModalOpen(false);
    notifications.show({
      title: "成功",
      message: "角色组更新成功",
      color: "green",
    });
  };

  const handleDeleteRoleGroup = (id: string) => {
    setRoleGroups(roleGroups.filter(rg => rg.id !== id));
    notifications.show({
      title: "成功",
      message: "角色组删除成功",
      color: "green",
    });
  };

  // 权限组相关函数
  const handleAddPermissionGroup = () => {
    if (!permissionGroupForm.name) {
      notifications.show({
        title: "错误",
        message: "请输入权限组名称",
        color: "red",
      });
      return;
    }

    const newPermissionGroup: PermissionGroup = {
      id: Date.now().toString(),
      name: permissionGroupForm.name,
      permissionIds: permissionGroupForm.permissionIds,
      description: permissionGroupForm.description,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setPermissionGroups([...permissionGroups, newPermissionGroup]);
    setPermissionGroupForm({ name: "", permissionIds: [], description: "" });
    setIsPermissionGroupModalOpen(false);
    notifications.show({
      title: "成功",
      message: "权限组添加成功",
      color: "green",
    });
  };

  const handleEditPermissionGroup = () => {
    if (!editingPermissionGroup) return;

    setPermissionGroups(permissionGroups.map(pg => pg.id === editingPermissionGroup.id ? { ...editingPermissionGroup, ...permissionGroupForm } : pg));
    setEditingPermissionGroup(null);
    setPermissionGroupForm({ name: "", permissionIds: [], description: "" });
    setIsPermissionGroupModalOpen(false);
    notifications.show({
      title: "成功",
      message: "权限组更新成功",
      color: "green",
    });
  };

  const handleDeletePermissionGroup = (id: string) => {
    setPermissionGroups(permissionGroups.filter(pg => pg.id !== id));
    notifications.show({
      title: "成功",
      message: "权限组删除成功",
      color: "green",
    });
  };

  // 权限配置相关函数
  const handleAddPermission = () => {
    if (!permissionForm.code || !permissionForm.name || !permissionForm.category) {
      notifications.show({
        title: "错误",
        message: "请填写所有必填项",
        color: "red",
      });
      return;
    }

    const newPermission: Permission = {
      id: Date.now().toString(),
      code: permissionForm.code,
      name: permissionForm.name,
      description: permissionForm.description,
      category: permissionForm.category,
      status: permissionForm.status,
    };

    setPermissions([...permissions, newPermission]);
    setPermissionForm({ code: "", name: "", description: "", category: "", status: "active" });
    setIsPermissionModalOpen(false);
    notifications.show({
      title: "成功",
      message: "权限配置添加成功",
      color: "green",
    });
  };

  const handleEditPermission = () => {
    if (!editingPermission) return;

    setPermissions(permissions.map(p => p.id === editingPermission.id ? { ...editingPermission, ...permissionForm } : p));
    setEditingPermission(null);
    setPermissionForm({ code: "", name: "", description: "", category: "", status: "active" });
    setIsPermissionModalOpen(false);
    notifications.show({
      title: "成功",
      message: "权限配置更新成功",
      color: "green",
    });
  };

  const handleDeletePermission = (id: string) => {
    setPermissions(permissions.filter(p => p.id !== id));
    notifications.show({
      title: "成功",
      message: "权限配置删除成功",
      color: "green",
    });
  };

  // 打开编辑模态框
  const openEditAdminModal = (admin: Admin) => {
    setEditingAdmin(admin);
    setAdminForm({ name: admin.name, email: admin.email, roleGroupId: admin.roleGroupId, status: admin.status });
    setIsAdminModalOpen(true);
  };

  const openEditRoleGroupModal = (roleGroup: RoleGroup) => {
    setEditingRoleGroup(roleGroup);
    setRoleGroupForm({ name: roleGroup.name, permissionGroupIds: roleGroup.permissionGroupIds, description: roleGroup.description });
    setIsRoleGroupModalOpen(true);
  };

  const openEditPermissionGroupModal = (permissionGroup: PermissionGroup) => {
    setEditingPermissionGroup(permissionGroup);
    setPermissionGroupForm({ name: permissionGroup.name, permissionIds: permissionGroup.permissionIds, description: permissionGroup.description });
    setIsPermissionGroupModalOpen(true);
  };

  const openEditPermissionModal = (permission: Permission) => {
    setEditingPermission(permission);
    setPermissionForm({ code: permission.code, name: permission.name, description: permission.description, category: permission.category, status: permission.status });
    setIsPermissionModalOpen(true);
  };

  // 打开创建模态框
  const openCreateAdminModal = () => {
    setEditingAdmin(null);
    setAdminForm({ name: "", email: "", roleGroupId: "", status: "active" });
    setIsAdminModalOpen(true);
  };

  const openCreateRoleGroupModal = () => {
    setEditingRoleGroup(null);
    setRoleGroupForm({ name: "", permissionGroupIds: [], description: "" });
    setIsRoleGroupModalOpen(true);
  };

  const openCreatePermissionGroupModal = () => {
    setEditingPermissionGroup(null);
    setPermissionGroupForm({ name: "", permissionIds: [], description: "" });
    setIsPermissionGroupModalOpen(true);
  };

  const openCreatePermissionModal = () => {
    setEditingPermission(null);
    setPermissionForm({ code: "", name: "", description: "", category: "", status: "active" });
    setIsPermissionModalOpen(true);
  };

  // 获取权限分类列表
  const permissionCategories = Array.from(new Set(permissions.map(p => p.category)));

  // 管理员表单字段配置
  const adminFields: FieldConfig[] = [
    {
      key: "name",
      label: "姓名",
      type: "text",
      placeholder: "请输入姓名",
      required: true,
    },
    {
      key: "email",
      label: "邮箱",
      type: "email",
      placeholder: "请输入邮箱",
      required: true,
    },
    {
      key: "roleGroupId",
      label: "角色组",
      type: "select",
      placeholder: "选择角色组",
      required: true,
      selectData: roleGroups.map(rg => ({ value: rg.id, label: rg.name })),
    },
    {
      key: "status",
      label: "状态",
      type: "select",
      selectData: [
        { value: "active", label: "启用" },
        { value: "inactive", label: "禁用" },
      ],
    },
  ];

  // 角色组表单字段配置
  const roleGroupFields: FieldConfig[] = [
    {
      key: "name",
      label: "角色组名称",
      type: "text",
      placeholder: "请输入角色组名称",
      required: true,
    },
    {
      key: "description",
      label: "描述",
      type: "textarea",
      placeholder: "请输入角色组描述",
      rows: 3,
    },
    {
      key: "permissionGroupIds",
      label: "permissionGroupIds",
      type: "checkbox-group",
      checkboxTitle: "权限组设置",
      checkboxItems: permissionGroups.map(pg => ({
        id: pg.id,
        label: pg.name,
      })),
    },
  ];

  // 权限组表单字段配置
  const permissionGroupFields: FieldConfig[] = [
    {
      key: "name",
      label: "权限组名称",
      type: "text",
      placeholder: "请输入权限组名称",
      required: true,
    },
    {
      key: "description",
      label: "描述",
      type: "textarea",
      placeholder: "请输入权限组描述",
      rows: 3,
    },
    {
      key: "permissionIds",
      label: "permissionIds",
      type: "checkbox-group",
      checkboxTitle: "权限设置",
      checkboxItems: permissions.map(p => ({
        id: p.id,
        label: `${p.name} (${p.code})`,
      })),
    },
  ];

  // 权限配置表单字段配置
  const permissionFields: FieldConfig[] = [
    {
      key: "code",
      label: "权限代码",
      type: "text",
      placeholder: "请输入权限代码，如：user_view",
      required: true,
    },
    {
      key: "name",
      label: "权限名称",
      type: "text",
      placeholder: "请输入权限名称",
      required: true,
    },
    {
      key: "category",
      label: "分类",
      type: "select",
      placeholder: "选择分类",
      required: true,
      searchable: true,
      selectData: permissionCategories.map(cat => ({ value: cat, label: cat })),
    },
    {
      key: "description",
      label: "描述",
      type: "textarea",
      placeholder: "请输入权限描述",
      rows: 3,
    },
    {
      key: "status",
      label: "状态",
      type: "select",
      selectData: [
        { value: "active", label: "启用" },
        { value: "inactive", label: "禁用" },
      ],
    },
  ];

  // 关闭弹窗时的清理函数
  const handleCloseAdminModal = () => {
    setIsAdminModalOpen(false);
    setEditingAdmin(null);
    setAdminForm({ name: "", email: "", roleGroupId: "", status: "active" });
  };

  const handleCloseRoleGroupModal = () => {
    setIsRoleGroupModalOpen(false);
    setEditingRoleGroup(null);
    setRoleGroupForm({ name: "", permissionGroupIds: [], description: "" });
  };

  const handleClosePermissionGroupModal = () => {
    setIsPermissionGroupModalOpen(false);
    setEditingPermissionGroup(null);
    setPermissionGroupForm({ name: "", permissionIds: [], description: "" });
  };

  const handleClosePermissionModal = () => {
    setIsPermissionModalOpen(false);
    setEditingPermission(null);
    setPermissionForm({ code: "", name: "", description: "", category: "", status: "active" });
  };

  return (
    <Container size="xl" py="xl" style={{ height: '100%', overflowY: 'auto' }}>
      <Stack gap="lg">
        {/* 标题 */}
        <Group justify="space-between" wrap="wrap">
          <div>
            <Title order={1} size="h2" fw={600} c="gray.9">
              用户与权限管理
            </Title>
            <Text size="sm" c="gray.6" mt={4}>
              管理系统用户和角色权限，确保不同岗位的员工只能访问被授权的功能
            </Text>
          </div>
        </Group>

        {/* 1. 管理员模块 */}
        <Paper shadow="sm" radius="md" withBorder>
          <Stack gap="md" p="md">
            <Group justify="space-between" wrap="wrap">
              <div>
                <Title order={3} size="h4" fw={600}>
                  管理员
                </Title>
                <Text size="sm" c="gray.6" mt={4}>
                  管理系统管理员账户
                </Text>
              </div>
              <Button
                leftSection={<Plus size={16} />}
                onClick={openCreateAdminModal}
              >
                添加管理员
              </Button>
            </Group>

            {/* 搜索框 */}
            <TextInput
              placeholder="搜索管理员姓名或邮箱..."
              leftSection={<MagnifyingGlass size={16} />}
              value={adminSearchTerm}
              onChange={(e) => setAdminSearchTerm(e.target.value)}
            />

            {/* 管理员表格 */}
            <div style={{ overflowX: "auto" }}>
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>姓名</Table.Th>
                    <Table.Th>邮箱</Table.Th>
                    <Table.Th>角色组</Table.Th>
                    <Table.Th>状态</Table.Th>
                    <Table.Th>创建日期</Table.Th>
                    <Table.Th>操作</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {filteredAdmins.map(admin => (
                    <Table.Tr key={admin.id}>
                      <Table.Td>{admin.name}</Table.Td>
                      <Table.Td>{admin.email}</Table.Td>
                      <Table.Td>{getRoleGroupName(admin.roleGroupId)}</Table.Td>
                      <Table.Td>
                        <Badge color={admin.status === "active" ? "green" : "gray"} variant="light">
                          {admin.status === "active" ? "启用" : "禁用"}
                        </Badge>
                      </Table.Td>
                      <Table.Td>{admin.createdAt}</Table.Td>
                      <Table.Td>
                        <Group gap="xs">
                          <ActionIcon
                            variant="subtle"
                            color="blue"
                            onClick={() => openEditAdminModal(admin)}
                          >
                            <Pencil size={16} />
                          </ActionIcon>
                          <ActionIcon
                            variant="subtle"
                            color="red"
                            onClick={() => handleDeleteAdmin(admin.id)}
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

        {/* 2. 角色组模块 */}
        <Paper shadow="sm" radius="md" withBorder>
          <Stack gap="md" p="md">
            <Group justify="space-between" wrap="wrap">
              <div>
                <Title order={3} size="h4" fw={600}>
                  角色组
                </Title>
                <Text size="sm" c="gray.6" mt={4}>
                  管理角色组及其权限组配置
                </Text>
              </div>
              <Button
                leftSection={<Plus size={16} />}
                onClick={openCreateRoleGroupModal}
              >
                添加角色组
              </Button>
            </Group>

            {/* 搜索框 */}
            <TextInput
              placeholder="搜索角色组名称或描述..."
              leftSection={<MagnifyingGlass size={16} />}
              value={roleGroupSearchTerm}
              onChange={(e) => setRoleGroupSearchTerm(e.target.value)}
            />

            {/* 角色组表格 */}
            <div style={{ overflowX: "auto" }}>
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>角色组名称</Table.Th>
                    <Table.Th>描述</Table.Th>
                    <Table.Th>权限组数量</Table.Th>
                    <Table.Th>权限组列表</Table.Th>
                    <Table.Th>创建日期</Table.Th>
                    <Table.Th>操作</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {filteredRoleGroups.map(roleGroup => (
                    <Table.Tr key={roleGroup.id}>
                      <Table.Td>{roleGroup.name}</Table.Td>
                      <Table.Td>{roleGroup.description || "-"}</Table.Td>
                      <Table.Td>{roleGroup.permissionGroupIds.length} 个</Table.Td>
                      <Table.Td>
                        <Group gap="xs">
                          {roleGroup.permissionGroupIds.slice(0, 3).map(permGroupId => (
                            <Badge key={permGroupId} variant="light">
                              {getPermissionGroupName(permGroupId)}
                            </Badge>
                          ))}
                          {roleGroup.permissionGroupIds.length > 3 && (
                            <Badge variant="light">+{roleGroup.permissionGroupIds.length - 3}</Badge>
                          )}
                        </Group>
                      </Table.Td>
                      <Table.Td>{roleGroup.createdAt}</Table.Td>
                      <Table.Td>
                        <Group gap="xs">
                          <ActionIcon
                            variant="subtle"
                            color="blue"
                            onClick={() => openEditRoleGroupModal(roleGroup)}
                          >
                            <Pencil size={16} />
                          </ActionIcon>
                          <ActionIcon
                            variant="subtle"
                            color="red"
                            onClick={() => handleDeleteRoleGroup(roleGroup.id)}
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

        {/* 3. 权限组模块 */}
        <Paper shadow="sm" radius="md" withBorder>
          <Stack gap="md" p="md">
            <Group justify="space-between" wrap="wrap">
              <div>
                <Title order={3} size="h4" fw={600}>
                  权限组
                </Title>
                <Text size="sm" c="gray.6" mt={4}>
                  管理权限组及其权限配置
                </Text>
              </div>
              <Button
                leftSection={<Plus size={16} />}
                onClick={openCreatePermissionGroupModal}
              >
                添加权限组
              </Button>
            </Group>

            {/* 搜索框 */}
            <TextInput
              placeholder="搜索权限组名称或描述..."
              leftSection={<MagnifyingGlass size={16} />}
              value={permissionGroupSearchTerm}
              onChange={(e) => setPermissionGroupSearchTerm(e.target.value)}
            />

            {/* 权限组表格 */}
            <div style={{ overflowX: "auto" }}>
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>权限组名称</Table.Th>
                    <Table.Th>描述</Table.Th>
                    <Table.Th>权限数量</Table.Th>
                    <Table.Th>权限列表</Table.Th>
                    <Table.Th>创建日期</Table.Th>
                    <Table.Th>操作</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {filteredPermissionGroups.map(permissionGroup => (
                    <Table.Tr key={permissionGroup.id}>
                      <Table.Td>{permissionGroup.name}</Table.Td>
                      <Table.Td>{permissionGroup.description || "-"}</Table.Td>
                      <Table.Td>{permissionGroup.permissionIds.length} 项</Table.Td>
                      <Table.Td>
                        <Group gap="xs">
                          {permissionGroup.permissionIds.slice(0, 3).map(permId => (
                            <Badge key={permId} variant="light">
                              {getPermissionName(permId)}
                            </Badge>
                          ))}
                          {permissionGroup.permissionIds.length > 3 && (
                            <Badge variant="light">+{permissionGroup.permissionIds.length - 3}</Badge>
                          )}
                        </Group>
                      </Table.Td>
                      <Table.Td>{permissionGroup.createdAt}</Table.Td>
                      <Table.Td>
                        <Group gap="xs">
                          <ActionIcon
                            variant="subtle"
                            color="blue"
                            onClick={() => openEditPermissionGroupModal(permissionGroup)}
                          >
                            <Pencil size={16} />
                          </ActionIcon>
                          <ActionIcon
                            variant="subtle"
                            color="red"
                            onClick={() => handleDeletePermissionGroup(permissionGroup.id)}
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

        {/* 4. 权限配置模块 */}
        <Paper shadow="sm" radius="md" withBorder>
          <Stack gap="md" p="md">
            <Group justify="space-between" wrap="wrap">
              <div>
                <Title order={3} size="h4" fw={600}>
                  权限配置
                </Title>
                <Text size="sm" c="gray.6" mt={4}>
                  管理系统所有权限配置
                </Text>
              </div>
              <Button
                leftSection={<Plus size={16} />}
                onClick={openCreatePermissionModal}
              >
                添加权限
              </Button>
            </Group>

            {/* 搜索框 */}
            <TextInput
              placeholder="搜索权限名称、代码或分类..."
              leftSection={<MagnifyingGlass size={16} />}
              value={permissionSearchTerm}
              onChange={(e) => setPermissionSearchTerm(e.target.value)}
            />

            {/* 权限配置表格 */}
            <div style={{ overflowX: "auto" }}>
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>权限代码</Table.Th>
                    <Table.Th>权限名称</Table.Th>
                    <Table.Th>分类</Table.Th>
                    <Table.Th>描述</Table.Th>
                    <Table.Th>状态</Table.Th>
                    <Table.Th>操作</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {filteredPermissions.map(permission => (
                    <Table.Tr key={permission.id}>
                      <Table.Td>{permission.code}</Table.Td>
                      <Table.Td>{permission.name}</Table.Td>
                      <Table.Td>
                        <Badge variant="light">{permission.category}</Badge>
                      </Table.Td>
                      <Table.Td>{permission.description || "-"}</Table.Td>
                      <Table.Td>
                        <Badge color={permission.status === "active" ? "green" : "gray"} variant="light">
                          {permission.status === "active" ? "启用" : "禁用"}
                        </Badge>
                      </Table.Td>
                      <Table.Td>
                        <Group gap="xs">
                          <ActionIcon
                            variant="subtle"
                            color="blue"
                            onClick={() => openEditPermissionModal(permission)}
                          >
                            <Pencil size={16} />
                          </ActionIcon>
                          <ActionIcon
                            variant="subtle"
                            color="red"
                            onClick={() => handleDeletePermission(permission.id)}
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

        {/* 管理员编辑/添加弹窗 */}
        <FormModal
          opened={isAdminModalOpen}
          onClose={handleCloseAdminModal}
          title={editingAdmin ? "编辑管理员" : "添加管理员"}
          fields={adminFields}
          formData={adminForm}
          onFormChange={setAdminForm}
          onSubmit={editingAdmin ? handleEditAdmin : handleAddAdmin}
          isEditing={!!editingAdmin}
        />

        {/* 角色组编辑/添加弹窗 */}
        <FormModal
          opened={isRoleGroupModalOpen}
          onClose={handleCloseRoleGroupModal}
          title={editingRoleGroup ? "编辑角色组" : "添加角色组"}
          fields={roleGroupFields}
          formData={roleGroupForm}
          onFormChange={setRoleGroupForm}
          onSubmit={editingRoleGroup ? handleEditRoleGroup : handleAddRoleGroup}
          isEditing={!!editingRoleGroup}
        />

        {/* 权限组编辑/添加弹窗 */}
        <FormModal
          opened={isPermissionGroupModalOpen}
          onClose={handleClosePermissionGroupModal}
          title={editingPermissionGroup ? "编辑权限组" : "添加权限组"}
          fields={permissionGroupFields}
          formData={permissionGroupForm}
          onFormChange={setPermissionGroupForm}
          onSubmit={editingPermissionGroup ? handleEditPermissionGroup : handleAddPermissionGroup}
          isEditing={!!editingPermissionGroup}
        />

        {/* 权限配置编辑/添加弹窗 */}
        <FormModal
          opened={isPermissionModalOpen}
          onClose={handleClosePermissionModal}
          title={editingPermission ? "编辑权限配置" : "添加权限配置"}
          fields={permissionFields}
          formData={permissionForm}
          onFormChange={setPermissionForm}
          onSubmit={editingPermission ? handleEditPermission : handleAddPermission}
          isEditing={!!editingPermission}
        />
      </Stack>
    </Container>
  );
}
