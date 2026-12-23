import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { m as motion } from 'motion/react'
import PageHero from '../../components/PageHero'
import { fadeUp } from '../../components/fx/fadeUp'
import { Async } from '../../components/QueryState'
import SubscriptionStatus from '../../components/billing/SubscriptionStatus'
import { usePlans, useSiteBlock } from '../../api/queries'
import type { Plan, SiteBlocks } from '../../api/types'
import { useAccount, withNext } from '../../lib/auth'
import { useMySubscription } from '../../lib/access'
import { pop } from '../../lib/sound'
import { ar } from '../../lib/storyFormat'

const decor = ['♪', '★', '♫', '✦', '♪']

export default function PlansPage() {
  const block = useSiteBlock('subscribe')
  const plans = usePlans()
  const data = block.data && plans.data ? { block: block.data, plans: plans.data } : undefined
  return (
    <Async data={data} isLoading={block.isLoading || plans.isLoading} error={block.error ?? plans.error} refetch={() => (block.refetch(), plans.refetch())}>
      {(d) => <PlansView {...d} />}
    </Async>
  )
}

function PlansView({ block, plans }: { block: SiteBlocks['subscribe']; plans: Plan[] }) {
  const { account } = useAccount()
  const mine = useMySubscription(account?.id)
  const live = mine.data?.subscription?.live
  const [picked, setPicked] = useState(() => (plans.find((p) => p.highlighted) ?? plans[0]).slug)
  const navigate = useNavigate()
  const checkout = `/checkout?plan=${picked}`

  return (
    <div className="mx-auto max-w-3xl pb-6">
      <PageHero title={block.plans.title} subtitle={block.plans.subtitle} decor={decor} />

      {live && <SubscriptionStatus className="mt-8" plans={plans} />}

      <div className="mt-12 grid grid-cols-2 items-start gap-3 sm:gap-6" role="radiogroup" aria-label="الخطط">
        {plans.map((p, i) => (
          <PlanCard key={p.slug} plan={p} index={i} selected={picked === p.slug} onPick={() => (pop(), setPicked(p.slug))} />
        ))}
      </div>

      <motion.ul {...fadeUp(0.5)} className="glass-gold mt-8 divide-y divide-gold-400/20 rounded-[2rem] px-5 py-2 sm:px-8">
        {block.features.map((f, i) => (
          <motion.li key={f.label} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 + i * 0.08 }} className="flex items-center gap-3 py-3.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-b from-green-400 to-emerald-700 text-lg font-extrabold shadow-[inset_0_2px_0_rgb(255_255_255/.4)]">✓</span>
            <span className="flex-1 text-lg font-bold sm:text-xl">{f.label}</span>
            <motion.span whileHover={{ scale: 1.3, rotate: 10 }} className="text-3xl">
              {f.icon}
            </motion.span>
          </motion.li>
        ))}
      </motion.ul>

      <div className="mt-8 flex items-center gap-3 text-gold-300" aria-hidden>
        <span className="h-px flex-1 bg-gradient-to-l from-gold-400/70 to-transparent" />✦<span className="text-lg font-bold text-gold-100">طرق الدفع المتاحة</span>✦
        <span className="h-px flex-1 bg-gradient-to-r from-gold-400/70 to-transparent" />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-4">
        {block.methods.map((m) => (
          <div key={m.key} className="flex items-center justify-center gap-1 whitespace-nowrap rounded-full bg-white px-1.5 py-2.5 text-[12px] font-extrabold sm:gap-2 sm:px-2 text-night-900 shadow-[0_6px_16px_rgb(0_0_0/.35)] sm:text-lg">
            <span className="text-lg sm:text-2xl">{m.icon}</span>
            {m.label}
          </div>
        ))}
      </div>

      {!live && (
        <motion.button
          {...fadeUp(0.3)}
          whileHover={{ scale: 1.03, y: -2 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => navigate(account ? checkout : withNext('/register', checkout))}
          className="btn-gold relative mx-auto mt-8 flex w-full max-w-xl items-center justify-center rounded-full py-4 text-2xl font-extrabold shadow-[0_0_30px_rgb(255_201_40/.55),inset_0_2px_0_rgb(255_255_255/.5),0_6px_0_var(--color-gold-600)]"
        >
          <span aria-hidden className="absolute start-6 text-xl">★❯❯</span>
          {block.cta}
        </motion.button>
      )}
      <p className="mt-3 text-center text-lg text-lilac">⏰ {block.cancel_note}</p>
      {!account && !live && (
        <p className="mt-1 text-center text-base text-gold-100">
          عندك حساب؟{' '}
          <Link to={withNext('/login', checkout)} className="font-extrabold text-gold-300 underline underline-offset-4">
            سجّل الدخول
          </Link>
        </p>
      )}
    </div>
  )
}

