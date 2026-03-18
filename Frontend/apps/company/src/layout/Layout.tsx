import { AppShell, Group, Text, Avatar, Menu, Burger, Box, NavLink, ScrollArea } from '@mantine/core';
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { SignOut, BookOpen, Stack, ClipboardText, Gear, SquaresFour, MagnifyingGlass, ListBullets, CheckSquare, Scroll, ChartBar, CurrencyDollar, ArrowCounterClockwise, Certificate } from '@phosphor-icons/react';
import { useAuth } from '../auth/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
}

interface MenuItem {
  id: string;
  label: string;
  icon: React.ElementType;
  path?: string;
  subItems?: MenuItem[];
}

const MENU_ITEMS: MenuItem[] = [
  { id: 'accreditation-certificate', label: '认证证书', icon: Certificate, path: '/accreditation-certificate' },
  { id: 'course-management', label: '课程管理', icon: BookOpen, path: '/course-management' },
  { id: 'ai-library', label: 'AI图书馆', icon: Stack, path: '/ai-library' },
  { 
    id: 'registration',
    label: '报名管理',
    icon: ClipboardText,
    subItems: [
      { id: 'registration-settings', label: '报名配置', icon: Gear, path: '/registration-settings' },
      { id: 'registration-review', label: '报名审核', icon: ClipboardText, path: '/registration-review' },
    ]
  },
  {
    id: 'exam',
    label: '考试管理',
    icon: ClipboardText,
    subItems: [
      { id: 'question-bank', label: '题库管理', icon: MagnifyingGlass, path: '/exam/question-bank' },
      { id: 'question-management', label: '题目管理', icon: ListBullets, path: '/exam/question-management' },
      { id: 'exam-list', label: '试卷管理', icon: CheckSquare, path: '/exam/list' },
      { id: 'exam-paper', label: '考试组卷', icon: Scroll, path: '/exam/paper' },
      { id: 'score-management', label: '评分管理', icon: ChartBar, path: '/exam/score-management' },
    ]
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
    ],
  },
  { id: 'custom-website', label: 'DIY页面', icon: SquaresFour, path: '/custom-website' },
];

export function Layout({ children }: LayoutProps) {
  const [opened, setOpened] = useState(false);
  const [desktopOpened, setDesktopOpened] = useState(true);
  const [enterpriseName, setEnterpriseName] = useState<string>('企业大学系统');
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  // 检测是否为DIY页面，如果是则默认收起侧边栏（桌面端）
  useEffect(() => {
    const isCustomWebsitePage = location.pathname === '/custom-website';
    if (isCustomWebsitePage) {
      setDesktopOpened(false);
    } else {
      // 离开DIY页面时恢复侧边栏展开状态
      setDesktopOpened(true);
    }
  }, [location.pathname]);

  // 从本地存储获取企业名称
  useEffect(() => {
    const getEnterpriseName = () => {
      try {
        const enterpriseInfoStr = localStorage.getItem('company_enterpriseInfo');
        if (enterpriseInfoStr) {
          const enterpriseInfo = JSON.parse(enterpriseInfoStr);
          if (enterpriseInfo?.name) {
            return enterpriseInfo.name;
          }
        }
      } catch (error) {
        // 获取企业名称失败，静默处理
      }
      return '企业大学系统';
    };

    setEnterpriseName(getEnterpriseName());

    // 监听 localStorage 变化（可选，用于实时更新）
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'company_enterpriseInfo') {
        setEnterpriseName(getEnterpriseName());
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const handleLogout = () => {
    // logout 函数会直接跳转到后端登出接口，不需要额外的跳转
    logout();
  };

  const getUserDisplayName = () => {
    if (user?.username) return user.username;
    if (user?.enterpriseName) return user.enterpriseName;
    return '用户';
  };

  const getUserInitials = () => {
    const name = getUserDisplayName();
    if (name && name.length > 0) {
      return name.charAt(0).toUpperCase();
    }
    return 'U';
  };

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
        collapsed: { mobile: !opened, desktop: !desktopOpened },
      }}
      padding="md"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger 
              opened={opened} 
              onClick={() => setOpened(!opened)} 
              hiddenFrom="sm" 
              size="sm" 
            />
            <Burger
              opened={desktopOpened}
              onClick={() => setDesktopOpened(!desktopOpened)}
              visibleFrom="sm"
              size="sm"
              aria-label="切换侧边栏"
            />
            <Text size="lg" fw={700}>
              {enterpriseName}
            </Text>
          </Group>

          <Group gap="md">
            {/* 用户头像和菜单 */}
            <Menu shadow="md" width={200} position="bottom-end">
              <Menu.Target>
                <Group gap="xs" style={{ cursor: 'pointer' }}>
                  <Avatar
                    size="md"
                    radius="xl"
                    color="blue"
                    style={{
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                      border: '2px solid white',
                    }}
                  >
                    {getUserInitials()}
                  </Avatar>
                </Group>
              </Menu.Target>

              <Menu.Dropdown>
                <Menu.Label>{getUserDisplayName()}</Menu.Label>
                <Menu.Divider />
                <Menu.Item 
                  leftSection={<SignOut size={16} />}
                  color="red"
                  onClick={handleLogout}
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
          {MENU_ITEMS.map((item) => {
            if (item.subItems && item.subItems.length > 0) {
              // 有子菜单的项
              return (
                <NavLink
                  key={item.id}
                  label={item.label}
                  leftSection={<item.icon size="1.2rem" />}
                  childrenOffset={28}
                  defaultOpened={isParentActive(item)}
                >
                  {item.subItems.map((subItem) => (
                    <NavLink
                      key={subItem.id}
                      label={subItem.label}
                      leftSection={<subItem.icon size="1rem" />}
                      active={isPathActive(subItem.path)}
                      onClick={() => {
                        if (subItem.path) {
                          navigate(subItem.path);
                          setOpened(false); // 移动端点击后关闭菜单
                        }
                      }}
                      variant="light"
                    />
                  ))}
                </NavLink>
              );
            } else {
              // 普通菜单项
              return (
                <NavLink
                  key={item.id}
                  label={item.label}
                  leftSection={<item.icon size="1.2rem" />}
                  active={isPathActive(item.path)}
                  onClick={() => {
                    if (item.path) {
                      navigate(item.path);
                      setOpened(false); // 移动端点击后关闭菜单
                    }
                  }}
                />
              );
            }
          })}
        </ScrollArea>
        
        <Box p="md" style={{ borderTop: '1px solid var(--mantine-color-gray-2)' }}>
          <Group gap="xs">
            <Avatar radius="xl" color="blue">
              {getUserInitials()}
            </Avatar>
            <Box style={{ flex: 1 }}>
              <Text size="sm" fw={500}>{getUserDisplayName()}</Text>
              <Text c="dimmed" size="xs">{user?.username || user?.enterpriseName || 'user'}</Text>
            </Box>
          </Group>
        </Box>
      </AppShell.Navbar>

      <AppShell.Main bg="gray.0" className="overflow-hidden" style={{ height: 'calc(100vh - 60px)' }}>
        {children}
      </AppShell.Main>
    </AppShell>
  );
}

