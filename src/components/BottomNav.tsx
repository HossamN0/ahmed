import { NavLink } from 'react-router-dom'
import { motion } from 'motion/react'

const items = [
  { to: '/', label: 'الرئيسية', icon: '🏠' },
  { to: '/learn', label: 'Learn', icon: '🎓' },
  { to: '/fun', label: 'Fun', icon: '🤩' },
  { to: '/stars', label: 'نجومي', icon: '⭐' },
]

export default function BottomNav() {
  return (
    <motion.nav
      initial={{ y: 120 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 90, damping: 14, delay: 0.3 }}
      className="fixed inset-x-0 bottom-3 z-30 mx-auto w-[min(100%-1.5rem,40rem)]"
    >
      <div className="glass-gold grid grid-cols-4 gap-1 rounded-[2rem] bg-night-900/80 p-1.5">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            end
            className={({ isActive }) =>
              `relative flex flex-col items-center rounded-3xl py-1.5 text-sm font-extrabold transition ${
                isActive ? 'text-night-900' : 'text-gold-100/90 hover:text-gold-300'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="bottom-pill"
                    transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                    className="btn-gold absolute inset-0 -z-10 rounded-3xl"
                  />
                )}
                <motion.span
                  whileHover={{ y: -6, scale: 1.2 }}
                  whileTap={{ scale: 0.8 }}
                  animate={isActive ? { y: [0, -5, 0] } : { y: 0 }}
                  transition={isActive ? { duration: 1.6, repeat: Infinity } : undefined}
                  className="text-2xl leading-none"
                >
                  {it.icon}
                </motion.span>
                {it.label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </motion.nav>
  )
}
