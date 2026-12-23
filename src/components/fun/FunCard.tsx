import { m as motion } from 'motion/react'
import type { FunItem } from '../../api/types'
import Tilt3D from '../fx/Tilt3D'
import { MetaPill } from '../StoryCard'
import { ar, durationLabel } from '../../lib/storyFormat'

// كارت أنشودة/كرتون/لعبة: صورة + زرار تشغيل + السن والمدة
export default function FunCard({
  item,
  index,
  locked,
  active,
  playing,
  done,
  doneLabel = '⭐ سمعتها',
  meta,
  onClick,
}: {
  item: FunItem
  index: number
  locked: boolean
  active?: boolean
  playing?: boolean
  done?: boolean
  doneLabel?: string
  meta?: React.ReactNode // بدل السطر اللي تحت (للصفحة الرئيسية)
  onClick: () => void
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 50, rotateX: -25 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.25 } }}
      transition={{ type: 'spring', stiffness: 90, damping: 13, delay: index * 0.07 }}
      style={{ transformPerspective: 900 }}
    >
      <Tilt3D max={10} className="h-full">
        <button
          type="button"
          onClick={onClick}
          aria-label={`${locked ? 'مقفول: ' : 'شغّل '}${item.title}`}
          aria-pressed={active}
          className={`group block h-full w-full overflow-hidden rounded-[1.6rem] border-2 bg-night-800/80 text-center transition-shadow ${
            active ? 'border-gold-300 shadow-[0_0_34px_rgb(255_201_40/.6)]' : 'border-gold-400/50 shadow-[0_10px_30px_rgb(0_0_0/.45)] hover:shadow-[0_0_28px_rgb(255_201_40/.45)]'
          }`}
        >
          <div className="relative aspect-[2/1] overflow-hidden">
            <img src={item.image} alt="" loading="lazy" draggable={false} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
            {item.free && (
              <span className="absolute top-0 left-0 rounded-br-2xl bg-gradient-to-b from-rose-500 to-red-700 px-3 py-0.5 text-sm font-extrabold shadow-[0_4px_10px_rgb(0_0_0/.4)] sm:text-base">★ مجاني</span>
            )}
            {done && <span className="absolute top-1.5 right-1.5 rounded-full bg-green-500 px-2 py-0.5 text-xs font-extrabold shadow-[0_0_12px_#22c55e]">{doneLabel}</span>}
            <span
              className={`absolute right-[3%] bottom-[5%] grid aspect-square w-[17%] min-w-10 place-items-center rounded-full border-2 border-gold-100 text-xl text-white shadow-[0_0_24px_rgb(255_201_40/.8)] transition group-hover:scale-125 sm:text-2xl ${
                locked ? 'bg-night-900/90' : 'bg-[radial-gradient(circle_at_35%_30%,#fff3b0,#ffc928_50%,#e09a00)]'
              }`}
            >
              {locked ? '🔒' : active && playing ? <Bars /> : '▶'}
            </span>
          </div>
          <div className="px-2 pt-2 pb-3">
            <h3 className="text-lg leading-snug font-extrabold sm:text-xl">{item.title}</h3>
            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-gold-100">
              {meta ?? (
                <>
                  <MetaPill icon="🎁">
                    {ar(item.ageMin)}-{ar(item.ageMax)} سنوات
                  </MetaPill>
                  {item.rating ? (
                    <span className="tracking-tight text-gold-300" aria-label={`${item.rating} نجوم`}>
                      {'★'.repeat(item.rating)}
                      <span className="text-white/25">{'★'.repeat(5 - item.rating)}</span>
                    </span>
                  ) : (
                    <span className="font-bold">🕒 {durationLabel(item.seconds)}</span>
                  )}
                </>
              )}
            </div>
          </div>
        </button>
      </Tilt3D>
    </motion.div>
  )
}

// معادل صوت صغير بيتحرك
export function Bars({ className = 'h-5' }: { className?: string }) {
  return (
    <span className={`flex items-end gap-0.5 ${className}`} aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <motion.span
          key={i}
          className="w-1 rounded-full bg-current"
          animate={{ height: ['30%', '100%', '45%', '80%', '30%'] }}
          transition={{ duration: 0.9 + i * 0.15, repeat: Infinity, ease: 'easeInOut', delay: i * 0.1 }}
        />
      ))}
    </span>
  )
}
