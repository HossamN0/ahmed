import { useState } from 'react'
import { m as motion } from 'motion/react'
import type { RaceConfig } from '../../lib/games'
import { shuffle } from '../../lib/games'
import { pop } from '../../lib/sound'
import { ar } from '../../lib/storyFormat'
import { StartButton, TimeBar } from './GameBits'
import useCountdown from '../../lib/useCountdown'

const COLORS = ['#ff4d4d', '#ff9b3d', '#ffd23a', '#5be37a', '#4cc3ff', '#3b5bff', '#c48bff', '#ff6fb5']

// سباق الأرقام: دوس على الأرقام بالترتيب من ١ والعربية بتجري لخط النهاية
export default function RaceGame({ config, onWin }: { config: RaceConfig; onWin: (stars: number) => void }) {
  const [round, setRound] = useState(0)
  return <Round key={round} config={config} onWin={onWin} onAgain={() => setRound((r) => r + 1)} />
}

function Round({ config, onWin, onAgain }: { config: RaceConfig; onWin: (stars: number) => void; onAgain: () => void }) {
  const { count, seconds } = config
  const [nums] = useState(() => shuffle(Array.from({ length: count }, (_, i) => i + 1)))
  const [running, setRunning] = useState(false)
  const [next, setNext] = useState(1)
  const [wrong, setWrong] = useState<number | null>(null)
  const [result, setResult] = useState<'win' | 'late' | null>(null)
  const left = useCountdown(seconds, running, () => {
    setRunning(false)
    setResult('late')
    onWin(1) // حتى لو الوقت خلص بياخد نجمة على المحاولة
  })

  const tap = (n: number) => {
    if (!running) return
    if (n !== next) {
      pop(0.6)
      setWrong(n)
      setTimeout(() => setWrong(null), 400)
      return
    }
    pop(1 + n / count)
    if (n === count) {
      setRunning(false)
      setResult('win')
      onWin(left >= seconds * 0.45 ? 3 : left >= seconds * 0.15 ? 2 : 1)
    }
    setNext(n + 1)
  }

  if (!running && !result) return <StartButton onStart={() => setRunning(true)} hint={`دوس على الأرقام بالترتيب من ${ar(1)} لـ ${ar(count)} بسرعة!`} />

  const done = next - 1
  return (
    <div>
      <TimeBar left={left} total={seconds} />
      {/* الطريق */}
      <div className="relative mx-auto mt-4 h-20 max-w-2xl overflow-hidden rounded-2xl border-2 border-gold-400/50 bg-[linear-gradient(180deg,#3fa34d_0_18%,#4a4f63_18%_82%,#3fa34d_82%)]">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-[repeating-linear-gradient(90deg,#fff_0_18px,transparent_18px_36px)] opacity-70" />
        <span className="absolute top-1/2 left-2 -translate-y-1/2 text-3xl">🏁</span>
        <motion.span
          className="absolute top-1/2 text-4xl"
          animate={{ right: `calc(${(done / count) * 82}% + 0.5rem)` }}
          transition={{ type: 'spring', stiffness: 120, damping: 14 }}
          style={{ translateY: '-50%', scaleX: -1 }}
        >
          🏎️
        </motion.span>
      </div>
      <p className="mt-3 text-center text-xl font-extrabold text-gold-200">
        {result === 'win' ? '🏆 وصلت خط النهاية!' : result === 'late' ? '⏰ الوقت خلص!' : <>دوس على رقم {ar(Math.min(next, count))}</>}
      </p>
      <div className="mx-auto mt-3 grid max-w-2xl grid-cols-4 gap-2 sm:grid-cols-5 sm:gap-3">
        {nums.map((n) => {
          const hit = n < next
          return (
            <motion.button
              key={n}
              type="button"
              onClick={() => tap(n)}
              disabled={hit || !!result}
              animate={wrong === n ? { x: [0, -8, 8, -6, 6, 0] } : hit ? { scale: 0.85, opacity: 0.35 } : { scale: 1, opacity: 1 }}
              whileTap={{ scale: 0.9 }}
              className="aspect-square rounded-2xl border-2 border-white/60 text-4xl font-extrabold text-white shadow-[0_6px_0_rgb(0_0_0/.35)] sm:text-5xl"
              style={{ background: `radial-gradient(circle at 35% 30%, #fff8, ${COLORS[n % COLORS.length]} 55%)`, textShadow: '0 2px 4px #0006' }}
            >
              {hit ? '✓' : ar(n)}
            </motion.button>
          )
        })}
      </div>
      {result && (
        <div className="mt-4 text-center">
          <button onClick={() => (pop(), onAgain())} className="btn-gold rounded-full px-8 py-2 text-xl font-extrabold">
            ↻ سباق تاني
          </button>
        </div>
      )}
    </div>
  )
}
