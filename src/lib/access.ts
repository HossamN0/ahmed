// مين يقدر يتفرج على إيه — الاشتراك متخزّن في Supabase (جدول subscriptions)
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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

export type MySubscription = {
  status: 'trialing' | 'active' | 'canceled' | 'expired'
  plan: string | null
  endsAt: Date
  cancelAtPeriodEnd: boolean
  live: boolean // شغال دلوقتي
}

// تفاصيل اشتراك الحساب + هل استخدم التجربة المجانية قبل كده
export function useMySubscription(userId: string | undefined) {
  return useQuery({
    queryKey: ['subscription', userId],
    enabled: !!userId,
    queryFn: async () => {
      const [sub, trial] = await Promise.all([
        supabase.from('subscriptions').select('status, plan, current_period_end, cancel_at_period_end').maybeSingle(),
        supabase.from('trial_claims').select('user_id').maybeSingle(),
      ])
      if (sub.error) throw new Error(sub.error.message)
      if (trial.error) throw new Error(trial.error.message)
      const s = sub.data
      const subscription: MySubscription | null = s && {
        status: s.status as MySubscription['status'],
        plan: s.plan,
        endsAt: new Date(s.current_period_end),
        cancelAtPeriodEnd: s.cancel_at_period_end,
        live: ['trialing', 'active'].includes(s.status) && new Date(s.current_period_end) > new Date(),
      }
      return { subscription, trialUsed: !!trial.data }
    },
  })
}

const billingMessages: Record<string, string> = {
  login_required: 'لازم تسجّل بحساب الأول',
  unknown_plan: 'الخطة دي مش موجودة',
  already_subscribed: 'عندك اشتراك شغال بالفعل 🎉',
  trial_used: 'استخدمت التجربة المجانية قبل كده — الدفع الإلكتروني هيتفعّل قريب',
  no_subscription: 'مفيش اشتراك شغال',
}
const billingError = (e: { message: string; hint?: string | null }) => new Error(billingMessages[e.hint ?? ''] ?? 'حصلت مشكلة، جرّب تاني')

function useBillingMutation<V>(fn: (v: V) => PromiseLike<{ error: { message: string; hint?: string | null } | null }>) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (v: V) => {
      const { error } = await fn(v)
      if (error) throw billingError(error)
    },
    onSettled: () => qc.invalidateQueries({ predicate: (q) => ['subscribed', 'subscription', 'scenes'].includes(q.queryKey[0] as string) }),
  })
}

export const useStartTrial = () => useBillingMutation((plan: string) => supabase.rpc('start_trial', { p_plan: plan }))
export const useSetCancel = () => useBillingMutation((cancel: boolean) => supabase.rpc('set_cancel_at_period_end', { p_cancel: cancel }))

export const formatDate = (d: Date) => d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })
