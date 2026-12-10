import { Button, Layout, Menu, Space, Typography } from 'antd'
import { CustomerServiceOutlined, DashboardOutlined, FileTextOutlined, LogoutOutlined, RobotOutlined, StarOutlined, TeamOutlined } from '@ant-design/icons'
import RequireAdmin from './components/RequireAdmin'
import DashboardPage from './pages/DashboardPage'
import UsersPage from './pages/UsersPage'
import AiUsagePage from './pages/AiUsagePage'
import PostsPage from './pages/PostsPage'
import ReviewsPage from './pages/ReviewsPage'
import SupportChatsPage from './pages/SupportChatsPage'
import { useAppDispatch, useAppSelector } from './store/hooks'
import { logout } from './store/authSlice'
import { setActivePage, type PageKey } from './store/uiSlice'

const { Header, Sider, Content } = Layout

const menuItems = [
  { key: 'dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: 'users', icon: <TeamOutlined />, label: 'Users' },
  { key: 'ai-usage', icon: <RobotOutlined />, label: 'AI Usage' },
  { key: 'posts', icon: <FileTextOutlined />, label: 'Posts' },
  { key: 'reviews', icon: <StarOutlined />, label: 'Reviews' },
  { key: 'support-chats', icon: <CustomerServiceOutlined />, label: 'Support Chats' },
]

const pageTitles: Record<PageKey, string> = {
  dashboard: 'Dashboard',
  users: 'Users',
  'ai-usage': 'AI Usage',
  posts: 'Posts',
  reviews: 'Reviews',
  'support-chats': 'Support Chats',
}

function renderPage(key: PageKey) {
  switch (key) {
    case 'dashboard':
      return <DashboardPage />
    case 'users':
      return <UsersPage />
    case 'ai-usage':
      return <AiUsagePage />
    case 'posts':
      return <PostsPage />
    case 'reviews':
      return <ReviewsPage />
    case 'support-chats':
      return <SupportChatsPage />
  }
}

function AdminShell() {
  const page = useAppSelector((state) => state.ui.activePage)
  const email = useAppSelector((state) => state.auth.user?.email)
  const dispatch = useAppDispatch()

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider breakpoint="lg" collapsedWidth={0} theme="dark">
        <div style={{ color: '#fff', padding: 16, fontWeight: 600, fontSize: 16 }}>TranscriptAI Admin</div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[page]}
          items={menuItems}
          onClick={({ key }) => dispatch(setActivePage(key as PageKey))}
        />
      </Sider>
      <Layout>
        <Header
          style={{ background: '#fff', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Typography.Title level={4} style={{ margin: 0 }}>
            {pageTitles[page]}
          </Typography.Title>
          <Space>
            <Typography.Text type="secondary">{email}</Typography.Text>
            <Button icon={<LogoutOutlined />} onClick={() => dispatch(logout())}>
              Log out
            </Button>
          </Space>
        </Header>
        <Content style={{ padding: 24 }}>{renderPage(page)}</Content>
      </Layout>
    </Layout>
  )
}

function App() {
  return (
    <RequireAdmin>
      <AdminShell />
    </RequireAdmin>
  )
}

export default App
