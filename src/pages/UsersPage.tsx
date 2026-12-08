import { useEffect, useState } from 'react'
import { Alert, Button, Descriptions, Drawer, Form, Input, Modal, Segmented, Select, Space, Spin, Table, Tag, Typography, message } from 'antd'
import type { TableProps } from 'antd'
import { usePlanHistory, useUpdateUserPlan, useUserDetail, useUsers } from '../api/adminQueries'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { closePlanEditor, openPlanEditor } from '../store/uiSlice'
import type { AccountRow, AccountType, UserPlan } from '../types/user'

const planOptions: { label: string; value: UserPlan }[] = [
  { label: 'Free', value: 'free' },
  { label: 'Pro', value: 'pro' },
]

const typeOptions = [
  { label: 'All', value: 'all' },
  { label: 'Registered', value: 'registered' },
  { label: 'Guest', value: 'guest' },
]

interface PlanFormValues {
  plan: UserPlan
  note?: string
}

const displayName = (row: AccountRow) =>
  row.kind === 'guest' ? `Guest #${row.id}` : (row.name ?? row.email ?? row.id)

function UserDetailDrawer({ userId, onClose, onChangePlan }: { userId: string | null; onClose: () => void; onChangePlan: (id: string) => void }) {
  const detail = useUserDetail(userId)
  const history = usePlanHistory(userId)

  return (
    <Drawer title="User detail" open={userId !== null} onClose={onClose} width={560}>
      {detail.isError && <Alert type="error" message="Failed to load user" description={detail.error.message} />}
      {detail.isPending && userId && <Spin />}
      {detail.data && (
        <>
          <Descriptions column={1} size="small" bordered>
            <Descriptions.Item label="Name">{detail.data.name ?? '-'}</Descriptions.Item>
            <Descriptions.Item label="Email">{detail.data.email}</Descriptions.Item>
            <Descriptions.Item label="Role">{detail.data.role === 'admin' ? 'Super admin' : 'User'}</Descriptions.Item>
            <Descriptions.Item label="Plan">
              <Tag color={detail.data.plan === 'pro' ? 'gold' : 'default'}>{detail.data.plan.toUpperCase()}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Joined">{detail.data.createdAt}</Descriptions.Item>
            <Descriptions.Item label="Last login">{detail.data.lastLoginAt ?? '-'}</Descriptions.Item>
            <Descriptions.Item label="AI calls">{detail.data.aiCallCount}</Descriptions.Item>
            <Descriptions.Item label="AI tokens used">{detail.data.aiTokenTotal.toLocaleString()}</Descriptions.Item>
            <Descriptions.Item label="Last AI call">{detail.data.lastAiCallAt ?? '-'}</Descriptions.Item>
          </Descriptions>
          <Space style={{ margin: '16px 0' }}>
            <Button type="primary" onClick={() => onChangePlan(detail.data.id)}>Change plan</Button>
          </Space>
          <Typography.Title level={5}>Plan history</Typography.Title>
          <Table
            rowKey="id"
            size="small"
            pagination={false}
            loading={history.isPending}
            dataSource={history.data}
            locale={{ emptyText: 'No plan changes yet' }}
            columns={[
              { title: 'When', dataIndex: 'createdAt', key: 'createdAt' },
              { title: 'Change', key: 'change', render: (_, row) => `${row.oldPlan} → ${row.newPlan}` },
              { title: 'By', dataIndex: 'changedBy', key: 'changedBy', render: (v: string | null) => v ?? '-' },
              { title: 'Note', dataIndex: 'note', key: 'note', render: (v: string | null) => v ?? '-' },
            ]}
          />
        </>
      )}
    </Drawer>
  )
}

