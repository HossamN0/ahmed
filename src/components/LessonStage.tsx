import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, m as motion } from 'motion/react'
import type { Lesson } from '../lib/lessonLogic'
import EmojiGroup from './EmojiGroup'
import Coin3D, { COIN_COLORS } from './fx/Coin3D'
import { speak } from '../lib/sound'

const STEP_MS = 2800

// "شاهد وتعلّم": عرض متحرك بصوت الراوي بدل الفيديو (لحد ما الفيديوهات الحقيقية تترفع على الباك إند)
export default function LessonStage({ lesson, onDone }: { lesson: Lesson; onDone: () => void }) {
  const { item, examples, list, numbers } = lesson
  const english = list.lang === 'en-US'
  const intro = numbers ? `هذا هو الرقم ${item.name}` : english ? `This is the letter ${item.char}` : `هذا هو حرف ${item.name}`
  const steps = [
    { kind: 'char' as const, say: intro, lang: list.lang },
    ...examples.map((e) => ({
      kind: 'ex' as const,
      ex: e,
      say: english ? `${item.char}, ${e.say}` : e.say,
      lang: list.lang,
    })),
    { kind: 'all' as const, say: english ? 'Great job!' : 'أحسنت! برافو', lang: list.lang },
  ]
  const total = steps.length * STEP_MS

  const [playing, setPlaying] = useState(false)
  const [step, setStep] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [muted, setMuted] = useState(false)
  const start = useRef(0)
  const color = COIN_COLORS[lesson.index % COIN_COLORS.length]

  useEffect(() => {
    if (!playing) return
    start.current = performance.now() - step * STEP_MS
    let raf = 0
    let lastStep = -1
    const tick = () => {
      const t = performance.now() - start.current
      const s = Math.min(steps.length - 1, Math.floor(t / STEP_MS))
      setElapsed(Math.min(t, total))
      if (s !== lastStep) {
        lastStep = s
        setStep(s)
        if (!muted) speak(steps[s].say, steps[s].lang)
      }
      if (t >= total) {
        setPlaying(false)
        setStep(steps.length - 1)
        onDone()
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing])

  const fmt = (ms: number) => {
    const s = Math.floor(ms / 1000)
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  }
  const cur = steps[step]

  return (
    <div className="glass-gold relative mx-auto mt-8 max-w-5xl overflow-hidden rounded-[2rem] p-0">
      {/* المسرح */}
      <div className="relative aspect-[16/8] overflow-hidden bg-[linear-gradient(180deg,#2b4fbf_0%,#3d6fe0_45%,#7fb2ff_100%)] sm:aspect-[16/7]">
        {/* سحاب ونجوم */}
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute h-28 w-52 bg-[radial-gradient(closest-side,rgb(255_255_255/.5)_40%,transparent)]"
            style={{ top: `${10 + (i % 3) * 18}%`, left: `${i * 22 - 10}%` }}
            animate={{ x: [0, 40, 0] }}
            transition={{ duration: 8 + i, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
        <span className="absolute top-[8%] right-[10%] text-4xl">🌙</span>
        <div className="absolute inset-x-0 bottom-0 h-[22%] bg-gradient-to-t from-green-700 to-green-500/80" />
        <div className="absolute bottom-[13%] left-1/2 h-9 w-[55%] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(255_217_92/.5)_50%,transparent)]" />

        <div className="absolute inset-0 grid place-items-center" style={{ perspective: 900 }}>
          <AnimatePresence mode="wait">
            {cur.kind === 'char' && (
              <motion.div
                key="char"
                initial={{ scale: 0, rotateY: -180 }}
                animate={{ scale: 1, rotateY: 0 }}
                exit={{ scale: 0, rotateY: 180 }}
                transition={{ type: 'spring', stiffness: 110, damping: 12 }}
              >
                <motion.div animate={{ y: [0, -14, 0] }} transition={{ duration: 2, repeat: Infinity }}>
                  <Coin3D char={item.char} color={color} className="w-36 sm:w-56" charClass="text-7xl sm:text-9xl" />
                </motion.div>
              </motion.div>
            )}
            {cur.kind === 'ex' && (
              <motion.div
                key={cur.ex.label}
                initial={{ x: 200, opacity: 0, rotateY: 60 }}
                animate={{ x: 0, opacity: 1, rotateY: 0 }}
                exit={{ x: -200, opacity: 0, rotateY: -60 }}
                transition={{ type: 'spring', stiffness: 90, damping: 14 }}
                className="flex items-center gap-4 sm:gap-8"
              >
                <Coin3D char={item.char} color={color} className="w-20 sm:w-32" charClass="text-4xl sm:text-6xl" />
                <div className="text-center">
                  <motion.div animate={{ y: [0, -12, 0], rotate: [0, -5, 5, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
                    <EmojiGroup emoji={cur.ex.emoji} count={cur.ex.count} size="text-6xl sm:text-8xl" />
                  </motion.div>
                  <p className="mt-2 rounded-full bg-night-900/80 px-4 py-1 text-2xl font-extrabold sm:text-4xl">{cur.ex.label}</p>
                </div>
              </motion.div>
            )}
            {cur.kind === 'all' && (
              <motion.div key="all" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="flex items-end gap-3 sm:gap-6">
                {examples.map((e, i) => (
                  <motion.span
                    key={i}
                    className="text-5xl sm:text-7xl"
                    animate={{ y: [0, -20, 0] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                  >
                    {e.emoji}
                  </motion.span>
                ))}
                <motion.img
                  src="/img/mascot.webp"
                  alt=""
                  className="mascot-img h-24 sm:h-36"
                  animate={{ rotate: [-10, 10, -10] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* زرار التشغيل */}
        <AnimatePresence>
          {!playing && (
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              whileHover={{ scale: 1.12 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                if (elapsed >= total) {
                  setStep(0)
                  setElapsed(0)
                }
                setPlaying(true)
              }}
              aria-label="شغّل الدرس"
              className="absolute inset-0 m-auto grid h-24 w-24 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff3b0,#ffc928_50%,#e09a00)] text-5xl text-white shadow-[0_0_60px_rgb(255_201_40/.9)] sm:h-32 sm:w-32"
            >
              {elapsed >= total ? '↻' : '▶'}
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* شريط التحكم */}
      <div dir="ltr" className="flex items-center gap-3 bg-night-900/90 px-4 py-2">
        <button onClick={() => setMuted((m) => !m)} aria-label="الصوت" className="glass-gold grid h-9 w-9 place-items-center rounded-full">
          {muted ? '🔇' : '🔊'}
        </button>
        <div className="relative h-2 flex-1 rounded-full bg-night-700">
          <div className="absolute inset-y-0 left-0 rounded-full bg-gold-400" style={{ width: `${(elapsed / total) * 100}%` }} />
          <div
            className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-100 shadow-[0_0_10px_#ffc928]"
            style={{ left: `${(elapsed / total) * 100}%` }}
          />
        </div>
        <span className="text-sm tabular-nums">
          {fmt(elapsed)} / {fmt(total)}
        </span>
        <span dir="rtl" className="glass-gold hidden rounded-full px-3 py-0.5 text-sm font-bold sm:inline">
          ▶ شاهد وتعلّم
        </span>
      </div>
    </div>
  )
}
