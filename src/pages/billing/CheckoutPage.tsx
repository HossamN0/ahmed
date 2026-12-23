import { useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import PageHero from '../../components/PageHero'
import Celebrate from '../../components/fx/Celebrate'
import { fadeUp } from '../../components/fx/fadeUp'
import { Async, PageLoading } from '../../components/QueryState'
import SubscriptionStatus from '../../components/billing/SubscriptionStatus'
import { usePlans, useSiteBlock } from '../../api/queries'
import type { Plan, SiteBlocks } from '../../api/types'
import { useAccount, withNext } from '../../lib/auth'
import { isUnlocked, unlockParent, useSettings } from '../../lib/settings'
import PinPad from '../../components/kids/PinPad'
import { formatDate, useMySubscription, useStartTrial } from '../../lib/access'
import { pop } from '../../lib/sound'
import { ar } from '../../lib/storyFormat'

const decor = ['♪', '★', '♫', '✦']

export default function CheckoutPage() {
  const { account, ready } = useAccount()
  const { pathname, search } = useLocation()
  const block = useSiteBlock('subscribe')
  const plans = usePlans()
  const settings = useSettings(account?.id)
  const sb = useSiteBlock('settings').data
  const [open, setOpen] = useState(isUnlocked)
  if (!ready) return <PageLoading />
  // لازم حساب حقيقي، فبنودّيه يسجّل ويرجع هنا
  if (!account) return <Navigate to={withNext('/register', pathname + search)} replace />
  if (settings.isPending || !sb) return <PageLoading />
  // ولي الأمر مفعّل "الرقم السري قبل أي دفع"
  if (settings.data?.has_pin && settings.data.pin_for_payment && !open)
    return (
      <div className="glass-gold mx-auto mt-10 max-w-md rounded-[2rem] p-6">
        <PinPad b={sb} hasPin onOk={() => (unlockParent(), setOpen(true))} />
      </div>
    )
  const data = block.data && plans.data ? { block: block.data, plans: plans.data } : undefined
  return (
    <Async data={data} isLoading={block.isLoading || plans.isLoading} error={block.error ?? plans.error} refetch={() => (block.refetch(), plans.refetch())}>
      {(d) => <CheckoutView {...d} userId={account.id} />}
    </Async>
  )
}

function CheckoutView({ block, plans, userId }: { block: SiteBlocks['subscribe']; plans: Plan[]; userId: string }) {
  const [params] = useSearchParams()
  const plan = plans.find((p) => p.slug === params.get('plan')) ?? plans.find((p) => p.highlighted) ?? plans[0]
  const mine = useMySubscription(userId)
  const start = useStartTrial()
  const [method, setMethod] = useState(block.methods[0]?.key)
  const [started, setStarted] = useState(false)
  const sub = mine.data?.subscription
  const trialUsed = mine.data?.trialUsed

  if (mine.isLoading) return <PageLoading />

  const go = () =>
    start.mutate(plan.slug, {
      onSuccess: () => {
        pop()
        setStarted(true)
      },
    })

  return (
    <div className="mx-auto max-w-2xl pb-6">
      <PageHero title={block.checkout.title} subtitle={block.checkout.subtitle} decor={decor} />
      <Celebrate show={started} title="التجربة بدأت!" sub="كل القصص والدروس مفتوحة دلوقتي" />

      {sub?.live ? (
        <>
          <SubscriptionStatus className="mt-8" plans={plans} />
          {!started && <p className="mt-3 text-center text-lilac">عندك اشتراك شغال بالفعل، مش محتاج تدفع تاني 😊</p>}
        </>
      ) : (
        <>
          {/* ملخص الطلب */}
          <motion.section {...fadeUp(0.3)} className="glass-gold mt-8 rounded-[2rem] px-5 py-4 sm:px-7">
            <h2 className="flex items-center gap-3 border-b border-gold-400/30 pb-3 text-2xl font-extrabold">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-b from-gold-300 to-gold-500 text-2xl">👑</span>
              ملخص الطلب
            </h2>
            <Row icon="📅" label={plan.fullTitle}>
              <span className="text-glow text-3xl font-extrabold">{ar(plan.price)}</span> <span className="font-bold text-gold-300">{plan.currency === 'جنيه' ? 'جنيها' : plan.currency}</span>
            </Row>
            {plan.trialDays > 0 && (
              <Row icon="🎁" label={`تجربة مجانية ${ar(plan.trialDays)} أيام`}>
                <span className="rounded-full bg-emerald-600 px-3 py-1 font-extrabold">✓ مجاني</span>
              </Row>
            )}
            <Row icon="👛" label="الإجمالي اليوم" last>
              <span className="text-4xl font-extrabold text-emerald-300 drop-shadow-[0_0_12px_rgb(52_211_153/.6)]">
                {ar(plan.trialDays > 0 ? 0 : plan.price)} {plan.currency}
              </span>
            </Row>
          </motion.section>

          {/* طريقة الدفع */}
          <div className="mt-7 flex items-center gap-3 text-gold-300" aria-hidden>
            <span className="h-px flex-1 bg-gradient-to-l from-gold-400/70 to-transparent" />✦<span className="text-xl font-extrabold text-gold-100">💳 اختر طريقة الدفع</span>✦
            <span className="h-px flex-1 bg-gradient-to-r from-gold-400/70 to-transparent" />
          </div>
          <div className="mt-4 space-y-3" role="radiogroup" aria-label="طريقة الدفع">
            {block.methods.map((m) => {
              const on = method === m.key
              return (
                <motion.div key={m.key} layout className={`overflow-hidden rounded-3xl border-2 transition-colors ${on ? 'border-gold-300 bg-gold-400/15 shadow-[0_0_24px_rgb(255_201_40/.35)]' : 'border-white/10 bg-night-800/60'}`}>
                  <button type="button" role="radio" aria-checked={on} onClick={() => (pop(), setMethod(m.key))} className="flex w-full items-center gap-3 px-4 py-3 text-start">
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 ${on ? 'border-gold-300 bg-gold-400 text-night-900' : 'border-white/40'}`}>{on && '✓'}</span>
                    <span className="text-3xl">{m.icon}</span>
                    <span className="flex-1">
                      <span className="block text-xl font-extrabold">{m.label}</span>
                      <span className="block text-sm text-lilac">{m.desc}</span>
                    </span>
                    {!on && <span className="text-xl text-gold-300">‹</span>}
                  </button>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="px-4 pb-4">
                        <p className="rounded-2xl bg-night-900/70 p-4 text-base leading-relaxed text-gold-100">
                          🔒 مش محتاج تكتب أي بيانات دفع دلوقتي.
                          <br />
                          قبل ما التجربة تخلص هنفكّرك، ولو حبيت تكمّل هتدفع بـ<b>{m.label}</b> من صفحة الدفع الآمنة — فانوس مش بيشوف ولا بيحفظ بيانات الدفع بتاعتك.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )
            })}
          </div>

          {start.error && <p role="alert" className="mt-5 rounded-2xl bg-rose-500/20 px-4 py-3 text-center font-bold text-rose-200 ring-1 ring-rose-400/50">{start.error.message}</p>}
          {trialUsed && !start.error && <p className="mt-5 rounded-2xl bg-white/5 px-4 py-3 text-center font-bold text-gold-100">استخدمت التجربة المجانية قبل كده — الدفع الإلكتروني هيتفعّل قريب ✨</p>}

          <motion.button
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.96 }}
            onClick={go}
            disabled={start.isPending || trialUsed}
            className="btn-gold relative mt-6 flex w-full items-center justify-center rounded-full py-4 text-2xl font-extrabold shadow-[0_0_30px_rgb(255_201_40/.55),inset_0_2px_0_rgb(255_255_255/.5),0_6px_0_var(--color-gold-600)] disabled:opacity-60"
          >
            <span aria-hidden className="absolute start-6 text-xl">★❯❯</span>
            {start.isPending ? 'لحظة…' : block.cta}
          </motion.button>
        </>
      )}

      <p className="mt-4 text-center text-lg font-bold text-gold-100">🛡️ {block.secure_note}</p>
      <p className="mt-1 text-center text-lilac">⏰ {block.charge_note}</p>
      {sub?.live && started && (
        <p className="mt-2 text-center text-sm text-lilac">
          التجربة لحد {formatDate(sub.endsAt)} — <Link to="/subscribe" className="underline">تفاصيل الخطط</Link>
        </p>
      )}
    </div>
  )
}

function Row({ icon, label, last, children }: { icon: string; label: string; last?: boolean; children: React.ReactNode }) {
  return (
    <div className={`flex items-center gap-3 py-3.5 ${last ? '' : 'border-b border-dashed border-gold-400/25'}`}>
      <span className="text-3xl">{icon}</span>
      <span className="flex-1 text-xl font-bold">{label}</span>
      <span>{children}</span>
    </div>
  )
}
