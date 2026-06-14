import React, { useState, useEffect } from 'react';
import { Layout, Menu, Avatar, Dropdown, Space, Badge } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  UserOutlined,
  GiftOutlined,
  ShoppingCartOutlined,
  WalletOutlined,
  BarChartOutlined,
  CalendarOutlined,
  LogoutOutlined,
  SettingOutlined,
  BellOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useAppStore } from '@/store/appStore';
import { getRoleText, getInitials } from '@/utils/format';
import type { UserRole, MenuItem } from '@/types';

const { Header, Sider, Content } = Layout;

const menuItems: MenuItem[] = [
  {
    key: 'dashboard',
    label: '仪表盘',
    icon: 'DashboardOutlined',
    path: '/dashboard',
    roles: ['admin', 'manager', 'employee'],
  },
  {
    key: 'employees',
    label: '员工管理',
    icon: 'UserOutlined',
    path: '/employees',
    roles: ['admin', 'manager'],
  },
  {
    key: 'birthdays',
    label: '生日管理',
    icon: 'CalendarOutlined',
    path: '/birthdays',
    roles: ['admin', 'manager', 'employee'],
  },
  {
    key: 'gifts',
    label: '礼品管理',
    icon: 'GiftOutlined',
    path: '/gifts',
    roles: ['admin', 'manager'],
  },
  {
    key: 'orders',
    label: '订单管理',
    icon: 'ShoppingCartOutlined',
    path: '/orders',
    roles: ['admin', 'manager', 'employee'],
  },
  {
    key: 'my-orders',
    label: '我的订单',
    icon: 'ShoppingCartOutlined',
    path: '/my-orders',
    roles: ['employee'],
  },
  {
    key: 'budgets',
    label: '预算管理',
    icon: 'WalletOutlined',
    path: '/budgets',
    roles: ['admin', 'manager'],
  },
  {
    key: 'reports',
    label: '数据报表',
    icon: 'BarChartOutlined',
    path: '/reports',
    roles: ['admin', 'manager'],
  },
];

const iconMap: Record<string, React.ReactNode> = {
  DashboardOutlined: <DashboardOutlined />,
  UserOutlined: <UserOutlined />,
  GiftOutlined: <GiftOutlined />,
  ShoppingCartOutlined: <ShoppingCartOutlined />,
  WalletOutlined: <WalletOutlined />,
  BarChartOutlined: <BarChartOutlined />,
  CalendarOutlined: <CalendarOutlined />,
};

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const { sidebarCollapsed, toggleSidebar, setCurrentPageTitle, setBreadcrumbs } = useAppStore();
  const [selectedKey, setSelectedKey] = useState<string>('');

  useEffect(() => {
    const pathname = location.pathname;
    const currentMenu = menuItems.find((item) => item.path === pathname);
    if (currentMenu) {
      setSelectedKey(currentMenu.key);
      setCurrentPageTitle(currentMenu.label);
      setBreadcrumbs([{ label: '首页', path: '/dashboard' }, { label: currentMenu.label }]);
    }
  }, [location.pathname, setCurrentPageTitle, setBreadcrumbs]);

  const filteredMenuItems = menuItems.filter((item) => {
    if (!item.roles || !user) return true;
    return item.roles.includes(user.role as UserRole);
  });

  const handleMenuClick = ({ key }: { key: string }) => {
    const menuItem = menuItems.find((item) => item.key === key);
    if (menuItem?.path) {
      navigate(menuItem.path);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人中心',
      onClick: () => navigate('/profile'),
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '账户设置',
      onClick: () => navigate('/settings'),
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ];

  return (
    <Layout className="min-h-screen bg-gradient-to-br from-[#FFF8F0] to-[#FFE4C4]">
      <Sider
        trigger={null}
        collapsible
        collapsed={sidebarCollapsed}
        width={240}
        className="bg-white border-r border-orange-100 shadow-sm"
        theme="light"
      >
        <div className="flex items-center justify-center h-16 border-b border-orange-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FF6B35] to-[#FF8C5A] flex items-center justify-center text-white font-bold">
              🎂
            </div>
            {!sidebarCollapsed && (
              <span className="text-lg font-bold bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] bg-clip-text text-transparent">
                生日管理系统
              </span>
            )}
          </div>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          onClick={handleMenuClick}
          className="border-r-0 mt-4"
          items={filteredMenuItems.map((item) => ({
            key: item.key,
            icon: item.icon ? iconMap[item.icon] : undefined,
            label: item.label,
          }))}
        />
      </Sider>
      <Layout>
        <Header className="bg-white/80 backdrop-blur-sm border-b border-orange-100 px-6 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center">
            <button
              onClick={toggleSidebar}
              className="text-gray-600 hover:text-[#FF6B35] transition-colors p-2 rounded-lg hover:bg-orange-50"
            >
              {sidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            </button>
          </div>
          <div className="flex items-center gap-4">
            <Badge count={3} size="small">
              <button className="text-gray-600 hover:text-[#FF6B35] transition-colors p-2 rounded-lg hover:bg-orange-50">
                <BellOutlined className="text-lg" />
              </button>
            </Badge>
            <Dropdown
              menu={{ items: userMenuItems }}
              placement="bottomRight"
              trigger={['click']}
            >
              <Space className="cursor-pointer hover:bg-orange-50 px-3 py-2 rounded-lg transition-colors">
                <Avatar
                  className="bg-gradient-to-br from-[#FF6B35] to-[#FFD700]"
                  size={36}
                >
                  {user?.name ? getInitials(user.name) : <UserOutlined />}
                </Avatar>
                <div className="hidden sm:block">
                  <div className="text-sm font-medium text-gray-800">{user?.name}</div>
                  <div className="text-xs text-gray-500">{getRoleText(user?.role || 'employee')}</div>
                </div>
              </Space>
            </Dropdown>
          </div>
        </Header>
        <Content className="p-6">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
