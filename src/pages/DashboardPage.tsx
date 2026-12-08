import { useState } from 'react'
import { Alert, Card, Col, Row, Select, Space, Spin, Statistic } from 'antd'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useAnalytics } from '../api/adminQueries'

const rangeOptions = [
  { label: 'Last 7 days', value: 7 },
  { label: 'Last 30 days', value: 30 },
  { label: 'Last 90 days', value: 90 },
]

const PLAN_COLORS = { Free: '#8c8c8c', Pro: '#faad14' }
const shortDate = (date: string) => date.slice(5)

export default function DashboardPage() {
  const [days, setDays] = useState(30)
  const { data, isPending, isError, error } = useAnalytics(days)

  if (isError) return <Alert type="error" message="Failed to load dashboard" description={error.message} />
  if (isPending || !data) return <Spin />

  const planData = [
    { name: 'Free', value: data.totals.freeUsers },
    { name: 'Pro', value: data.totals.proUsers },
  ]

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Space>
        <span>Range:</span>
        <Select value={days} options={rangeOptions} onChange={setDays} style={{ width: 160 }} />
      </Space>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Total users" value={data.totals.users} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Free users" value={data.totals.freeUsers} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Pro users" value={data.totals.proUsers} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card title="New users and support chats per day">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={data.daily}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tickFormatter={shortDate} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="newUsers" name="New users" stroke="#1677ff" dot={false} />
                <Line type="monotone" dataKey="supportChats" name="Support chats" stroke="#52c41a" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="Plan split">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={planData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} label>
                  {planData.map((entry) => (
                    <Cell key={entry.name} fill={PLAN_COLORS[entry.name as keyof typeof PLAN_COLORS]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card title="AI calls per day">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.daily}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tickFormatter={shortDate} />
                <YAxis allowDecimals={false} />
                <Tooltip formatter={(value, name) => (name === 'Tokens' ? Number(value).toLocaleString() : value)} />
                <Legend />
                <Bar dataKey="aiCalls" name="AI calls" fill="#722ed1" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="AI calls by feature">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.aiByFeature} layout="vertical" margin={{ left: 24 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" allowDecimals={false} />
                <YAxis type="category" dataKey="feature" width={120} />
                <Tooltip />
                <Bar dataKey="calls" name="Calls" fill="#13c2c2" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>
    </Space>
  )
}
