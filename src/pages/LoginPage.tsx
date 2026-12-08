import { useState } from 'react'
import { Button, Card, Form, Input, Typography, message } from 'antd'
import { useAppDispatch } from '../store/hooks'
import { login } from '../store/authSlice'

interface LoginFormValues {
  email: string
  password: string
}

export default function LoginPage() {
  const dispatch = useAppDispatch()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const onFinish = async (values: LoginFormValues) => {
    setIsSubmitting(true)
    try {
      await dispatch(login(values)).unwrap()
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5' }}>
      <Card style={{ width: 360 }}>
        <Typography.Title level={4} style={{ textAlign: 'center' }}>
          TranscriptAI Admin
        </Typography.Title>
        <Form<LoginFormValues> layout="vertical" onFinish={onFinish}>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input autoComplete="username" />
          </Form.Item>
          <Form.Item name="password" label="Password" rules={[{ required: true }]}>
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={isSubmitting}>
            Log in
          </Button>
        </Form>
      </Card>
    </div>
  )
}
