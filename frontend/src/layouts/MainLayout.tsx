import React from 'react';
import { Layout, Menu, Dropdown, Avatar } from 'antd';
import {
  DashboardOutlined,
  FileSearchOutlined,
  AuditOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

const { Header, Sider, Content } = Layout;

const MainLayout: React.FC = () => {
  const nav = useNavigate();
  const loc = useLocation();

  const username = localStorage.getItem('username') || '演示用户';

  const selectedKey = (() => {
    if (loc.pathname.startsWith('/dashboard')) return 'dashboard';
    if (loc.pathname.startsWith('/cases')) return 'cases';
    if (loc.pathname.startsWith('/workbench')) return 'workbench';
    if (loc.pathname.startsWith('/report')) return 'report';
    return 'dashboard';
  })();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    nav('/login', { replace: true });
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header className="app-header">
        <div className="brand">
          <span className="bar" />
          审讯辅助智能体平台 · Demo
        </div>
        <Dropdown
          menu={{
            items: [
              { key: 'logout', label: '退出登录', icon: <LogoutOutlined />, onClick: handleLogout },
            ],
          }}
        >
          <div style={{ cursor: 'pointer', color: '#9db0ce', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Avatar size="small" icon={<UserOutlined />} />
            <span>{username}</span>
          </div>
        </Dropdown>
      </Header>
      <Layout>
        <Sider className="app-sider" width={200} theme="dark">
          <Menu
            mode="inline"
            theme="dark"
            selectedKeys={[selectedKey]}
            style={{ background: 'transparent', borderRight: 0, paddingTop: 12 }}
            items={[
              { key: 'dashboard', icon: <DashboardOutlined />, label: '驾驶舱', onClick: () => nav('/dashboard') },
              { key: 'cases', icon: <FileSearchOutlined />, label: '案件管理', onClick: () => nav('/cases') },
              {
                key: 'workbench',
                icon: <AuditOutlined />,
                label: '审讯工作台',
                onClick: () => nav('/cases'),
              },
            ]}
          />
        </Sider>
        <Content className="app-content">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
