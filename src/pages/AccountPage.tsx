import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import type { User } from '@supabase/supabase-js'
import PageHero from '../components/PageHero'
import Reveal from '../components/fx/Reveal'
import { Field, FormAlert, GoldButton } from '../components/auth/AuthUI'
import { Async, PageLoading } from '../components/QueryState'
import { usePlans, useSiteBlock } from '../api/queries'
import type { SiteBlocks } from '../api/types'
import {
  PHONE_RE,
  authMessage,
  changePassword,
  deleteAccount,
  hasPassword,
  logout,
  normalizePhone,
  passwordProblem,
  updateProfile,
  useAccount,
  verifyPassword,
} from '../lib/auth'
import { formatDate, useMySubscription, useSetCancel } from '../lib/access'
import { useMyStars } from '../lib/stars'
import { ar } from '../lib/storyFormat'
import { supabase } from '../lib/supabase'
import { useQuery } from '@tanstack/react-query'

const decor = ['★', '✦', '☾', '✦']

export default function AccountPage() {
  const block = useSiteBlock('account')
  const { account, ready } = useAccount()
  if (!ready) return <PageLoading />
  return (
    <Async {...block}>
      {(b) => (
        <div className="pb-6">
          <PageHero title={b.title} decor={decor} subtitle={b.subtitle} />
          {account ? <AccountView b={b} user={account} /> : <Guest b={b} />}
        </div>
      )}
    </Async>
  )
}

function Guest({ b }: { b: SiteBlocks['account'] }) {
  return (
    <Reveal className="mx-auto mt-10 max-w-md">
      <div className="glass-gold rounded-[2rem] p-6 text-center">
        <div className="text-6xl">🔐</div>
        <h2 className="mt-2 text-2xl font-extrabold">{b.guest_title}</h2>
        <p className="mt-1 text-lilac">{b.guest_body}</p>
        <div className="mt-5 flex justify-center gap-3">
          <Link to="/register?next=%2Faccount" className="btn-gold rounded-full px-6 py-2.5 text-lg font-extrabold transition hover:scale-105">
            ★ سجّل الآن
          </Link>
          <Link to="/login?next=%2Faccount" className="rounded-full border-2 border-gold-400/70 px-6 py-2.5 text-lg font-extrabold text-gold-200 transition hover:scale-105">
            دخول
          </Link>
        </div>
      </div>
    </Reveal>
  )
}

function Card({ title, icon, children, delay = 0, className = '' }: { title: string; icon: string; children: ReactNode; delay?: number; className?: string }) {
  return (
    <Reveal delay={delay} className={className}>
      <section className="glass-gold h-full rounded-[2rem] p-5 sm:p-6">
        <h2 className="mb-4 flex items-center gap-2 text-2xl font-extrabold">
          <span aria-hidden className="btn-gold grid h-10 w-10 place-items-center rounded-full text-xl">
            {icon}
          </span>
          {title}
        </h2>
        {children}
      </section>
    </Reveal>
  )
}

function AccountView({ b, user }: { b: SiteBlocks['account']; user: User }) {
  const withPassword = hasPassword(user)
  return (
    <div className="mx-auto mt-10 grid max-w-5xl gap-5 md:grid-cols-2">
      <ProfileCard b={b} user={user} />
      <div className="grid gap-5">
        <SubscriptionCard b={b} userId={user.id} />
        <StarsCard b={b} />
      </div>
      {withPassword && <PasswordCard b={b} email={user.email!} />}
      <DangerCard b={b} email={user.email} withPassword={withPassword} className={withPassword ? '' : 'md:col-span-2'} />
      <div className="text-center md:col-span-2">
        <button onClick={() => logout()} className="rounded-full border-2 border-gold-400/70 px-8 py-2.5 text-lg font-extrabold text-gold-200 transition hover:scale-105 hover:bg-gold-400/10">
          👋 {b.logout}
        </button>
      </div>
    </div>
  )
}

function ProfileCard({ b, user }: { b: SiteBlocks['account']; user: User }) {
  const profile = useQuery({
    queryKey: ['profile', user.id, 'edit'],
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles').select('parent_name, phone').eq('id', user.id).maybeSingle()
      if (error) throw new Error(error.message)
      return data ?? { parent_name: '', phone: null }
    },
  })
  return (
    <Card title={b.profile_title} icon="👤">
      {profile.data ? <ProfileForm user={user} initial={profile.data} /> : <p className="text-lilac">لحظة…</p>}
    </Card>
  )
}

