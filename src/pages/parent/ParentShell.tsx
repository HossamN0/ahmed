// شكل منطقة ولي الأمر: قايمة جانبية + المحتوى (على الموبايل القايمة بتبقى شريط فوق)
import { useState, type ReactNode } from 'react'
import { Navigate, NavLink, useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import { Async, PageLoading } from '../../components/QueryState'
import { useSiteBlock } from '../../api/queries'
import type { SiteBlocks } from '../../api/types'
import { logout, useAccount } from '../../lib/auth'
import { useMyChildren, type MyChildren } from '../../lib/children'
import { isUnlocked, unlockParent, useSettings } from '../../lib/settings'
import PinPad from '../../components/kids/PinPad'

export type ParentCtx = { b: SiteBlocks['parent']; kids: MyChildren; userId: string; name?: string }

export default function ParentShell({ title, subtitle, children }: { title: (b: SiteBlocks['parent'], name?: string) => string; subtitle: (b: SiteBlocks['parent']) => string; children: (c: ParentCtx) => ReactNode }) {
  const block = useSiteBlock('parent')
  const logoutLabel = useSiteBlock('nav').data?.logout
  const { account, name, ready } = useAccount()
  const kids = useMyChildren(account?.id)
  const { pathname } = useLocation()
  const settings = useSettings(account?.id)
  const sb = useSiteBlock('settings').data
  const [open, setOpen] = useState(isUnlocked)
  if (!ready) return <PageLoading />
  if (!account) return <Navigate to={`/login?next=${encodeURIComponent(pathname)}`} replace />
  if (settings.isPending || !sb) return <PageLoading />
  const s = settings.data
  if (s?.has_pin && s.pin_for_parent && !open && !isUnlocked()) {
    return (
      <div className="glass-gold mx-auto mt-10 max-w-md rounded-[2rem] p-6">
        <PinPad
          b={sb}
          hasPin
          onOk={() => {
            unlockParent()
            setOpen(true)
          }}
        />
      </div>
    )
  }
  return (
    <Async {...block}>
      {(b) => (
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 pb-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <nav aria-label={b.note_title} className="glass-gold flex gap-2 overflow-x-auto rounded-3xl p-2 lg:flex-col lg:p-3">
              {b.nav.map((l) => (
                <NavLink
                  key={l.to + l.label}
                  to={l.to}
                  end
                  className={({ isActive }) =>
                    `flex shrink-0 items-center gap-3 rounded-2xl px-4 py-2.5 text-lg font-bold transition ${
                      isActive ? 'bg-gold-300/20 text-gold-100 ring-2 ring-gold-300/70' : 'text-gold-200 hover:bg-white/5'
                    }`
                  }
                >
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-gold-300/90 text-base">{l.icon}</span>
                  {l.label}
                </NavLink>
              ))}
              <button onClick={() => logout()} className="flex shrink-0 items-center gap-3 rounded-2xl px-4 py-2.5 text-lg font-bold text-gold-200 transition hover:bg-white/5">
                {logoutLabel}
              </button>
            </nav>
            <div className="mt-4 hidden rounded-3xl border border-gold-400/40 bg-night-900/60 p-4 lg:block">
              <p className="font-extrabold text-gold-300">{b.note_title}</p>
              <p className="mt-1 text-sm leading-6 text-lilac">{b.note_body}</p>
            </div>
          </aside>
          <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="min-w-0">
            <header className="mb-6">
              <h1 className="text-glow text-3xl font-extrabold text-gold-200 sm:text-4xl">{title(b, name)}</h1>
              <p className="mt-1 text-lg text-lilac">{subtitle(b)}</p>
            </header>
            <Async {...kids}>{(k) => children({ b, kids: k, userId: account.id, name })}</Async>
          </motion.section>
        </div>
      )}
    </Async>
  )
}
