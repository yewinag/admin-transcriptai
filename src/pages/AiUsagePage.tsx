import { useState } from 'react'
import { Alert, Descriptions, Drawer, Spin, Table, Tag } from 'antd'
import type { TableProps } from 'antd'
import { useAiUsage, useAiUsageDetail } from '../api/adminQueries'
import type { AiUsageRecord } from '../types/aiUsage'

const columns: TableProps<AiUsageRecord>['columns'] = [
  { title: 'User', dataIndex: 'userEmail', key: 'userEmail', render: (email: string | null) => email ?? 'Guest' },
  { title: 'Feature', dataIndex: 'feature', key: 'feature' },
  { title: 'Model', dataIndex: 'model', key: 'model' },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
    render: (status: AiUsageRecord['status']) => (
      <Tag color={status === 'succeeded' ? 'green' : status === 'failed' ? 'red' : 'default'}>{status}</Tag>
    ),
  },
  {
    title: 'Tokens',
    key: 'tokens',
    align: 'right',
    render: (_, row) => (row.inputTokens ?? 0) + (row.outputTokens ?? 0),
  },
  { title: 'Time', dataIndex: 'createdAt', key: 'createdAt' },
]

function AiCallDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { data, isPending, isError, error } = useAiUsageDetail(id)

  return (
    <Drawer title="AI call detail" open={id !== null} onClose={onClose} width={560}>
      {isError && <Alert type="error" message="Failed to load AI call" description={error.message} />}
      {!isError && (isPending || !data) && id && <Spin />}
      {data && (
        <Descriptions column={1} size="small" bordered>
          <Descriptions.Item label="ID">{data.id}</Descriptions.Item>
          <Descriptions.Item label="User">{data.userEmail ?? 'Guest'}</Descriptions.Item>
          <Descriptions.Item label="Video ID">{data.videoId ?? '-'}</Descriptions.Item>
          <Descriptions.Item label="Feature">{data.feature}</Descriptions.Item>
          <Descriptions.Item label="Output language">{data.outputLanguage}</Descriptions.Item>
          <Descriptions.Item label="Provider">{data.provider}</Descriptions.Item>
          <Descriptions.Item label="Model">{data.model}</Descriptions.Item>
          <Descriptions.Item label="Status">{data.status}</Descriptions.Item>
          <Descriptions.Item label="Error code">{data.errorCode ?? '-'}</Descriptions.Item>
          <Descriptions.Item label="Input tokens">{data.inputTokens ?? '-'}</Descriptions.Item>
          <Descriptions.Item label="Output tokens">{data.outputTokens ?? '-'}</Descriptions.Item>
          <Descriptions.Item label="Duration">{data.durationMs != null ? `${data.durationMs} ms` : '-'}</Descriptions.Item>
          <Descriptions.Item label="Time">{data.createdAt}</Descriptions.Item>
        </Descriptions>
      )}
    </Drawer>
  )
}

export default function AiUsagePage() {
  const { data, isPending, isError, error } = useAiUsage()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  if (isError) return <Alert type="error" message="Failed to load AI usage" description={error.message} />

  return (
    <>
      <Table<AiUsageRecord>
        rowKey="id"
        columns={columns}
        dataSource={data}
        loading={isPending}
        pagination={false}
        onRow={(row) => ({ onClick: () => setSelectedId(row.id), style: { cursor: 'pointer' } })}
      />
      <AiCallDrawer id={selectedId} onClose={() => setSelectedId(null)} />
    </>
  )
}
