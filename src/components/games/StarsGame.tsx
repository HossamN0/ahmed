import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, m as motion } from 'motion/react'
import type { StarsConfig } from '../../lib/games'
import { pop } from '../../lib/sound'
import { ar } from '../../lib/storyFormat'
import { StartButton, TimeBar } from './GameBits'
import useCountdown from '../../lib/useCountdown'

type Thing = { id: number; x: number; face: string; trap: boolean; dur: number }

// صيد النجوم: النجوم بتطلع من البحيرة، اصطاد اللي تقدر عليه قبل الوقت ما يخلص (وابعد عن السحاب)
export default function StarsGame({ config, onWin }: { config: StarsConfig; onWin: (stars: number) => void }) {
  const [round, setRound] = useState(0)
  return <Round key={round} config={config} onWin={onWin} onAgain={() => setRound((r) => r + 1)} />
}

function Round({ config, onWin, onAgain }: { config: StarsConfig; onWin: (stars: number) => void; onAgain: () => void }) {
  const [running, setRunning] = useState(false)
  const [over, setOver] = useState(false)
  const [things, setThings] = useState<Thing[]>([])
  const [score, setScore] = useState(0)
  const [boom, setBoom] = useState<{ id: number; x: number; y: number; good: boolean } | null>(null)
  const nextId = useRef(0)
  const scoreRef = useRef(0)

  const left = useCountdown(config.seconds, running, () => {
    setRunning(false)
    setOver(true)
    setThings([])
    const s = scoreRef.current
    onWin(s >= config.goal ? 3 : s >= Math.ceil(config.goal * 0.6) ? 2 : 1)
  })

  // كل شوية حاجة جديدة بتطلع
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      const trap = config.traps.length > 0 && Math.random() < 0.22
      const pool = trap ? config.traps : config.stars
      const id = nextId.current++
      setThings((list) => [...list.slice(-8), { id, x: 6 + Math.random() * 82, face: pool[Math.floor(Math.random() * pool.length)], trap, dur: 3.2 + Math.random() * 1.6 }])
    }, 650)
    return () => clearInterval(t)
  }, [running, config.stars, config.traps])

  const catchIt = (t: Thing, e: React.PointerEvent) => {
    const box = (e.currentTarget.closest('[data-pond]') as HTMLElement).getBoundingClientRect()
    setBoom({ id: t.id, x: e.clientX - box.left, y: e.clientY - box.top, good: !t.trap })
    setThings((list) => list.filter((x) => x.id !== t.id))
    const s = Math.max(0, scoreRef.current + (t.trap ? -1 : 1))
    scoreRef.current = s
    setScore(s)
    pop(t.trap ? 0.6 : 1.5)
  }

  if (!running && !over) return <StartButton onStart={() => setRunning(true)} hint={`اصطاد ${ar(config.goal)} نجمة في ${ar(config.seconds)} ثانية — وابعد عن ${config.traps.join(' ')}`} />

  return (
    <div>
      <div className="mb-3 flex flex-col gap-2">
        <TimeBar left={left} total={config.seconds} />
        <p className="text-center text-xl font-extrabold text-gold-200">
          ⭐ {ar(score)} / {ar(config.goal)}
        </p>
      </div>
      <div data-pond className="relative mx-auto aspect-[4/3] max-w-2xl touch-none overflow-hidden rounded-3xl border-4 border-gold-400/60 bg-[linear-gradient(180deg,#0d1450_0%,#1d2a8a_55%,#16608a_75%,#0f4a6b_100%)] select-none sm:aspect-[16/9]">
        <span className="absolute top-4 left-6 text-4xl">🌙</span>
        <span className="absolute right-0 bottom-0 left-0 h-[22%] bg-[linear-gradient(180deg,#2b7fb0,#0f4a6b)] opacity-80" />
        <span className="absolute bottom-[6%] left-[10%] text-3xl">🪷</span>
        <span className="absolute right-[12%] bottom-[8%] text-4xl">🦊</span>
        <AnimatePresence>
          {things.map((t) => (
            // بنحرّك بـ transform (مش top) علشان الحركة تبقى ناعمة على الموبايل
            <motion.div
              key={t.id}
              initial={{ y: '88%', opacity: 0, scale: 0.6 }}
              animate={{ y: '-20%', opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.2 }}
              transition={{ duration: t.dur, ease: 'linear', opacity: { duration: 0.3 }, scale: { duration: 0.3 } }}
              onAnimationComplete={() => setThings((list) => list.filter((x) => x.id !== t.id))}
              className="pointer-events-none absolute top-0 h-full w-16 -translate-x-1/2 will-change-transform sm:w-20"
              style={{ left: `${t.x}%` }}
            >
              <button
                type="button"
                aria-label={t.trap ? 'سحابة' : 'نجمة'}
                onPointerDown={(e) => catchIt(t, e)}
                className={`pointer-events-auto grid h-16 w-16 place-items-center text-5xl drop-shadow-[0_0_10px_rgb(255_220_80/.8)] sm:h-20 sm:w-20 sm:text-6xl ${t.trap ? '' : 'animate-[spin_4s_linear_infinite]'}`}
              >
                {t.face}
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
        <AnimatePresence>
          {boom && (
            <motion.span
              key={boom.id}
              initial={{ opacity: 1, y: 0, scale: 0.8 }}
              animate={{ opacity: 0, y: -50, scale: 1.4 }}
              transition={{ duration: 0.7 }}
              className={`pointer-events-none absolute text-2xl font-extrabold ${boom.good ? 'text-gold-200' : 'text-rose-400'}`}
              style={{ left: boom.x, top: boom.y }}
            >
              {boom.good ? '+١' : '-١'}
            </motion.span>
          )}
        </AnimatePresence>
        {over && (
          <div className="absolute inset-0 grid place-items-center bg-night-950/60 text-center">
            <div>
              <p className="text-3xl font-extrabold text-gold-200">اصطدت {ar(score)} نجمة!</p>
              <button onClick={() => (pop(), onAgain())} className="btn-gold mt-4 rounded-full px-8 py-2 text-xl font-extrabold">
                ↻ العب تاني
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