function PlanCard({ plan: p, index, selected, onPick }: { plan: Plan; index: number; selected: boolean; onPick: () => void }) {
  const gold = p.highlighted
  return (
    <motion.button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onPick}
      initial={{ opacity: 0, y: 60, rotateY: index % 2 ? 25 : -25 }}
      animate={{ opacity: 1, y: gold ? -14 : 0, rotateY: 0, scale: selected ? 1 : 0.95 }}
      whileHover={{ y: gold ? -22 : -8, rotateX: 6 }}
      transition={{ type: 'spring', stiffness: 120, damping: 14, delay: 0.2 + index * 0.12 }}
      style={{ transformPerspective: 900 }}
      className={`relative flex flex-col items-center rounded-[2rem] px-2 pb-5 pt-8 text-center transition-shadow sm:px-5 ${
        gold
          ? 'bg-gradient-to-b from-gold-200 via-gold-400 to-gold-500 text-night-900 shadow-[0_0_40px_rgb(255_201_40/.6),inset_0_3px_0_rgb(255_255_255/.6)]'
          : 'glass-gold text-white'
      } ${selected ? 'ring-4 ring-white/80' : 'opacity-90'}`}
    >
      {p.badge && (
        <motion.span
          animate={{ rotate: [-3, 3, -3] }}
          transition={{ duration: 2.4, repeat: Infinity }}
          className="absolute -top-5 rounded-xl bg-gradient-to-l from-fuchsia-500 via-rose-500 to-orange-400 px-4 py-1 text-base font-extrabold text-white shadow-[0_6px_14px_rgb(0_0_0/.35)] sm:text-xl"
        >
          ★ {p.badge}
        </motion.span>
      )}
      <span className={`grid h-14 w-14 place-items-center rounded-full text-3xl sm:h-20 sm:w-20 sm:text-5xl ${gold ? 'bg-gold-300 shadow-[inset_0_-4px_0_rgb(0_0_0/.12),0_4px_12px_rgb(0_0_0/.2)]' : 'bg-gradient-to-b from-violet-400 to-violet-700'}`}>
        {p.icon}
      </span>
      <span className="mt-2 text-2xl font-extrabold sm:text-3xl">{p.title}</span>
      <span className="mt-1 flex items-baseline gap-1">
        <span className={`text-5xl font-extrabold leading-none sm:text-7xl ${gold ? '' : 'text-glow'}`}>{ar(p.price)}</span>
        <span className="text-lg font-bold sm:text-2xl">{p.currency === 'جنيه' ? 'جنيها' : p.currency}</span>
      </span>
      <span className="text-base font-bold opacity-80">/ {p.periodLabel}</span>
      {p.equivalent && <span className="mt-3 whitespace-nowrap rounded-full bg-night-900 px-2.5 py-1.5 text-[12px] font-extrabold text-gold-200 sm:px-3 sm:text-lg">📈 {p.equivalent}</span>}
      {p.note && <span className="mt-3 w-full border-t border-dashed border-gold-400/40 pt-3 text-sm font-bold text-lilac sm:text-base">📅 {p.note}</span>}
      {p.tagline && <span className="mt-2 text-sm font-bold sm:text-base">♥ {p.tagline}</span>}
    </motion.button>
  )
}
