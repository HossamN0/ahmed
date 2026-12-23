import { Link } from 'react-router-dom'
import { m as motion } from 'motion/react'
import type { Plan } from '../../api/types'
import { useAccount } from '../../lib/auth'
import { formatDate, useMySubscription, useSetCancel } from '../../lib/access'

// كارت "اشتراكك" مع زرار الإلغاء / الرجوع عن الإلغاء
export default function SubscriptionStatus({ plans, className = '' }: { plans: Plan[]; className?: string }) {
  const { account } = useAccount()
  const { data } = useMySubscription(account?.id)
  const cancel = useSetCancel()
  const s = data?.subscription
  if (!s?.live) return null
  const plan = plans.find((p) => p.slug === s.plan)
  const trial = s.status === 'trialing'
  return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} role="status" className={`glass-gold rounded-[2rem] p-5 text-center sm:p-7 ${className}`}>
      <p className="text-4xl">{trial ? '🎁' : '👑'}</p>
      <h2 className="text-glow mt-1 text-3xl font-extrabold">{trial ? 'التجربة المجانية شغالة' : 'اشتراكك شغال'}</h2>
      <p className="mt-1 text-lg text-gold-100">
        {plan?.fullTitle} — {s.cancelAtPeriodEnd ? 'هتنتهي' : trial ? 'التجربة لحد' : 'بيتجدد'} يوم <b>{formatDate(s.endsAt)}</b>
      </p>
      {s.cancelAtPeriodEnd && <p className="mt-1 text-sm font-bold text-rose-200">لغيت التجديد — هتفضل تستمتع بكل حاجة لحد التاريخ ده</p>}
      {cancel.error && <p className="mt-2 font-bold text-rose-300">{cancel.error.message}</p>}
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        <Link to="/stories" className="btn-gold rounded-full px-6 py-2 text-lg font-extrabold">
          يلا نتفرج ✨
        </Link>
        <button
          onClick={() => cancel.mutate(!s.cancelAtPeriodEnd)}
          disabled={cancel.isPending}
          className="rounded-full border border-gold-400/60 px-5 py-2 text-lg font-bold text-gold-200 transition hover:bg-white/5 disabled:opacity-60"
        >
          {cancel.isPending ? 'لحظة…' : s.cancelAtPeriodEnd ? 'ارجع عن الإلغاء' : 'إلغاء التجديد'}
        </button>
      </div>
    </motion.div>
  )
}
