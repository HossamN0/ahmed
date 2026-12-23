import { useRef, useState } from 'react'
import { m as motion } from 'motion/react'
import type { MemoryConfig } from '../../lib/games'
import { shuffle } from '../../lib/games'
import { pop } from '../../lib/sound'
import { ar } from '../../lib/storyFormat'
import { LevelPicker } from './GameBits'

type Card = { id: number; face: string }
const deal = (faces: string[]): Card[] => shuffle([...faces, ...faces]).map((face, id) => ({ id, face }))

// لعبة الذاكرة: اقلب كارتين، لو زي بعض يفضلوا مقلوبين
export default function MemoryGame({ config, onWin }: { config: MemoryConfig; onWin: (stars: number) => void }) {
  const [level, setLevel] = useState(0)
  const lv = config.levels[level] ?? config.levels[0]
  return (
    <div>
      <LevelPicker count={config.levels.length} level={level} onLevel={setLevel} />
      <Board key={level} faces={lv.cards} cols={lv.cols} onWin={onWin} />
    </div>
  )
}

function Board({ faces, cols, onWin }: { faces: string[]; cols: number; onWin: (stars: number) => void }) {
  const [cards] = useState(() => deal(faces))
  const [open, setOpen] = useState<number[]>([])
  const [matched, setMatched] = useState<Set<string>>(new Set())
  const [moves, setMoves] = useState(0)
  const busy = useRef(false)

  const flip = (c: Card) => {
    if (busy.current || open.includes(c.id) || matched.has(c.face)) return
    pop(1.2)
    const next = [...open, c.id]
    setOpen(next)
    if (next.length < 2) return
    const m = moves + 1
    setMoves(m)
    const [a, b] = next.map((id) => cards[id])
    if (a.face === b.face) {
      setTimeout(() => pop(1.6), 150)
      setMatched(new Set(matched).add(a.face))
      setOpen([])
      const pairs = faces.length
      if (matched.size + 1 === pairs) onWin(m <= pairs + 2 ? 3 : m <= pairs * 2 ? 2 : 1)
    } else {
      busy.current = true
      setTimeout(() => {
        setOpen([])
        busy.current = false
      }, 750)
    }
  }

  return (
    <div>
      <p className="mb-3 text-center text-lg font-bold text-gold-200">
        المحاولات: {ar(moves)} · لقيت {ar(matched.size)} من {ar(faces.length)}
      </p>
      <div className="mx-auto grid max-w-xl gap-2 sm:gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {cards.map((c, i) => {
          const up = open.includes(c.id) || matched.has(c.face)
          return (
            <motion.button
              key={c.id}
              type="button"
              onClick={() => flip(c)}
              aria-label={up ? c.face : 'كارت مقفول'}
              initial={{ opacity: 0, scale: 0.5, rotateY: 180 }}
              animate={{ opacity: 1, scale: 1, rotateY: up ? 180 : 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 18, delay: moves === 0 && !open.length ? i * 0.03 : 0 }}
              style={{ transformStyle: 'preserve-3d', transformPerspective: 600 }}
              className="relative aspect-[3/4] w-full"
            >
              {/* ظهر الكارت */}
              <span className="absolute inset-0 grid place-items-center rounded-2xl border-2 border-gold-300/70 bg-[radial-gradient(circle_at_35%_30%,#3a4bc8,#141c6b)] text-3xl text-gold-300 [backface-visibility:hidden] sm:text-4xl">
                ★
              </span>
              {/* وش الكارت */}
              <span
                className={`absolute inset-0 grid place-items-center rounded-2xl border-2 text-4xl [backface-visibility:hidden] [transform:rotateY(180deg)] sm:text-5xl ${
                  matched.has(c.face) ? 'border-green-400 bg-green-50 shadow-[0_0_18px_#22c55e]' : 'border-gold-300 bg-amber-50'
                }`}
              >
                {c.face}
              </span>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
