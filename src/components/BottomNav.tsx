import { NavLink } from 'react-router-dom'

const items = [
  { to: '/', label: 'الرئيسية', icon: '🏠' },
  { to: '/learn', label: 'Learn', icon: '🎓' },
  { to: '/fun', label: 'Fun', icon: '🤩' },
  { to: '/stars', label: 'نجومي', icon: '⭐' },
]

export default function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-3 z-30 mx-auto w-[min(100%-1.5rem,40rem)]">
      <div className="glass-gold grid grid-cols-4 gap-1 rounded-[2rem] p-1.5">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            end
            className={({ isActive }) =>
              `flex flex-col items-center rounded-3xl py-1.5 text-sm font-extrabold transition ${
                isActive ? 'btn-gold' : 'text-gold-100/90 hover:text-gold-300'
              }`
            }
          >
            <span className="text-2xl leading-none">{it.icon}</span>
            {it.label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
