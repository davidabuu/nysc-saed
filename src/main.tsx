import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App.tsx'
import './index.css'
import { ApiError } from './lib/api'
import { AuthProvider } from './features/auth/AuthProvider'
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
     retry: (failureCount, error) => {
  const isOurMistake = error instanceof ApiError && error.status >= 400 && error.status < 500
  return !isOurMistake && failureCount < 2
},
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
   <QueryClientProvider client={queryClient}>
  <AuthProvider>
    <App />
  </AuthProvider>
</QueryClientProvider>
  </StrictMode>,
)
