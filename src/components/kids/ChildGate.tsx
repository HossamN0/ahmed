// الحساب الحقيقي لازم يختار طفل قبل ما يلعب (علشان النجوم تتسجل باسمه)
// صفحات الحساب والاشتراك والصفحات القانونية مفتوحة من غير اختيار
import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAccount } from '../../lib/auth'
import { useActiveChildId, useMyChildren } from '../../lib/children'
import { PageLoading } from '../QueryState'

const open = ['/kids', '/parent', '/school', '/account', '/login', '/register', '/forgot-password', '/reset-password', '/subscribe', '/checkout', '/terms', '/privacy', '/refund', '/support', '/worksheets', '/parents', '/i']

export default function ChildGate({ children }: { children: ReactNode }) {
  const { account } = useAccount()
  const kids = useMyChildren(account?.id)
  const activeId = useActiveChildId()
  const { pathname, search } = useLocation()
  const free = open.some((p) => pathname === p || pathname.startsWith(p + '/'))
  const list = kids.data?.children
  if (account && !free && kids.isPending && !activeId) return <PageLoading />
  if (account && list && !free && !list.some((c) => c.id === activeId)) {
    return <Navigate to={`/kids?next=${encodeURIComponent(pathname + search)}`} replace />
  }
  return children
}
