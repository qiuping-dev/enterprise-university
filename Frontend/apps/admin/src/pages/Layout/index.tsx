import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  AppShell,
  Burger,
  Group,
  NavLink,
  ScrollArea,
  Text,
  UnstyledButton,
  Avatar,
  Menu,
  Box,
} from '@mantine/core';
import {
  SquaresFour,
  Buildings,
  Users,
  FileText,
  GraduationCap,
  UserCheck,
  BookOpen,
  ClipboardText,
  Scroll,
  Monitor,
  Medal,
  CheckSquare,
  Bell,
  Gear,
  SignOut,
  MagnifyingGlass,
  CurrencyDollar,
  ArrowCounterClockwise,
  Stack,
  Shield,
  Warning,
  Power,
  Key,
  Table,
  ListBullets,
  Play,
} from '@phosphor-icons/react';

// 定义菜单项结构
interface MenuItem {
  id: string;
  label: string;
  icon: React.ElementType;
  path?: string;
  subItems?: MenuItem[];
}

export function Layout() {
  const [opened, setOpened] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  // 菜单配置
  const menuItems: MenuItem[] = [
    {
      id: 'enterprise',
      label: '企业管理',
      icon: Buildings,
      subItems: [
        { id: 'application-list', label: '入驻申请审核', icon: ClipboardText, path: '/enterprise/application' },
        { id: 'partner-list', label: '企业课件', icon: Users, path: '/enterprise/courseware' },
        { id: 'agreement-list', label: '企业培训视频', icon: FileText, path: '/enterprise/video' },
      ],
    },
    {
      id: 'video',
      label: '视频管理',
      icon: Play,
      subItems: [
        { id: 'video-review-list', label: '视频审核', icon: Play, path: '/video/review' },
      ],
    },
    {
      id: 'instructor',
      label: '讲师管理',
      icon: GraduationCap,
      subItems: [
        { id: 'instructor-application-list', label: '讲师申请审核', icon: UserCheck, path: '/instructor/application' },
        { id: 'instructor-library-list', label: '讲师资质库', icon: BookOpen, path: '/instructor/library' },
        {
          id: 'assignment-list',
          label: '讲师配置与分配',
          icon: Users,
         path: '/instructor/assignment' 
        },
      ],
    },
    {
      id: 'exam',
      label: '考试管理',
      icon: ClipboardText,
      subItems: [
        { id: 'question-bank-list', label: '题库管理', icon: MagnifyingGlass, path: '/exam/question-bank' },
        { id: 'question-management-list', label: '题目管理', icon: ListBullets, path: '/exam/question-management' },
        { id: 'exam-list', label: '试卷管理', icon: CheckSquare, path: '/exam/list' },
        { id: 'exam-paper-list', label: '考试组卷', icon: Scroll, path: '/exam/paper' },
        { id: 'exam-monitor-list', label: '考试监控', icon: Monitor, path: '/exam/monitor' },
        { id: 'exam-grading-list', label: '答题评分', icon: ClipboardText, path: '/exam/grading' },
        { id: 'certificate-list', label: '证书管理', icon: Medal, path: '/exam/certificate' },
      ],
    },
    {
      id: 'payment',
      label: '支付管理',
      icon: CurrencyDollar,
      subItems: [
        { id: 'payment-statistics', label: '支付统计', icon: SquaresFour, path: '/payment/statistics' },
        { id: 'payment-orders', label: '支付订单', icon: ClipboardText, path: '/payment/orders' },
        { id: 'refund-management', label: '退款管理', icon: ArrowCounterClockwise, path: '/payment/refund' },
        { id: 'receiving-entity', label: '收款主体', icon: Stack, path: '/payment/receiving-entity' },
        { id: 'fee-configuration', label: '收费配置', icon: Gear, path: '/payment/fee-config' },
        { id: 'exchange-rate', label: '汇率配置', icon: CurrencyDollar, path: '/payment/exchange-rate' },
      ],
    },
    {
      id: 'site-configuration',
      label: '站点配置',
      icon: Gear,
      subItems: [
        { id: 'user-permission', label: '用户与权限管理', icon: Users, path: '/site-configuration/user-permission' },
        { id: 'security-access', label: '安全与访问控制', icon: Shield, path: '/site-configuration/security-access' },
        { id: 'business-risk', label: '业务风控配置', icon: Warning, path: '/site-configuration/business-risk' },
        { id: 'global-switches', label: '全局开关与发布', icon: Power, path: '/site-configuration/global-switches' },
        { id: 'core-parameters', label: '核心业务参数', icon: FileText, path: '/site-configuration/core-parameters' },
        { id: 'third-party-keys', label: '第三方服务密钥', icon: Key, path: '/site-configuration/third-party-keys' },
        { id: 'content-display', label: '内容与展示管理', icon: Table, path: '/site-configuration/content-display' },
        { id: 'compliance-config', label: '基本合规配置', icon: CheckSquare, path: '/site-configuration/compliance-config' },
      ],
    },
    {
      id: 'user',
      label: '用户管理',
      icon: Users,
      subItems: [
        { id: 'user-management', label: '学员用户管理', icon: Users, path: '/user/management' },
      ],
    },
  ];

  // 检查菜单是否激活
  const isPathActive = (path?: string) => {
    if (!path) return false;
    return location.pathname === path;
  };

  // 检查父菜单是否应该展开（子菜单激活时）
  const isParentActive = (item: MenuItem) => {
    return item.subItems?.some(sub => isPathActive(sub.path));
  };
  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{
        width: 260,
        breakpoint: 'sm',
        collapsed: { mobile: !opened },
      }}
      padding="md"
      className="bg-gray-50"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger opened={opened} onClick={() => setOpened(!opened)} hiddenFrom="sm" size="sm" />
            <Text size="lg" fw={700}>WCU管理系统</Text>
          </Group>

          <Group>
            <Menu shadow="md" width={200} trigger="hover" openDelay={100} closeDelay={400}>
              <Menu.Target>
                <UnstyledButton>
                  <Group gap={8}>
                    <Avatar radius="xl" size="sm" />
                    <div style={{ flex: 1 }}>
                      <Text size="sm" fw={500}>
                        {user?.nickname || user?.username || '系统管理员'}
                      </Text>
                    </div>
                  </Group>
                </UnstyledButton>
              </Menu.Target>

              <Menu.Dropdown>
                <Menu.Item leftSection={<Gear size={14} />}>设置</Menu.Item>
                <Menu.Item leftSection={<Bell size={14} />}>通知</Menu.Item>
                <Menu.Divider />
                <Menu.Item 
                  color="red" 
                  leftSection={<SignOut size={14} />}
                  onClick={logout}
                >
                  退出登录
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="xs">
        <ScrollArea className="flex-1">
          {menuItems.map((item) => {
            // 递归渲染菜单项（支持嵌套子菜单）
            const renderMenuItem = (menuItem: MenuItem, level: number = 0) => {
              const hasSubItems = menuItem.subItems && menuItem.subItems.length > 0;
              const isActive = hasSubItems
                ? isParentActive(menuItem)
                : isPathActive(menuItem.path);

              return (
                <NavLink
                  key={menuItem.id}
                  label={menuItem.label}
                  leftSection={<menuItem.icon size={level === 0 ? "1.2rem" : "1rem"} />}
                  childrenOffset={28}
                  defaultOpened={hasSubItems ? isActive : undefined}
                  active={!hasSubItems ? isActive : undefined}
                  onClick={() => {
                    if (menuItem.path && !hasSubItems) {
                      navigate(menuItem.path);
                      setOpened(false); // 移动端点击后关闭菜单
                    }
                  }}
                  variant={level > 0 ? "light" : undefined}
                >
                  {hasSubItems &&
                    menuItem.subItems?.map((subItem) => renderMenuItem(subItem, level + 1))}
                </NavLink>
              );
            };

            return renderMenuItem(item);
          })}
        </ScrollArea>
        
        <Box p="md" style={{ borderTop: '1px solid var(--mantine-color-gray-2)' }}>
          <Group gap="xs">
             <Avatar radius="xl" />
             <Box style={{ flex: 1 }}>
               <Text size="sm" fw={500}>{user?.nickname || user?.username || '系统管理员'}</Text>
               <Text c="dimmed" size="xs">{user?.username || 'admin@system.com'}</Text>
             </Box>
          </Group>
        </Box>
      </AppShell.Navbar>

      <AppShell.Main bg="gray.0" className="overflow-hidden" style={{ height: 'calc(100vh - 60px)' }}>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
