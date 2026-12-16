import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import Logo from './Logo'

const links = [
  { to: '/', label: 'الرئيسية' },
  { to: '/videos', label: 'الفيديوهات' },
  { to: '/stories', label: 'القصص' },
  { to: '/games', label: 'الألعاب' },
  { to: '/activities', label: 'الأنشطة' },
]

export default function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-3 z-30 mx-auto w-[min(100%-1.5rem,72rem)]">
      <div className="glass-gold flex items-center justify-between gap-4 rounded-full px-5 py-2.5">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end
              className={({ isActive }) =>
                `rounded-full px-4 py-1.5 text-lg font-bold transition ${
                  isActive ? 'btn-gold' : 'text-gold-200 hover:text-gold-300'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/register" className="btn-gold hidden rounded-full px-5 py-1.5 text-lg font-extrabold sm:block">
            ★ سجّل الآن
          </Link>
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label="القائمة"
            className="grid h-10 w-10 place-items-center rounded-xl border border-gold-400/60 text-gold-300"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div className="glass-gold mt-2 flex flex-col gap-1 rounded-3xl p-3 md:hidden">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end onClick={() => setOpen(false)} className="rounded-2xl px-4 py-2 text-lg font-bold text-gold-200">
              {l.label}
            </NavLink>
          ))}
          <Link to="/register" onClick={() => setOpen(false)} className="btn-gold mt-1 rounded-full px-4 py-2 text-center text-lg font-extrabold">
            ★ سجّل الآن
          </Link>
        </div>
      )}
    </header>
  )
}
