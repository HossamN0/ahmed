// قطع صفحات الحساب: الإطار، الخانة بأيقونتها الملوّنة، الزرار الذهبي، جوجل/أبل، والشارات اللي تحت
import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import PageHero from '../PageHero'
import { fadeUp } from '../fx/fadeUp'
import { oauth, useProviders, type Provider } from '../../lib/auth'
import type { SiteBlocks } from '../../api/types'

const decor = ['♪', '♫', '★', '♪', '✦']

export function AuthShell({ title, subtitle, badges, children }: { title: string; subtitle: string; badges: SiteBlocks['auth']['badges']; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-xl pb-6">
      <PageHero title={title} subtitle={subtitle} decor={decor} />
      <motion.div
        initial={{ opacity: 0, y: 40, rotateX: -18 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ type: 'spring', stiffness: 80, damping: 14, delay: 0.3 }}
        style={{ transformPerspective: 1000 }}
        className="glass-gold relative mt-6 rounded-[2rem] p-5 sm:p-8"
      >
        {children}
      </motion.div>
      <Badges badges={badges} />
    </div>
  )
}

function Badges({ badges }: { badges: SiteBlocks['auth']['badges'] }) {
  return (
    <div className="mt-8 grid grid-cols-3 gap-2 sm:gap-4">
      {badges.map((b, i) => (
        <motion.div key={b.label} {...fadeUp(0.6 + i * 0.12)} whileHover={{ y: -6, rotate: i % 2 ? 2 : -2 }} className="glass-gold relative rounded-2xl px-2 pb-3 pt-9 text-center">
          <span className={`absolute -top-6 left-1/2 grid h-14 w-14 -translate-x-1/2 place-items-center rounded-full bg-gradient-to-b text-2xl shadow-[0_6px_16px_rgb(0_0_0/.4),inset_0_2px_0_rgb(255_255_255/.4)] ring-2 ring-white/30 ${b.color}`}>
            {b.icon}
          </span>
          <span className="text-sm font-bold text-gold-100 sm:text-base">{b.label}</span>
        </motion.div>
      ))}
    </div>
  )
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; icon: string; color: string; error?: string | null }

export function Field({ label, icon, color, error, type = 'text', className = '', ...rest }: FieldProps) {
  const id = useId()
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'
  return (
    <div className={className}>
      <div
        className={`flex items-center gap-3 rounded-full border-2 bg-[#f4f2fb] py-1.5 ps-1.5 pe-4 shadow-[0_0_16px_rgb(255_201_40/.25),inset_0_2px_6px_rgb(0_0_0/.12)] transition focus-within:shadow-[0_0_24px_rgb(255_201_40/.6)] ${
          error ? 'border-rose-400' : 'border-gold-300/80'
        }`}
      >
        <span aria-hidden className={`grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gradient-to-b text-2xl shadow-[inset_0_2px_0_rgb(255_255_255/.45),0_3px_8px_rgb(0_0_0/.3)] ${color}`}>
          {icon}
        </span>
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        <input
          id={id}
          type={isPassword && show ? 'text' : type}
          placeholder={label}
          aria-invalid={!!error}
          className="min-w-0 flex-1 bg-transparent py-2 text-lg font-bold text-night-900 outline-none placeholder:font-semibold placeholder:text-night-700/70"
          {...rest}
        />
        {isPassword && (
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'} className="text-xl text-night-700/70 hover:text-night-900">
            {show ? '🙈' : '👁️'}
          </button>
        )}
      </div>
      <AnimatePresence>
        {error && (
          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-1 ps-6 text-sm font-bold text-rose-300">
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-lg font-bold text-gold-100">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span className="grid h-7 w-7 place-items-center rounded-lg border-2 border-gold-300 bg-violet-700/60 text-white transition peer-focus-visible:ring-2 peer-focus-visible:ring-gold-200">
        {checked && '✓'}
      </span>
      <span>{children}</span>
    </label>
  )
}

export function GoldButton({ busy, children }: { busy?: boolean; children: ReactNode }) {
  return (
    <motion.button
      type="submit"
      disabled={busy}
      whileHover={{ scale: 1.03, y: -2 }}
      whileTap={{ scale: 0.96 }}
      className="btn-gold relative mt-6 flex w-full items-center justify-center gap-3 rounded-full py-3.5 text-2xl font-extrabold shadow-[0_0_30px_rgb(255_201_40/.55),inset_0_2px_0_rgb(255_255_255/.5),0_6px_0_var(--color-gold-600)] disabled:opacity-70"
    >
      <span aria-hidden className="absolute start-5 text-xl">✦❯</span>
      {busy ? 'لحظة…' : children}
    </motion.button>
  )
}

export function FormAlert({ kind = 'error', children }: { kind?: 'error' | 'ok'; children: ReactNode }) {
  return (
    <motion.p
      role={kind === 'error' ? 'alert' : 'status'}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`mb-4 rounded-2xl px-4 py-3 text-center font-bold ${kind === 'error' ? 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/50' : 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/50'}`}
    >
      {children}
    </motion.p>
  )
}

const providerUI: Record<Provider, { label: string; icon: ReactNode; cls: string }> = {
  google: {
    label: 'المتابعة بجوجل',
    cls: 'bg-white text-night-900',
    icon: (
      <svg width="24" height="24" viewBox="0 0 48 48" aria-hidden>
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
        <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
      </svg>
    ),
  },
  apple: {
    label: 'المتابعة بآبل',
    cls: 'bg-black text-white ring-1 ring-gold-400/50',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9s-2-.9-3.3-.9C6.1 6.9 4.5 7.9 3.6 9.5c-1.8 3.2-.5 7.9 1.3 10.4.9 1.2 1.9 2.6 3.2 2.6s1.8-.8 3.3-.8 2 .8 3.3.8 2.2-1.3 3-2.5c1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.5zM14 5.3c.7-.8 1.1-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4z" />
      </svg>
    ),
  },
}

// جوجل وآبل: لو لسه متفعّلوش في Supabase بنقول كده بدل ما نودّي الزائر لصفحة خطأ
export function SocialButtons({ onError, next = '/' }: { onError: (msg: string) => void; next?: string }) {
  const { data } = useProviders()
  const go = async (p: Provider) => {
    if (!data?.[p]) return onError(`الدخول بـ${p === 'google' ? 'جوجل' : 'آبل'} لسه مش متاح — استخدم الإيميل`)
    const err = await oauth(p, next)
    if (err) onError('مقدرناش نفتح صفحة الدخول، جرّب تاني')
  }
  return (
    <>
      <div className="my-5 flex items-center gap-3 text-gold-300" aria-hidden>
        <span className="h-px flex-1 bg-gradient-to-l from-gold-400/70 to-transparent" />✦ <span className="text-xl font-bold text-gold-100">أو</span> ✦
        <span className="h-px flex-1 bg-gradient-to-r from-gold-400/70 to-transparent" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {(['google', 'apple'] as const).map((p) => (
          <motion.button
            key={p}
            type="button"
            onClick={() => go(p)}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.95 }}
            aria-disabled={!data?.[p]}
            className={`flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2 py-3 text-[15px] font-extrabold shadow-[0_6px_16px_rgb(0_0_0/.35)] sm:gap-2 sm:text-lg ${providerUI[p].cls}`}
          >
            {providerUI[p].icon}
            {providerUI[p].label}
          </motion.button>
        ))}
      </div>
    </>
  )
}

export function GoldLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="font-extrabold text-gold-300 underline decoration-2 underline-offset-8 hover:text-gold-200">
      {children}
    </Link>
  )
}
