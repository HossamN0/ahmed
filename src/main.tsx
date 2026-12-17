import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import App from './App'
import { prefetchPages } from './lib/prefetch'
import { ensureSession, supabaseConfigured } from './lib/supabase'
import { startAuth } from './lib/auth'

// المحتوى مش بيتغيّر كل ثانية: بنحتفظ بيه ٥ دقايق قبل ما نجيبه تاني
const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 5 * 60_000, retry: 2, refetchOnWindowFocus: false } },
})

startAuth(queryClient)
if (supabaseConfigured) ensureSession()
else console.error('Supabase مش متظبط: حط VITE_SUPABASE_URL و VITE_SUPABASE_PUBLISHABLE_KEY في .env.local')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)

if (document.readyState === 'complete') prefetchPages()
else addEventListener('load', prefetchPages, { once: true })