export default function UsersPage() {
  const [type, setType] = useState<AccountType>('all')
  const [search, setSearch] = useState('')
  const { data, isPending, isError, error } = useUsers(type, search)
  const updatePlan = useUpdateUserPlan()
  const dispatch = useAppDispatch()
  const editingUserId = useAppSelector((state) => state.ui.planEditorUserId)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [form] = Form.useForm<PlanFormValues>()

  const editingUser = data?.find((u) => u.kind === 'registered' && u.id === editingUserId) ?? null

  useEffect(() => {
    if (editingUser?.plan) form.setFieldsValue({ plan: editingUser.plan })
  }, [editingUser, form])

  const savePlan = (values: PlanFormValues) => {
    if (!editingUser) return
    updatePlan.mutate(
      { userId: editingUser.id, plan: values.plan, note: values.note },
      {
        onSuccess: () => {
          message.success(`${displayName(editingUser)} is now on ${values.plan === 'pro' ? 'Pro' : 'Free'}`)
          form.resetFields()
          dispatch(closePlanEditor())
        },
        onError: (err) => message.error(`Failed to update plan: ${err.message}`),
      },
    )
  }

  const columns: TableProps<AccountRow>['columns'] = [
    {
      title: 'Type',
      dataIndex: 'kind',
      key: 'kind',
      render: (kind: AccountRow['kind']) => (kind === 'guest' ? <Tag>Guest</Tag> : <Tag color="blue">Registered</Tag>),
    },
    { title: 'Name', key: 'name', render: (_, row) => displayName(row) },
    { title: 'Email', dataIndex: 'email', key: 'email', render: (v: string | null) => v ?? '-' },
    {
      title: 'Plan',
      dataIndex: 'plan',
      key: 'plan',
      render: (plan: UserPlan | null) =>
        plan ? <Tag color={plan === 'pro' ? 'gold' : 'default'}>{plan.toUpperCase()}</Tag> : '-',
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role: AccountRow['role']) => (role === 'admin' ? 'Super admin' : role === 'user' ? 'User' : '-'),
    },
    { title: 'Joined', dataIndex: 'createdAt', key: 'createdAt' },
    { title: 'Last active', dataIndex: 'lastActiveAt', key: 'lastActiveAt', render: (v: string | null) => v ?? '-' },
    {
      title: 'Action',
      key: 'action',
      render: (_, row) =>
        row.kind === 'registered' ? (
          <Button
            size="small"
            onClick={(event) => {
              event.stopPropagation()
              dispatch(openPlanEditor(row.id))
            }}
          >
            Change plan
          </Button>
        ) : null,
    },
  ]

  if (isError) return <Alert type="error" message="Failed to load users" description={error.message} />

  return (
    <>
      <Space style={{ marginBottom: 16 }} wrap>
        <Segmented options={typeOptions} value={type} onChange={(value) => setType(value as AccountType)} />
        <Input.Search
          placeholder="Search name or email"
          allowClear
          onSearch={setSearch}
          style={{ width: 280 }}
        />
      </Space>

      <Table<AccountRow>
        rowKey={(row) => `${row.kind}-${row.id}`}
        columns={columns}
        dataSource={data}
        loading={isPending}
        pagination={false}
        onRow={(row) =>
          row.kind === 'registered'
            ? { onClick: () => setDetailId(row.id), style: { cursor: 'pointer' } }
            : {}
        }
      />

      <UserDetailDrawer
        userId={detailId}
        onClose={() => setDetailId(null)}
        onChangePlan={(id) => dispatch(openPlanEditor(id))}
      />

      <Modal
        title={editingUser ? `Change plan: ${displayName(editingUser)}` : ''}
        open={editingUser !== null}
        onCancel={() => dispatch(closePlanEditor())}
        onOk={() => form.submit()}
        confirmLoading={updatePlan.isPending}
        okText="Save"
        destroyOnHidden
      >
        <Form<PlanFormValues> form={form} layout="vertical" onFinish={savePlan}>
          <Form.Item name="plan" label="Plan" rules={[{ required: true, message: 'Select a plan' }]}>
            <Select options={planOptions} />
          </Form.Item>
          <Form.Item name="note" label="Note (optional)" rules={[{ max: 255 }]}>
            <Input placeholder="e.g. Trial for partner school" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}
