import { useState } from 'react'
import { Alert, Drawer, Spin, Table, Tag, Typography } from 'antd'
import type { TableProps } from 'antd'
import { LikeOutlined, DislikeOutlined } from '@ant-design/icons'
import { useSupportConversation, useSupportConversations } from '../api/adminQueries'
import type { SupportConversationSummary } from '../types/support'

/** The customer's thumbs vote as a tag: green for satisfied, red for dissatisfied, grey when not rated. */
function SatisfactionTag({ value }: { value: SupportConversationSummary['satisfaction'] }) {
  if (value === 'satisfied') return <Tag color="green" icon={<LikeOutlined />}>Satisfied</Tag>
  if (value === 'dissatisfied') return <Tag color="red" icon={<DislikeOutlined />}>Dissatisfied</Tag>
  return <Tag>Not rated</Tag>
}

const columns: TableProps<SupportConversationSummary>['columns'] = [
  { title: 'Customer', dataIndex: 'customer', key: 'customer' },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
    render: (status: SupportConversationSummary['status']) =>
      status === 'open' ? <Tag color="green">Open</Tag> : <Tag>Ended</Tag>,
  },
  {
    title: 'Satisfaction',
    dataIndex: 'satisfaction',
    key: 'satisfaction',
    render: (value: SupportConversationSummary['satisfaction']) => <SatisfactionTag value={value} />,
  },
  { title: 'Messages', dataIndex: 'messageCount', key: 'messageCount', align: 'right' },
  {
    title: 'First question',
    dataIndex: 'firstMessage',
    key: 'firstMessage',
    render: (text: string | null) =>
      text ? <Typography.Text ellipsis={{ tooltip: text }} style={{ maxWidth: 360 }}>{text}</Typography.Text> : '-',
  },
  { title: 'Started', dataIndex: 'createdAt', key: 'createdAt' },
  { title: 'Last activity', dataIndex: 'lastMessageAt', key: 'lastMessageAt' },
]

function ConversationDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { data, isPending, isError, error } = useSupportConversation(id)

  return (
    <Drawer title={data?.customer ?? 'Conversation'} open={id !== null} onClose={onClose} width={560}>
      {isError && <Alert type="error" message="Failed to load conversation" description={error.message} />}
      {!isError && (isPending || !data) && <Spin />}
      {data && (
        <>
          <Typography.Paragraph type="secondary">
            {data.status === 'open' ? 'Open' : 'Ended'} · {data.messageCount} messages · last activity {data.lastMessageAt}
          </Typography.Paragraph>
          <Typography.Paragraph>
            Satisfaction: <SatisfactionTag value={data.satisfaction} />
          </Typography.Paragraph>
          {data.messages.map((message) => (
            <div key={message.id} style={{ marginBottom: 12 }}>
              <Tag color={message.role === 'customer' ? 'blue' : 'purple'}>
                {message.role === 'customer' ? 'Customer' : 'Agent'}
              </Tag>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>{message.createdAt}</Typography.Text>
              <Typography.Paragraph style={{ whiteSpace: 'pre-wrap', marginTop: 4 }}>{message.content}</Typography.Paragraph>
            </div>
          ))}
        </>
      )}
    </Drawer>
  )
}

export default function SupportChatsPage() {
  const { data, isPending, isError, error } = useSupportConversations()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  if (isError) return <Alert type="error" message="Failed to load support chats" description={error.message} />

  return (
    <>
      <Table<SupportConversationSummary>
        rowKey="id"
        columns={columns}
        dataSource={data}
        loading={isPending}
        pagination={false}
        onRow={(row) => ({ onClick: () => setSelectedId(row.id), style: { cursor: 'pointer' } })}
      />
      <ConversationDrawer id={selectedId} onClose={() => setSelectedId(null)} />
    </>
  )
}
