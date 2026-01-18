import React, { useEffect, useState } from 'react';
import { Layout, Menu, Button, Dropdown, Input, Avatar } from 'antd';
import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { UserOutlined, LogoutOutlined, TeamOutlined, CheckSquareOutlined, SearchOutlined, BellOutlined, QuestionCircleOutlined, PlusOutlined, StarOutlined, ClockCircleOutlined, AppstoreOutlined } from '@ant-design/icons';

const { Header, Content, Sider } = Layout;

const MainLayout: React.FC = () => {
  const { user, logout, checkAuth } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
      checkAuth();
  }, [checkAuth]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    {
      key: 'my_responsible',
      icon: <UserOutlined />,
      label: <Link to="/?filter=assigned">我负责的</Link>,
    },
    {
      key: 'follow',
      icon: <StarOutlined />,
      label: <Link to="/?filter=followed">关注</Link>,
    },
    {
      type: 'group',
      label: '快速存取',
      children: [
        { key: 'all_tasks', label: <Link to="/?filter=all">全部任务</Link> },
        { key: 'created_by_me', label: <Link to="/?filter=created">我建立的</Link> },
        { key: 'assigned_by_me', label: <Link to="/?filter=assigned">我分配的</Link> }, // Note: Backend needs support or reuse assigned
        { key: 'completed', label: <Link to="/?filter=done">已完成</Link> },
      ]
    },
    {
      type: 'group',
      label: '协作清单',
      children: [
          {
            key: 'teams',
            icon: <TeamOutlined />,
            label: <Link to="/teams">团队</Link>,
          },
      ]
    }
  ];

  const userMenu = {
      items: [
          { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: handleLogout }
      ]
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 16px', background: '#2b2f3e', height: '48px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
           <div style={{ color: 'white', fontSize: '18px', fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
               <AppstoreOutlined style={{ marginRight: 8 }} />
           </div>
        </div>

        <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
            <Input 
                prefix={<SearchOutlined style={{ color: 'rgba(255,255,255,0.5)' }} />} 
                placeholder="搜索 (Ctrl+K)" 
                style={{ width: '400px', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white' }}
                className="header-search"
            />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
             <PlusOutlined style={{ color: 'white', fontSize: '16px', cursor: 'pointer' }} />
             <QuestionCircleOutlined style={{ color: 'white', fontSize: '16px', cursor: 'pointer' }} />
             <BellOutlined style={{ color: 'white', fontSize: '16px', cursor: 'pointer' }} />
             {user && (
                 <Dropdown menu={userMenu}>
                     <Avatar style={{ backgroundColor: '#1890ff', cursor: 'pointer' }} icon={<UserOutlined />} src={user.avatar} size="small">
                         {user.username[0].toUpperCase()}
                     </Avatar>
                 </Dropdown>
             )}
        </div>
      </Header>
      <Layout>
        <Sider width={240} style={{ background: '#f5f5f5', borderRight: '1px solid #e8e8e8' }}>
            <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 'bold', fontSize: '16px' }}>任务</span>
                <Button type="text" size="small" icon={<PlusOutlined />} />
            </div>
          <Menu
            mode="inline"
            defaultSelectedKeys={['my_responsible']}
            style={{ height: 'calc(100% - 50px)', borderRight: 0, background: '#f5f5f5' }}
            items={menuItems}
          />
        </Sider>
        <Layout style={{ background: '#fff' }}>
          <Content
            style={{
              padding: 0,
              margin: 0,
              minHeight: 280,
              background: '#fff',
            }}
          >
            <Outlet />
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
