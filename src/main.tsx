import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { QueryClientProvider } from '@tanstack/react-query'
import { ConfigProvider } from 'antd'
import './index.css'
import App from './App.tsx'
import { queryClient } from './lib/queryClient'
import { store } from './store/store'

async function enableMocking() {
  // Mock API is on by default in dev. Set VITE_USE_MOCKS=false to call the real backend.
  if (!import.meta.env.DEV || import.meta.env.VITE_USE_MOCKS === 'false') return
  const { worker } = await import('./mocks/browser')
  await worker.start({ onUnhandledFrame: 'bypass' })
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <ConfigProvider theme={{ token: { colorPrimary: '#1677ff' } }}>
            <App />
          </ConfigProvider>
        </QueryClientProvider>
      </Provider>
    </StrictMode>,
  )
})