function ProfileForm({ user, initial }: { user: User; initial: { parent_name: string; phone: string | null } }) {
  const [name, setName] = useState(initial.parent_name)
  const [phone, setPhone] = useState(initial.phone ?? '')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const phoneNorm = normalizePhone(phone)
  const nameErr = !name.trim() ? 'اكتب الاسم' : null
  const phoneErr = phoneNorm && !PHONE_RE.test(phoneNorm) ? 'الرقم مش صحيح' : null

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (nameErr || phoneErr) return
    setBusy(true)
    const err = await updateProfile(user.id, { parentName: name, phone: phoneNorm })
    setBusy(false)
    setMsg(err ? { kind: 'error', text: 'مقدرناش نحفظ، جرّب تاني' } : { kind: 'ok', text: 'اتحفظ ✓' })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <div className="flex items-center gap-3 rounded-2xl bg-night-950/50 px-4 py-3">
        <span className="btn-gold grid h-12 w-12 shrink-0 place-items-center rounded-full text-2xl font-extrabold">{name.trim()[0] ?? '★'}</span>
        <div className="min-w-0">
          <div className="text-sm text-lilac">البريد الإلكتروني</div>
          <div dir="ltr" className="truncate text-right font-bold">
            {user.email}
          </div>
        </div>
      </div>
      {msg && <FormAlert kind={msg.kind}>{msg.text}</FormAlert>}
      <Field label="اسم ولي الأمر" icon="👤" color="from-sky-400 to-blue-700" autoComplete="name" maxLength={80} value={name} onChange={(e) => (setName(e.target.value), setMsg(null))} error={nameErr ?? undefined} />
      <Field label="رقم الجوال (اختياري)" icon="📱" color="from-green-400 to-emerald-700" type="tel" inputMode="tel" autoComplete="tel" dir="auto" value={phone} onChange={(e) => (setPhone(e.target.value), setMsg(null))} error={phoneErr ?? undefined} />
      <GoldButton busy={busy}>حفظ</GoldButton>
    </form>
  )
}

function SubscriptionCard({ b, userId }: { b: SiteBlocks['account']; userId: string }) {
  const mine = useMySubscription(userId)
  const plans = usePlans()
  const cancel = useSetCancel()
  const sub = mine.data?.subscription
  const plan = plans.data?.find((p) => p.slug === sub?.plan)
  const shownStatus = sub ? (sub.live ? sub.status : 'expired') : null

  return (
    <Card title={b.subscription_title} icon="👑" delay={0.05}>
      {mine.isLoading ? (
        <p className="text-lilac">لحظة…</p>
      ) : !sub || !sub.live ? (
        <div className="text-center">
          <p className="text-lg font-bold text-lilac">{shownStatus ? `${b.status[shownStatus]} — ${b.no_subscription}` : b.no_subscription}</p>
          <Link to="/subscribe" className="btn-gold mt-3 inline-block rounded-full px-8 py-2.5 text-lg font-extrabold transition hover:scale-105">
            {b.subscribe_cta} ★
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xl font-extrabold">{plan?.fullTitle ?? sub.plan}</span>
            <span className={`rounded-full px-3 py-1 text-sm font-extrabold ${sub.cancelAtPeriodEnd ? 'bg-rose-500/25 text-rose-200' : 'bg-emerald-500/25 text-emerald-200'}`}>
              {sub.cancelAtPeriodEnd ? 'هيتلغي في آخر الفترة' : b.status[sub.status]}
            </span>
          </div>
          <p className="text-lilac">
            {sub.cancelAtPeriodEnd ? 'شغال لحد' : sub.status === 'trialing' ? 'التجربة بتخلص' : 'التجديد الجاي'}: <b className="text-gold-200">{formatDate(sub.endsAt)}</b>
          </p>
          {cancel.error && <FormAlert>{cancel.error.message}</FormAlert>}
          <button
            disabled={cancel.isPending}
            onClick={() => cancel.mutate(!sub.cancelAtPeriodEnd)}
            className={`w-full rounded-full px-5 py-2.5 text-lg font-extrabold transition hover:scale-[1.02] disabled:opacity-60 ${
              sub.cancelAtPeriodEnd ? 'btn-gold' : 'border-2 border-rose-400/60 text-rose-200 hover:bg-rose-500/10'
            }`}
          >
            {cancel.isPending ? 'لحظة…' : sub.cancelAtPeriodEnd ? 'كمّل الاشتراك' : 'إلغاء الاشتراك'}
          </button>
        </div>
      )}
    </Card>
  )
}

function StarsCard({ b }: { b: SiteBlocks['account'] }) {
  const { data } = useMyStars()
  return (
    <Card title={b.stars_title} icon="⭐" delay={0.1}>
      <Link to="/stars" className="group flex items-center justify-between gap-3 rounded-2xl bg-night-950/50 px-4 py-3 transition hover:bg-night-950/80">
        <div>
          <div className="text-glow-3d text-4xl font-extrabold text-gold-300">★ {ar(data?.stars ?? 0)}</div>
          <div className="text-sm font-bold text-lilac">
            {data?.level ? `${data.level.icon} ${data.level.title} • ` : ''}
            {ar(data?.lessons ?? 0)} درس • {ar(data?.badges.filter((x) => x.earned).length ?? 0)} وسام
          </div>
        </div>
        <span className="text-2xl text-gold-300 transition group-hover:-translate-x-1">‹</span>
      </Link>
    </Card>
  )
}

