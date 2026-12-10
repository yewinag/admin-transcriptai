import { Alert, Image, Space, Table, Tag, Typography } from 'antd'
import type { TableProps } from 'antd'
import { useRecentPosts } from '../api/adminQueries'
import type { RecentPost } from '../types/post'

const viewerLabel = (viewer: RecentPost['viewer']) =>
  viewer.kind === 'registered' ? viewer.email : `Guest #${viewer.guestId}`

const columns: TableProps<RecentPost>['columns'] = [
  {
    title: 'Video',
    dataIndex: 'title',
    key: 'video',
    render: (_title: string | null, post) => (
      <Space align="start">
        {post.thumbnailUrl ? (
          <Image src={post.thumbnailUrl} width={96} height={54} preview={false} style={{ objectFit: 'cover' }} alt="" />
        ) : null}
        <div>
          <Typography.Link
            href={`https://www.youtube.com/watch?v=${post.videoId}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {post.title ?? post.videoId}
          </Typography.Link>
          <div>
            <Typography.Text type="secondary">{post.channelName ?? '-'}</Typography.Text>
          </div>
        </div>
      </Space>
    ),
  },
  {
    title: 'Viewer',
    dataIndex: 'viewer',
    key: 'viewer',
    render: (viewer: RecentPost['viewer']) =>
      viewer.kind === 'registered' ? viewer.email : <Tag>{viewerLabel(viewer)}</Tag>,
  },
  { title: 'Last viewed', dataIndex: 'lastViewedAt', key: 'lastViewedAt', render: (value: string) => new Date(value).toLocaleString() },
]

export default function PostsPage() {
  const { data, isPending, isError, error } = useRecentPosts()

  if (isError) return <Alert type="error" message="Failed to load posts" description={error.message} />

  return (
    <Table<RecentPost>
      rowKey={(post) => `${post.videoId}-${viewerLabel(post.viewer)}`}
      columns={columns}
      dataSource={data}
      loading={isPending}
      pagination={false}
    />
  )
}
