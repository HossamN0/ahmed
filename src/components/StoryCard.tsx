import { Link } from 'react-router-dom'
import { m as motion } from 'motion/react'
import type { Story } from '../api/types'
import { agesLabel, minutesLabel } from '../lib/storyFormat'
import Tilt3D from './fx/Tilt3D'

// شارة مجاني/مقفل — مقاسها نسبة من الصورة علشان تغطي الشارة المرسومة في الصورة المؤقتة
export function AccessBadge({ free, className = '' }: { free: boolean; className?: string }) {
  return (
    <span
      className={`absolute top-[3%] left-[2%] flex h-[21%] min-h-7 w-[30%] min-w-20 items-center justify-center gap-1 rounded-full border text-sm font-extrabold sm:text-base ${
        free ? 'border-green-300 bg-gradient-to-b from-green-500 to-green-700 shadow-[0_0_14px_rgb(34_197_94/.7)]' : 'border-gold-300/60 bg-night-900'
      } ${className}`}
    >
      {free ? '🎁 مجاني' : '🔒 مقفل'}
    </span>
  )
}

export function MetaPill({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1.5 rounded-full border border-gold-300/50 bg-night-900/60 px-3 py-0.5 text-sm font-bold whitespace-nowrap">
      <span aria-hidden>{icon}</span>
      {children}
    </span>
  )
}

export default function StoryCard({ story, to, index, watched, locked }: { story: Story; to: string; index: number; watched?: boolean; locked: boolean }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 60, rotateX: 30 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.25 } }}
      transition={{ type: 'spring', stiffness: 90, damping: 14, delay: index * 0.07 }}
      style={{ transformPerspective: 1000 }}
    >
      <Tilt3D className="h-full">
        <Link
          to={to}
          className="glass-gold group block h-full overflow-hidden rounded-3xl border-2 border-gold-400/80 transition-shadow hover:shadow-[0_20px_50px_-10px_rgb(255_201_40/.55)]"
        >
          <div className="relative aspect-[2.15/1] overflow-hidden">
            <img src={story.image} alt={story.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
            {locked && <div className="absolute inset-0 bg-night-950/25 transition group-hover:bg-transparent" />}
            <AccessBadge free={story.free} />
            {/* زرار التشغيل فوق الزرار المرسوم في الصورة */}
            <span
              style={{ transform: 'translateZ(50px)' }}
              className="absolute bottom-[3%] left-1/2 grid aspect-square w-[19%] -translate-x-1/2 place-items-center rounded-full border-2 border-gold-100 bg-[radial-gradient(circle_at_35%_30%,#fff3b0,#ffc928_50%,#e09a00)] text-2xl text-white shadow-[0_0_30px_rgb(255_201_40/.8)] transition group-hover:scale-125 sm:text-3xl"
            >
              {locked ? '🔒' : '▶'}
            </span>
            {watched && (
              <span className="absolute top-[3%] right-[2%] rounded-full bg-green-500 px-2.5 py-0.5 text-sm font-extrabold shadow-[0_0_14px_#22c55e]">✓ اتفرجت</span>
            )}
          </div>
          <div className="px-3 pt-2 pb-3 text-center" style={{ transform: 'translateZ(30px)' }}>
            <h3 className="text-xl font-extrabold sm:text-2xl">{story.title}</h3>
            <div className="mx-auto my-1.5 h-px w-2/3 bg-gradient-to-l from-transparent via-gold-400 to-transparent" />
            <div className="flex justify-center gap-2">
              <MetaPill icon="🧸">{agesLabel(story)}</MetaPill>
              <MetaPill icon="🕒">{minutesLabel(story.minutes)}</MetaPill>
            </div>
          </div>
        </Link>
      </Tilt3D>
    </motion.div>
  )
}
