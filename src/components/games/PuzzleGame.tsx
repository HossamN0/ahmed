import { useState } from 'react'
import { m as motion } from 'motion/react'
import type { PuzzleConfig } from '../../lib/games'
import { shuffle } from '../../lib/games'
import { pop } from '../../lib/sound'
import { ar } from '../../lib/storyFormat'

// بازل: الصورة متقطّعة قطع، دوس على قطعتين علشان تبدّلهم لحد ما الصورة تكمل
export default function PuzzleGame({ config, onWin }: { config: PuzzleConfig; onWin: (stars: number) => void }) {
  const [img, setImg] = useState(() => Math.floor(Math.random() * config.images.length))
  return (
    <div>
      <div className="mb-4 flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="اختار الصورة">
        {config.images.map((src, i) => (
          <button
            key={src}
            role="radio"
            aria-checked={i === img}
            aria-label={`صورة ${ar(i + 1)}`}
            onClick={() => (pop(), setImg(i))}
            className={`h-12 w-20 overflow-hidden rounded-xl border-2 transition sm:h-14 sm:w-24 ${i === img ? 'border-gold-300 shadow-[0_0_16px_rgb(255_201_40/.7)]' : 'border-gold-400/30 opacity-70 hover:opacity-100'}`}
          >
            <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
      <Board key={img} src={config.images[img]} cols={config.cols} rows={config.rows} onWin={onWin} />
    </div>
  )
}

// خلط مضمون إن ولا قطعة في مكانها الصح
function scramble(n: number) {
  let order: number[]
  do order = shuffle(Array.from({ length: n }, (_, i) => i))
  while (order.some((v, i) => v === i))
  return order
}

function Board({ src, cols, rows, onWin }: { src: string; cols: number; rows: number; onWin: (stars: number) => void }) {
  const n = cols * rows
  const [order, setOrder] = useState(() => scramble(n))
  const [picked, setPicked] = useState<number | null>(null)
  const [swaps, setSwaps] = useState(0)
  const [hint, setHint] = useState(false)
  const done = order.every((v, i) => v === i)

  const tap = (pos: number) => {
    if (done) return
    if (picked === null) return (pop(1.1), setPicked(pos))
    if (picked === pos) return setPicked(null)
    const next = [...order]
    ;[next[picked], next[pos]] = [next[pos], next[picked]]
    setOrder(next)
    setPicked(null)
    const s = swaps + 1
    setSwaps(s)
    pop(next[pos] === pos || next[picked] === picked ? 1.6 : 1.2)
    if (next.every((v, i) => v === i)) onWin(s <= n - 1 ? 3 : s <= n * 1.6 ? 2 : 1)
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-center gap-4">
        <p className="text-lg font-bold text-gold-200">التبديلات: {ar(swaps)}</p>
        <button
          onPointerDown={() => setHint(true)}
          onPointerUp={() => setHint(false)}
          onPointerLeave={() => setHint(false)}
          className="rounded-full border-2 border-gold-400/50 bg-night-800/70 px-4 py-1 font-bold text-gold-100"
        >
          👀 دوس كده وشوف الصورة
        </button>
      </div>
      <div className="relative mx-auto max-w-2xl overflow-hidden rounded-3xl border-4 border-gold-400/70 shadow-[0_0_40px_rgb(255_201_40/.35)]">
        <div className="grid gap-0.5 bg-night-950" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, aspectRatio: `${cols * 4} / ${rows * 3}` }}>
          {order.map((piece, pos) => {
            const x = piece % cols
            const y = Math.floor(piece / cols)
            const right = piece === pos
            return (
              <motion.button
                layout
                key={piece}
                type="button"
                onClick={() => tap(pos)}
                aria-label={`قطعة ${ar(piece + 1)}${right ? ' (في مكانها)' : ''}`}
                aria-pressed={picked === pos}
                transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                className={`relative ${picked === pos ? 'z-10 ring-4 ring-gold-300' : ''}`}
                style={{
                  backgroundImage: `url(${src})`,
                  backgroundSize: `${cols * 100}% ${rows * 100}%`,
                  backgroundPosition: `${cols > 1 ? (x / (cols - 1)) * 100 : 0}% ${rows > 1 ? (y / (rows - 1)) * 100 : 0}%`,
                  scale: picked === pos ? 0.92 : 1,
                }}
              >
                {right && !done && <span className="absolute top-1 right-1 rounded-full bg-green-500 px-1.5 text-xs font-extrabold">✓</span>}
              </motion.button>
            )
          })}
        </div>
        {hint && <img src={src} alt="" className="absolute inset-0 h-full w-full object-fill" />}
      </div>
    </div>
  )
}
