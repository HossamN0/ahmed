// مين يقدر يتفرج على إيه — الاشتراك متخزّن في Supabase (جدول subscriptions) وبيتملى من الدفع
import { useQuery } from '@tanstack/react-query'
import { ensureSession, supabase } from './supabase'

async function fetchSubscribed() {
  if (!(await ensureSession())) return false
  const { data, error } = await supabase.rpc('is_subscriber')
  if (error) throw new Error(error.message)
  return Boolean(data)
}

export function useSubscription() {
  const { data } = useQuery({ queryKey: ['subscribed'], queryFn: fetchSubscribed, staleTime: 60_000 })
  return { subscribed: data ?? false }
}

export const canWatch = (item: { free: boolean }, subscribed: boolean) => item.free || subscribed