function PasswordCard({ b, email }: { b: SiteBlocks['account']; email: string }) {
  const [cur, setCur] = useState('')
  const [next, setNext] = useState('')
  const [busy, setBusy] = useState(false)
  const [tried, setTried] = useState(false)
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const nextErr = passwordProblem(next)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (!cur || nextErr) return
    setBusy(true)
    const err = await changePassword(email, cur, next)
    setBusy(false)
    if (err) setMsg({ kind: 'error', text: 'code' in err && err.code === 'invalid_credentials' ? 'كلمة المرور الحالية مش صح' : authMessage(err)! })
    else {
      setMsg({ kind: 'ok', text: 'اتغيّرت كلمة المرور ✓' })
      setCur('')
      setNext('')
      setTried(false)
    }
  }

  return (
    <Card title={b.password_title} icon="🔒">
      <form onSubmit={submit} noValidate className="space-y-3">
        {msg && <FormAlert kind={msg.kind}>{msg.text}</FormAlert>}
        <Field label="كلمة المرور الحالية" icon="🔑" color="from-amber-300 to-orange-600" type="password" autoComplete="current-password" value={cur} onChange={(e) => (setCur(e.target.value), setMsg(null))} error={tried && !cur ? 'اكتب كلمة المرور الحالية' : undefined} />
        <Field label="كلمة المرور الجديدة" icon="🔐" color="from-teal-300 to-teal-700" type="password" autoComplete="new-password" value={next} onChange={(e) => (setNext(e.target.value), setMsg(null))} error={tried && nextErr ? nextErr : undefined} />
        <GoldButton busy={busy}>تغيير</GoldButton>
      </form>
    </Card>
  )
}

function DangerCard({ b, email, withPassword, className }: { b: SiteBlocks['account']; email?: string; withPassword: boolean; className?: string }) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [word, setWord] = useState('')
  const [pass, setPass] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const ready = word.trim() === b.confirm_word && (!withPassword || pass)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!ready) return
    setBusy(true)
    setErr(null)
    if (withPassword && email) {
      const bad = await verifyPassword(email, pass)
      if (bad) {
        setBusy(false)
        setErr('كلمة المرور مش صح')
        return
      }
    }
    const failed = await deleteAccount()
    setBusy(false)
    if (failed) setErr('مقدرناش نمسح الحساب، جرّب تاني')
    else navigate('/', { replace: true })
  }

  return (
    <Reveal className={className}>
      <section className="h-full rounded-[2rem] border-2 border-rose-400/40 bg-rose-950/20 p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-2xl font-extrabold text-rose-200">⚠️ {b.danger_title}</h2>
        <p className="mt-2 text-rose-100/80">{b.danger_body}</p>
        {!open ? (
          <button onClick={() => setOpen(true)} className="mt-4 rounded-full border-2 border-rose-400/60 px-6 py-2 font-extrabold text-rose-200 transition hover:bg-rose-500/10">
            مسح الحساب
          </button>
        ) : (
          <AnimatePresence>
            <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} onSubmit={submit} noValidate className="mt-4 space-y-3">
              {err && <FormAlert>{err}</FormAlert>}
              <label className="block font-bold text-rose-100">
                اكتب كلمة "<b className="text-rose-300">{b.confirm_word}</b>" للتأكيد
                <input value={word} onChange={(e) => setWord(e.target.value)} className="mt-1 w-full rounded-full border-2 border-rose-400/50 bg-night-950/60 px-5 py-2.5 text-lg font-bold outline-none focus:border-rose-300" />
              </label>
              {withPassword && (
                <label className="block font-bold text-rose-100">
                  كلمة المرور
                  <input type="password" autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} className="mt-1 w-full rounded-full border-2 border-rose-400/50 bg-night-950/60 px-5 py-2.5 text-lg font-bold outline-none focus:border-rose-300" />
                </label>
              )}
              <div className="flex flex-wrap gap-3">
                <button type="submit" disabled={!ready || busy} className="rounded-full bg-rose-600 px-6 py-2.5 font-extrabold text-white transition enabled:hover:bg-rose-500 disabled:opacity-40">
                  {busy ? 'لحظة…' : 'امسح حسابي نهائيًا'}
                </button>
                <button type="button" onClick={() => (setOpen(false), setWord(''), setPass(''), setErr(null))} className="rounded-full px-5 py-2.5 font-bold text-gold-200">
                  تراجع
                </button>
              </div>
            </motion.form>
          </AnimatePresence>
        )}
      </section>
    </Reveal>
  )
}
