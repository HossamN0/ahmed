import { Link } from 'react-router-dom'
import { m as motion } from 'motion/react'
import type { Challenge } from '../../lib/games'
import { ar } from '../../lib/storyFormat'

// شريط "تحدي اليوم": اجمع عدد نجوم في لعبة معيّنة وخد هدية
export default function ChallengeBanner({ c, compact }: { c: Challenge; compact?: boolean }) {
  const pct = Math.round((c.stars / c.goal) * 100)
  const done = c.stars >= c.goal
  return (
    <motion.section
      initial={{ opacity: 0, y: 40, rotateX: -20 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ type: 'spring', stiffness: 90, damping: 14, delay: 0.4 }}
      style={{ transformPerspective: 900 }}
      aria-label={c.title}
      className="glass-gold relative mt-8 flex items-center gap-3 overflow-hidden rounded-[1.8rem] bg-gradient-to-l from-violet-900/90 via-night-800/90 to-violet-900/90 p-3 sm:gap-5 sm:p-5"
    >
      <motion.span
        aria-hidden
        className="shrink-0 text-5xl drop-shadow-[0_0_18px_rgb(255_201_40/.7)] sm:text-7xl"
        animate={done ? { rotate: [0, -12, 12, 0], scale: [1, 1.15, 1] } : { y: [0, -6, 0] }}
        transition={{ duration: done ? 0.8 : 2.4, repeat: Infinity, repeatDelay: done ? 1 : 0 }}
      >
        {done ? '🏆' : c.reward}
      </motion.span>
      <div className="min-w-0 flex-1 text-center">
        <h2 className="text-glow text-xl font-extrabold sm:text-4xl">
          <span className="text-gold-300">✦</span> {c.title} <span className="text-gold-300">✦</span>
        </h2>
        <p className="mt-0.5 text-sm leading-snug font-bold text-gold-100 sm:text-lg">{done ? 'برافو! كسبت هدية النهارده 🎉' : c.body}</p>
        <div className="mx-auto mt-2 flex max-w-sm items-center gap-2">
          <span className="shrink-0 text-sm font-extrabold text-gold-200 sm:text-base" dir="ltr">
            ★ {ar(c.stars)} / {ar(c.goal)}
          </span>
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-label="تقدّم تحدي اليوم" aria-valuenow={c.stars} aria-valuemin={0} aria-valuemax={c.goal}>
            <motion.div className="h-full rounded-full bg-gradient-to-l from-gold-200 to-gold-500" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ delay: 0.6, duration: 1 }} />
          </div>
        </div>
      </div>
      {!compact && !done && (
        <motion.div whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }} className="shrink-0">
          <Link to={`/fun/games/${c.slug}`} className="btn-gold flex items-center gap-1.5 rounded-full px-3.5 py-2 text-base font-extrabold whitespace-nowrap sm:px-7 sm:py-3 sm:text-2xl">
            ▶ العب الآن
          </Link>
        </motion.div>
      )}
    </motion.section>
  )
}
