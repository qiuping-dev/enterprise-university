import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { SignOut, CaretDown, User, Certificate } from '@phosphor-icons/react';
import { Menu, Avatar, Group } from '@mantine/core';
import { useAuth } from '../auth/AuthContext';
import Logo from '../assets/images/logo.svg';

const NAV_ITEMS = [
  { path: '/', label: '首页' },
  { path: '/resources', label: '资源库' },
  { path: '/ai-library', label: 'AI图书馆' },
  { path: '/ai-classroom', label: 'AI教室' },
];

// 教师角色专用导航项
const TEACHER_NAV_ITEMS = [
  { path: '/profile/enterprises', label: '企业关联'},
  { path: '/profile/videos', label: '我的视频' },
];

const Header = () => {
  const { user, logout, getRole } = useAuth();
  const navigate = useNavigate();
  const [menuOpened, setMenuOpened] = useState(false);
  
  // 检查是否为教师角色
  const isTeacher = getRole() === 'teacher';

  const handleLogout = () => {
    // logout 函数会直接跳转到后端登出接口，不需要额外的跳转
    setMenuOpened(false);
    logout();
  };

  const handleProfileClick = () => {
    setMenuOpened(false);
    try {
      navigate('/profile');
    } catch (error) {
      // 导航错误，静默处理
    }
  };

  const handleApplicationClick = () => {
    setMenuOpened(false);
    navigate('/application');
  };

  const getUserDisplayName = () => {
    if (user?.username) return user.username;
    if (user?.name) return user.name;
    return '用户';
  };

  const getUserInitials = () => {
    const name = getUserDisplayName();
    if (name && name.length > 0) {
      return name.charAt(0).toUpperCase();
    }
    return 'U';
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-50 flex items-center px-6 shadow-sm dark:bg-gray-800 dark:border-gray-700">
      <div className="flex items-center justify-between w-full max-w-7xl mx-auto">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2">
            <img src={Logo} alt="Logo" className="h-10 w-auto" />
          </Link>
          
          <nav className="hidden md:flex gap-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100'
                  } active:scale-95`
                }
              >
                {item.label}
              </NavLink>
            ))}
            {/* 教师角色专用导航 */}
            {isTeacher && TEACHER_NAV_ITEMS.map((item) => {
             
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100'
                    } active:scale-95`
                  }
                >
                 
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {/* User Avatar and Menu */}
          <Menu 
            shadow="md" 
            width={200} 
            position="bottom-end"
            opened={menuOpened}
            onChange={setMenuOpened}
          >
            <Menu.Target>
              <Group gap="xs" style={{ cursor: 'pointer' }}>
                <Avatar
                  size="md"
                  radius="xl"
                  color="indigo"
                  style={{
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                    border: '2px solid white',
                  }}
                >
                  {getUserInitials()}
                </Avatar>
                <CaretDown size={16} weight="bold" />
              </Group>
            </Menu.Target>

            <Menu.Dropdown>
              <Menu.Label>{getUserDisplayName()}</Menu.Label>
              <Menu.Divider />
              <Menu.Item 
                leftSection={<User size={16} />}
                onClick={handleProfileClick}
                closeMenuOnClick={true}
              >
                个人中心
              </Menu.Item>
              <Menu.Item 
                leftSection={<Certificate size={16} />}
                onClick={handleApplicationClick}
                closeMenuOnClick={true}
              >
                申请教师
              </Menu.Item>
              <Menu.Divider />
              <Menu.Item 
                leftSection={<SignOut size={16} />}
                color="red"
                onClick={handleLogout}
                closeMenuOnClick={true}
              >
                退出登录
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </div>
      </div>
    </header>
  );
};

export default Header;
