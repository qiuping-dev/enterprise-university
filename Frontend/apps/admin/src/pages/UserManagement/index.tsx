import { useState, useEffect, useMemo } from 'react';
import {
  Container,
  Paper,
  Table,
  TextInput,
  Group,
  ActionIcon,
  Modal,
  Pagination,
  Stack,
  Title,
  Text,
  Select,
  Badge,
  Loader,
  Center,
  Box,
  ScrollArea,
} from '@mantine/core';
import { Eye, MagnifyingGlass } from '@phosphor-icons/react';
import { notifications } from '@mantine/notifications';
import { userApi, type User } from '../../api/user';
import { enterpriseApi, type Enterprise } from '../../api/enterprise';

// 统一的用户项类型（用于显示）
type UnifiedUserItem = {
  id: number;
  type: 'scholar' | 'teacher' | 'enterprise';
  name: string;
  phone?: string | null;
  email?: string | null;
  createdAt: string;
  updatedAt: string;
  // 原始数据，用于详情显示
  originalData: User | Enterprise;
};

export function UserManagement() {
  // 状态管理
  const [users, setUsers] = useState<User[]>([]);
  const [enterprises, setEnterprises] = useState<Enterprise[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUserType, setSelectedUserType] = useState<string>('all');
  
  // 详情模态框状态
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<UnifiedUserItem | null>(null);

  // 用户类型选项
  const userTypeOptions = [
    { value: 'all', label: '全部' },
    { value: 'scholar', label: '学者' },
    { value: 'teacher', label: '教师' },
    { value: 'enterprise', label: '企业' },
  ];

  // 获取用户类型显示名称
  const getUserTypeLabel = (userType: string) => {
    const option = userTypeOptions.find(opt => opt.value === userType);
    return option?.label || userType;
  };

  // 格式化时间显示
  const formatDateTime = (dateTime: string | null | undefined): string => {
    if (!dateTime) return '-';
    try {
      const date = new Date(dateTime);
      if (isNaN(date.getTime())) return '-';
      return date.toLocaleString('zh-CN');
    } catch {
      return '-';
    }
  };

  // 将用户数据转换为统一格式
  const convertUserToUnified = (user: User): UnifiedUserItem => ({
    id: user.id,
    type: user.userType as 'scholar' | 'teacher',
    name: user.username || user.name || '-',
    phone: user.phone,
    email: user.email,
    createdAt: user.createdAt || '',
    updatedAt: user.updatedAt || '',
    originalData: user,
  });

  // 将企业数据转换为统一格式
  const convertEnterpriseToUnified = (enterprise: Enterprise): UnifiedUserItem => ({
    id: enterprise.id,
    type: 'enterprise',
    name: enterprise.name,
    phone: enterprise.phone,
    email: enterprise.email,
    createdAt: enterprise.createdAt || '',
    updatedAt: enterprise.updatedAt || '',
    originalData: enterprise,
  });

  // 加载所有用户和企业数据（不分页，一次性获取）
  const loadAllData = async () => {
    setLoading(true);
    try {
      // 获取所有用户数据（使用较大的pageSize获取全部数据）
      const [userResponse, enterpriseResponse] = await Promise.all([
        userApi.getUsers({ page: 1, pageSize: 10000 }),
        enterpriseApi.getEnterprises({ page: 1, pageSize: 10000 }),
      ]);
      
      if (userResponse.data) {
        const targetUsers = userResponse.data.list.filter(
          user => user.userType !== 'admin'
        );
        setUsers(targetUsers);
      }
      
      if (enterpriseResponse.data) {
        setEnterprises(enterpriseResponse.data.list);
      }
    } catch (error: any) {
      notifications.show({
        title: '错误',
        message: error.message || '加载用户列表失败',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  // 合并所有数据
  const unifiedItems = useMemo(() => {
    const userItems = users
      .filter(user => user.userType !== 'admin')
      .map(convertUserToUnified);
    const enterpriseItems = enterprises.map(convertEnterpriseToUnified);
    return [...userItems, ...enterpriseItems].sort((a, b) => {
      // 按创建时间倒序，如果创建时间为空则排在后面
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
    });
  }, [users, enterprises]);

  // 搜索和类型过滤
  const filteredItems = useMemo(() => {
    return unifiedItems.filter(item => {
      // 用户类型过滤
      if (selectedUserType !== 'all' && item.type !== selectedUserType) {
        return false;
      }
      // 搜索过滤
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      return (
        item.name?.toLowerCase().includes(term) ||
        item.phone?.toLowerCase().includes(term) ||
        item.email?.toLowerCase().includes(term)
      );
    });
  }, [unifiedItems, selectedUserType, searchTerm]);

  // 前端分页：对过滤后的数据进行分页
  const paginatedItems = useMemo(() => {
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, page, pageSize]);

  // 计算总页数（基于过滤后的数据）
  const totalPages = useMemo(() => {
    return Math.ceil(filteredItems.length / pageSize);
  }, [filteredItems.length, pageSize]);

  // 打开详情模态框
  const openDetailModal = async (item: UnifiedUserItem) => {
    try {
      if (item.type === 'enterprise') {
        // 企业类型，重新获取企业详情
        const response = await enterpriseApi.getEnterpriseById(item.id);
        if (response.data) {
          setSelectedItem(convertEnterpriseToUnified(response.data));
          setIsDetailModalOpen(true);
        }
      } else {
        // 学者或教师类型，重新获取用户详情
        const response = await userApi.getUserById(item.id);
        if (response.data) {
          setSelectedItem(convertUserToUnified(response.data));
          setIsDetailModalOpen(true);
        }
      }
    } catch (error: any) {
      notifications.show({
        title: '错误',
        message: error.message || '获取详情失败',
        color: 'red',
      });
    }
  };

  // 当每页条数变化时，重置到第一页
  useEffect(() => {
    setPage(1);
  }, [pageSize]);

  // 初始化加载（只加载一次，获取所有数据）
  useEffect(() => {
    loadAllData();
  }, []);

  return (
    <Container size="xl" py="xl" style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Stack gap="lg" style={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        {/* 标题 */}
        <div style={{ flexShrink: 0 }}>
          <Title order={1} size="h2" fw={600}>
            用户管理
          </Title>
          <Text size="sm" c="gray.6" mt={4}>
            查看系统中的所有用户信息（学者、教师、企业），仅查看，不可编辑
          </Text>
        </div>

        {/* 筛选和搜索 */}
        <Group gap="md" align="flex-end" style={{ flexShrink: 0 }}>
          <Select
            label="用户类型"
            placeholder="选择用户类型"
            value={selectedUserType}
            onChange={(value) => setSelectedUserType(value || 'all')}
            data={userTypeOptions}
            style={{ width: 200 }}
          />
          <TextInput
            label="搜索"
            placeholder="搜索名称、手机号或邮箱..."
            leftSection={<MagnifyingGlass size={16} />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ flex: 1 }}
          />
        </Group>

        {/* 用户列表表格 - 响应式滚动容器 */}
        <Paper 
          shadow="sm" 
          radius="md" 
          withBorder
          style={{ 
            flex: 1, 
            minHeight: 0, 
            display: 'flex', 
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          <ScrollArea style={{ flex: 1, minHeight: 0 }}>
            <Box style={{ overflowX: 'auto' }}>
              <Table striped highlightOnHover style={{ minWidth: 800 }}>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th style={{ whiteSpace: 'nowrap' }}>ID</Table.Th>
                    <Table.Th style={{ whiteSpace: 'nowrap' }}>用户名</Table.Th>
                    <Table.Th style={{ whiteSpace: 'nowrap' }}>用户类型</Table.Th>
                    <Table.Th style={{ whiteSpace: 'nowrap' }}>手机号</Table.Th>
                    <Table.Th style={{ whiteSpace: 'nowrap' }}>邮箱</Table.Th>
                    <Table.Th style={{ whiteSpace: 'nowrap' }}>创建时间</Table.Th>
                    <Table.Th style={{ whiteSpace: 'nowrap' }}>操作</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {loading ? (
                    <Table.Tr>
                      <Table.Td colSpan={7} style={{ textAlign: 'center' }}>
                        <Center py="xl">
                          <Loader size="sm" />
                        </Center>
                      </Table.Td>
                    </Table.Tr>
                    ) : paginatedItems.length === 0 ? (
                    <Table.Tr>
                      <Table.Td colSpan={7} style={{ textAlign: 'center' }}>
                        <Text c="dimmed" py="xl">暂无数据</Text>
                      </Table.Td>
                    </Table.Tr>
                  ) : (
                    paginatedItems.map((item) => (
                      <Table.Tr key={`${item.type}-${item.id}`}>
                        <Table.Td style={{ whiteSpace: 'nowrap' }}>{item.id}</Table.Td>
                        <Table.Td style={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis' }} title={item.name}>
                          {item.name}
                        </Table.Td>
                        <Table.Td style={{ whiteSpace: 'nowrap' }}>
                          <Badge variant="light" color={
                            item.type === 'scholar' ? 'blue' :
                            item.type === 'teacher' ? 'green' :
                            item.type === 'enterprise' ? 'orange' : 'gray'
                          }>
                            {getUserTypeLabel(item.type)}
                          </Badge>
                        </Table.Td>
                        <Table.Td style={{ whiteSpace: 'nowrap' }}>{item.phone || '-'}</Table.Td>
                        <Table.Td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }} title={item.email || ''}>
                          {item.email || '-'}
                        </Table.Td>
                        <Table.Td style={{ whiteSpace: 'nowrap' }}>
                          {formatDateTime(item.createdAt)}
                        </Table.Td>
                        <Table.Td style={{ whiteSpace: 'nowrap' }}>
                          <ActionIcon
                            variant="subtle"
                            color="blue"
                            onClick={() => openDetailModal(item)}
                            title="查看详情"
                          >
                            <Eye size={16} />
                          </ActionIcon>
                        </Table.Td>
                      </Table.Tr>
                    ))
                  )}
                </Table.Tbody>
              </Table>
            </Box>
          </ScrollArea>
        </Paper>

        {/* 分页 */}
        {filteredItems.length > 0 && (
          <Box style={{ flexShrink: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Group gap="xs">
              <Text size="sm" c="dimmed">每页显示：</Text>
              <Select
                value={String(pageSize)}
                onChange={(value) => setPageSize(Number(value))}
                data={[
                  { value: '5', label: '5条' },
                  { value: '10', label: '10条' },
                  { value: '20', label: '20条' },
                  { value: '50', label: '50条' },
                ]}
                size="sm"
                w={100}
              />
              <Text size="sm" c="dimmed">
                共 {filteredItems.length} 条
              </Text>
            </Group>
            <Pagination
              value={page}
              onChange={setPage}
              total={totalPages}
              disabled={loading}
              size="sm"
            />
          </Box>
        )}

        {/* 详情模态框 */}
        <Modal
          opened={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedItem(null);
          }}
          title="用户详情"
          size="lg"
        >
          {selectedItem && (
            <Stack gap="md">
              {selectedItem.type === 'enterprise' ? (
                // 企业详情
                <>
                  <div>
                    <Text size="sm" fw={500} c="gray.7">企业ID</Text>
                    <Text>{(selectedItem.originalData as Enterprise).id}</Text>
                  </div>
                  <div>
                    <Text size="sm" fw={500} c="gray.7">企业业务ID</Text>
                    <Text>{(selectedItem.originalData as Enterprise).enterpriseId}</Text>
                  </div>
                  <div>
                    <Text size="sm" fw={500} c="gray.7">企业名称</Text>
                    <Text>{(selectedItem.originalData as Enterprise).name}</Text>
                  </div>
                  <div>
                    <Text size="sm" fw={500} c="gray.7">用户类型</Text>
                    <Badge variant="light" color="orange">
                      企业
                    </Badge>
                  </div>
                  <div>
                    <Text size="sm" fw={500} c="gray.7">联系人</Text>
                    <Text>{(selectedItem.originalData as Enterprise).contactPerson || '-'}</Text>
                  </div>
                  <div>
                    <Text size="sm" fw={500} c="gray.7">手机号</Text>
                    <Text>{(selectedItem.originalData as Enterprise).phone || '-'}</Text>
                  </div>
                  <div>
                    <Text size="sm" fw={500} c="gray.7">邮箱</Text>
                    <Text>{(selectedItem.originalData as Enterprise).email || '-'}</Text>
                  </div>
                  <div>
                    <Text size="sm" fw={500} c="gray.7">地址</Text>
                    <Text>{(selectedItem.originalData as Enterprise).address || '-'}</Text>
                  </div>
                  <div>
                    <Text size="sm" fw={500} c="gray.7">是否需要报名</Text>
                    <Text>{(selectedItem.originalData as Enterprise).requireRegistration === 1 ? '是' : '否'}</Text>
                  </div>
                  <div>
                    <Text size="sm" fw={500} c="gray.7">创建时间</Text>
                    <Text>{formatDateTime(selectedItem.createdAt)}</Text>
                  </div>
                  <div>
                    <Text size="sm" fw={500} c="gray.7">更新时间</Text>
                    <Text>{formatDateTime(selectedItem.updatedAt)}</Text>
                  </div>
                </>
              ) : (
                // 学者或教师详情
                <>
                  <div>
                    <Text size="sm" fw={500} c="gray.7">用户ID</Text>
                    <Text>{(selectedItem.originalData as User).id}</Text>
                  </div>
                  <div>
                    <Text size="sm" fw={500} c="gray.7">用户名</Text>
                    <Text>{(selectedItem.originalData as User).username || '-'}</Text>
                  </div>
                  <div>
                    <Text size="sm" fw={500} c="gray.7">用户类型</Text>
                    <Badge variant="light" color={
                      selectedItem.type === 'scholar' ? 'blue' : 'green'
                    }>
                      {getUserTypeLabel(selectedItem.type)}
                    </Badge>
                  </div>
                  <div>
                    <Text size="sm" fw={500} c="gray.7">手机号</Text>
                    <Text>{(selectedItem.originalData as User).phone || '-'}</Text>
                  </div>
                  <div>
                    <Text size="sm" fw={500} c="gray.7">邮箱</Text>
                    <Text>{(selectedItem.originalData as User).email || '-'}</Text>
                  </div>
                  {(selectedItem.originalData as User).enterpriseId && (
                    <div>
                      <Text size="sm" fw={500} c="gray.7">企业ID</Text>
                      <Text>{(selectedItem.originalData as User).enterpriseId}</Text>
                    </div>
                  )}
                  <div>
                    <Text size="sm" fw={500} c="gray.7">创建时间</Text>
                    <Text>{formatDateTime(selectedItem.createdAt)}</Text>
                  </div>
                  <div>
                    <Text size="sm" fw={500} c="gray.7">更新时间</Text>
                    <Text>{formatDateTime(selectedItem.updatedAt)}</Text>
                  </div>
                </>
              )}
            </Stack>
          )}
        </Modal>
      </Stack>
    </Container>
  );
}
