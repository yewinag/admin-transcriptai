import { Alert, Rate, Table, Tag, Typography } from 'antd'
import type { TableProps } from 'antd'
import { useReviews } from '../api/adminQueries'
import type { Review } from '../types/review'

const viewerLabel = (viewer: Review['viewer']) =>
  viewer.kind === 'registered' ? viewer.email : `Guest #${viewer.guestId}`

const columns: TableProps<Review>['columns'] = [
  {
    title: 'Reviewer',
    dataIndex: 'viewer',
    key: 'viewer',
    render: (viewer: Review['viewer']) =>
      viewer.kind === 'registered' ? viewer.email : <Tag>{viewerLabel(viewer)}</Tag>,
  },
  { title: 'Rating', dataIndex: 'rating', key: 'rating', render: (rating: number) => <Rate disabled value={rating} /> },
  { title: 'Title', dataIndex: 'title', key: 'title', render: (title: string) => <Typography.Text strong>{title}</Typography.Text> },
  {
    title: 'Review',
    dataIndex: 'description',
    key: 'description',
    render: (text: string) => (
      <Typography.Text ellipsis={{ tooltip: text }} style={{ maxWidth: 360 }}>
        {text}
      </Typography.Text>
    ),
  },
  {
    title: 'Page',
    dataIndex: 'page',
    key: 'page',
    render: (page: Review['page'], review) =>
      page === 'result' && review.youtubeVideoId ? (
        <Typography.Link href={`https://www.youtube.com/watch?v=${review.youtubeVideoId}`} target="_blank" rel="noopener noreferrer">
          Result
        </Typography.Link>
      ) : (
        <Tag>{page === 'contact' ? 'Contact' : 'Result'}</Tag>
      ),
  },
  { title: 'Submitted', dataIndex: 'createdAt', key: 'createdAt', render: (value: string) => new Date(value).toLocaleString() },
]

export default function ReviewsPage() {
  const { data, isPending, isError, error } = useReviews()

  if (isError) return <Alert type="error" message="Failed to load reviews" description={error.message} />

  return (
    <Table<Review>
      rowKey="id"
      columns={columns}
      dataSource={data}
      loading={isPending}
      pagination={false}
    />
  )
}
