import { useEffect, type ReactNode } from 'react'
import { Button, Result, Spin } from 'antd'
import LoginPage from '../pages/LoginPage'
import { logout, restoreSession } from '../store/authSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

// Client-side gate only. The backend must still check the admin role on every admin request.
export default function RequireAdmin({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch()
  const { status, user } = useAppSelector((state) => state.auth)

  useEffect(() => {
    if (status === 'checking') void dispatch(restoreSession())
  }, [status, dispatch])

  if (status === 'checking') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (status === 'anonymous' || !user) return <LoginPage />

  if (user.role !== 'admin') {
    return (
      <Result
        status="403"
        title="Admin access required"
        subTitle={`${user.email} does not have admin access.`}
        extra={<Button onClick={() => dispatch(logout())}>Log out</Button>}
      />
    )
  }

  return <>{children}</>
}
