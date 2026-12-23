// قفل الشاشة للطفل: وقته اليومي خلص، أو وقت النوم، أو ألعاب في يوم دراسة
// ولي الأمر يقدر يزوّد ١٥ دقيقة بالرقم السري (أو كلمة مرور الحساب لو مفيش رقم)
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import { useQueryClient } from '@tanstack/react-query'
import { useSiteBlock } from '../../api/queries'
import { useAccount } from '../../lib/auth'
import { fill, useActiveChildId, useMyChildren } from '../../lib/children'
import { addExtraMinutes, extraMinutes, inBedtime, isSchoolDay, useSettings } from '../../lib/settings'
import Mascot from '../fx/Mascot'
import PinPad from './PinPad'

const open = ['/kids', '/parent', '/school', '/account', '/login', '/register', '/forgot-password', '/reset-password', '/subscribe', '/checkout', '/terms', '/privacy', '/refund', '/support', '/worksheets', '/parents', '/i']
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' })

export default function ScreenGuard({ children }: { children: ReactNode }) {
  const { account } = useAccount()
  const kids = useMyChildren(account?.id)
  const settings = useSettings(account?.id).data
  const sb = useSiteBlock('settings').data
  const activeId = useActiveChildId()
  const { pathname } = useLocation()
  const qc = useQueryClient()
  const [now, setNow] = useState(() => Date.now())
  const [, bump] = useState(0)
  const [asking, setAsking] = useState(false)
  const [warned, setWarned] = useState(false)

  const child = kids.data?.children.find((c) => c.id === activeId)
  const free = open.some((p) => pathname === p || pathname.startsWith(p + '/'))

  // كل دقيقة نجيب الوقت من القاعدة، وكل ١٠ ثواني نحسب محليًا
  useEffect(() => {
    if (!child) return
    const a = setInterval(() => setNow(Date.now()), 10_000)
    const b = setInterval(() => document.visibilityState === 'visible' && qc.invalidateQueries({ queryKey: ['children'] }), 60_000)
    return () => {
      clearInterval(a)
      clearInterval(b)
    }
  }, [child, qc])

  if (!account || !child || !settings || !sb) return children

  const sinceFetch = Math.min(90, Math.max(0, (now - kids.dataUpdatedAt) / 1000))
  const used = child.today_seconds + (free ? 0 : sinceFetch)
  const limit = child.daily_minutes ? (child.daily_minutes + extraMinutes(child.id)) * 60 : Infinity
  const bedOk = sessionStorage.getItem(`fanous:bed-ok:${today()}`) === '1'
  const reason: 'bed' | 'time' | 'games' | null = free
    ? null
    : inBedtime(settings) && !bedOk
      ? 'bed'
      : used >= limit
        ? 'time'
        : settings.hide_games_school && isSchoolDay() && pathname.startsWith('/fun/games')
          ? 'games'
          : null
  const nearEnd = settings.time_alert && !free && !reason && limit - used <= 300 && limit - used > 0

  const extend = () => {
    if (reason === 'bed') sessionStorage.setItem(`fanous:bed-ok:${today()}`, '1')
    else addExtraMinutes(child.id, 15)
    setAsking(false)
    bump((n) => n + 1)
  }

  const warnKey = `fanous:warned:${child.id}:${today()}`
  const showWarn = nearEnd && !warned && !sessionStorage.getItem(warnKey)

  if (!reason)
    return (
      <>
        {children}
        <AnimatePresence>
          {showWarn && (
            <motion.button
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              role="status"
              onClick={() => {
                sessionStorage.setItem(warnKey, '1')
                setWarned(true)
              }}
              className="glass-gold fixed inset-x-0 bottom-28 z-40 mx-auto w-fit rounded-full bg-night-900/95 px-6 py-3 text-lg font-extrabold text-gold-100"
            >
              {sb.warn_5} ✕
            </motion.button>
          )}
        </AnimatePresence>
      </>
    )

  const title = reason === 'bed' ? sb.guard_bed_title : reason === 'time' ? sb.guard_time_title : sb.guard_games_title
  const body = reason === 'bed' ? sb.guard_bed_body : reason === 'time' ? sb.guard_time_body : sb.guard_games_body
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto mt-10 max-w-xl text-center" role="alert">
      <div className="glass-gold rounded-[2.5rem] p-8">
        <Mascot className="mx-auto h-40 w-40" />
        <div className="mt-2 text-5xl">{reason === 'bed' ? '🌙' : reason === 'time' ? '⏰' : '🎮'}</div>
        <h1 className="text-glow mt-3 text-3xl font-extrabold text-gold-200 sm:text-4xl">{fill(title, { name: child.name })}</h1>
        <p className="mt-3 text-xl text-gold-100">{fill(body, { name: child.name })}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {reason === 'games' && (
            <Link to="/learn" className="btn-gold rounded-full px-6 py-3 text-lg font-extrabold transition hover:scale-105">
              {sb.guard_learn}
            </Link>
          )}
          <Link to="/kids" className="rounded-full border-2 border-gold-400/70 px-6 py-3 text-lg font-extrabold text-gold-200 transition hover:scale-105">
            {sb.guard_switch}
          </Link>
          {reason !== 'games' && (
            <button onClick={() => setAsking(true)} className="rounded-full border-2 border-gold-400/70 px-6 py-3 text-lg font-extrabold text-gold-200 transition hover:scale-105">
              🔐 {sb.guard_parent}
            </button>
          )}
        </div>
      </div>
      <AnimatePresence>
        {asking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center bg-night-900/85 p-4 backdrop-blur-sm"
            onClick={(e) => e.target === e.currentTarget && setAsking(false)}
          >
            <div role="dialog" aria-modal="true" aria-label={sb.guard_parent} className="glass-gold w-full max-w-sm rounded-[2rem] bg-night-900/95 p-6">
              <PinPad b={sb} hasPin={settings.has_pin} title={sb.guard_parent} onOk={extend} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
