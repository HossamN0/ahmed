import { AnimatePresence, m as motion } from 'motion/react'
import type { SongPlayer } from '../../lib/useSongPlayer'
import { clock } from '../../lib/storyFormat'
import { Bars } from './FunCard'

// المشغّل الصغير اللي فوق شريط التنقّل: صورة، اسم، سطر الكلمات الحالي، والتحكم
export default function MiniPlayer({ p }: { p: SongPlayer }) {
  const it = p.current
  const pct = p.duration ? Math.min(100, (p.time / p.duration) * 100) : 0
  return (
    <AnimatePresence>
      {it && (
        <motion.div
          role="region"
          aria-label="المشغّل"
          initial={{ y: 140, opacity: 0, rotateX: 40 }}
          animate={{ y: 0, opacity: 1, rotateX: 0 }}
          exit={{ y: 140, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 110, damping: 16 }}
          style={{ transformPerspective: 800 }}
          className="fixed inset-x-0 bottom-[5.6rem] z-30 mx-auto w-[min(100%-1.5rem,44rem)]"
        >
          <div className="glass-gold flex items-center gap-3 rounded-[1.6rem] bg-gradient-to-l from-night-800/95 via-violet-950/95 to-night-800/95 p-2 pe-3 shadow-[0_0_30px_rgb(255_201_40/.3)]">
            <img loading="lazy" decoding="async" src={it.image} alt="" className="h-16 w-24 shrink-0 rounded-2xl object-cover sm:h-20 sm:w-32" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate text-lg font-extrabold sm:text-xl">♫ {it.title}</span>
                {p.playing && <Bars className="h-4 shrink-0 text-gold-300" />}
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={p.line ?? 'meta'}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  aria-live="polite"
                  className={`truncate text-sm ${p.line ? 'font-extrabold text-gold-200' : 'text-lilac'}`}
                >
                  {p.loading ? 'بنجهّز الأنشودة…' : p.error ? 'مقدرناش نشغّلها، جرّب تاني' : (p.line ?? [it.artist, it.subtitle].filter(Boolean).join(' • '))}
                </motion.p>
              </AnimatePresence>
              <div className="mt-1 flex min-w-0 items-center gap-2 text-xs text-lilac" dir="ltr">
                <span>{clock(p.time)}</span>
                <input
                  type="range"
                  min={0}
                  max={p.duration || 1}
                  step={0.1}
                  value={p.time}
                  onChange={(e) => p.seek(+e.target.value)}
                  aria-label="مكان الأنشودة"
                  style={{ background: `linear-gradient(to right, var(--color-gold-400) ${pct}%, rgb(255 255 255 / .2) ${pct}%)` }}
                  className="h-1.5 w-full min-w-0 flex-1 cursor-pointer appearance-none rounded-full [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gold-200 [&::-webkit-slider-thumb]:shadow-[0_0_8px_#ffc928]"
                />
                <span>{clock(p.duration)}</span>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1 sm:gap-2" dir="ltr">
              <Ctl label={p.muted ? 'شغّل الصوت' : 'اكتم الصوت'} onClick={() => p.setMuted(!p.muted)}>
                {p.muted ? '🔇' : '🔊'}
              </Ctl>
              <motion.button
                whileTap={{ scale: 0.85 }}
                onClick={p.toggle}
                disabled={p.loading}
                aria-label={p.playing ? 'إيقاف مؤقت' : 'تشغيل'}
                className="btn-gold grid h-12 w-12 place-items-center rounded-full text-xl font-extrabold sm:h-14 sm:w-14 sm:text-2xl"
              >
                {p.loading ? '…' : p.playing ? '❚❚' : '▶'}
              </motion.button>
              <Ctl label="اللي بعدها" onClick={p.next}>
                ⏭
              </Ctl>
              <Ctl label={p.repeat ? 'إلغاء التكرار' : 'كرّر الأنشودة'} onClick={() => p.setRepeat(!p.repeat)} on={p.repeat}>
                🔁
              </Ctl>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Ctl({ label, onClick, on, children }: { label: string; onClick: () => void; on?: boolean; children: React.ReactNode }) {
  return (
    <motion.button
      whileTap={{ scale: 0.8 }}
      onClick={onClick}
      aria-label={label}
      aria-pressed={on}
      title={label}
      className={`hidden h-9 w-9 place-items-center rounded-full text-lg transition sm:grid ${on ? 'bg-gold-400/30 ring-1 ring-gold-300' : 'hover:bg-white/10'} [&:nth-child(3)]:grid`}
    >
      {children}
    </motion.button>
  )
}
