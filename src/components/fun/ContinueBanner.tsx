import { Link } from 'react-router-dom'
import { m as motion } from 'motion/react'
import type { WatchEntry } from '../../lib/watchHistory'
import { ar } from '../../lib/storyFormat'

// شريط "أكمل المشاهدة" لآخر حلقة الطفل وقف فيها
export default function ContinueBanner({ entry }: { entry: WatchEntry }) {
  const pct = Math.round(((entry.scene + 1) / entry.total) * 100)
  const to = `/fun/${entry.section}/${entry.slug}?ep=${entry.episode}&at=${entry.scene}`
  return (
    <motion.section
      initial={{ opacity: 0, y: 40, rotateX: -20 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ type: 'spring', stiffness: 90, damping: 14, delay: 0.4 }}
      style={{ transformPerspective: 900 }}
      aria-label="أكمل المشاهدة"
      className="glass-gold relative mt-8 flex items-center gap-3 overflow-hidden rounded-[1.8rem] bg-gradient-to-l from-violet-900/80 via-night-800/90 to-violet-900/80 p-3 sm:gap-5 sm:p-4"
    >
      <img loading="lazy" decoding="async" src={entry.image} alt="" className="h-16 w-24 shrink-0 rounded-2xl object-cover ring-2 ring-gold-400/60 sm:h-24 sm:w-44" />
      <div className="min-w-0 flex-1 text-center">
        <h2 className="text-glow text-lg font-extrabold whitespace-nowrap sm:text-3xl">
          <span className="hidden sm:inline">✦ </span>أكمل المشاهدة<span className="hidden sm:inline"> ✦</span>
        </h2>
        <p className="line-clamp-2 text-sm leading-snug font-bold text-gold-100 sm:text-lg">
          {entry.title} - الحلقة{"\u00a0"}{ar(entry.episode)}
        </p>
        <div className="mx-auto mt-2 h-2 max-w-xs overflow-hidden rounded-full bg-white/15" role="progressbar" aria-label="وصلت لفين" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <motion.div className="h-full rounded-full bg-gradient-to-l from-gold-200 to-gold-500" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ delay: 0.8, duration: 1 }} />
        </div>
      </div>
      <motion.div whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }} className="shrink-0">
        <Link to={to} className="btn-gold flex items-center gap-1.5 rounded-full px-3.5 py-2 text-base font-extrabold sm:px-6 sm:text-xl">
          ▶ أكمل
        </Link>
      </motion.div>
    </motion.section>
  )
}
