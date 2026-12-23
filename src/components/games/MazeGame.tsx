import { useCallback, useEffect, useRef, useState } from 'react'
import { m as motion } from 'motion/react'
import type { MazeConfig } from '../../lib/games'
import { pop } from '../../lib/sound'
import { ar } from '../../lib/storyFormat'
import { LevelPicker } from './GameBits'

type P = { r: number; c: number }
const find = (grid: string[], ch: string): P[] => grid.flatMap((row, r) => [...row].flatMap((x, c) => (x === ch ? [{ r, c }] : [])))

// متاهة فانوس: وصّل فانوس للعلم واجمع النجوم في السكة
export default function MazeGame({ config, onWin }: { config: MazeConfig; onWin: (stars: number) => void }) {
  const [level, setLevel] = useState(0)
  return (
    <div>
      <LevelPicker count={config.levels.length} level={level} onLevel={setLevel} />
      <Maze key={level} grid={config.levels[level]} onWin={onWin} onNext={level + 1 < config.levels.length ? () => setLevel(level + 1) : undefined} />
    </div>
  )
}

const DIRS = { up: { r: -1, c: 0 }, down: { r: 1, c: 0 }, left: { r: 0, c: -1 }, right: { r: 0, c: 1 } } as const
type Dir = keyof typeof DIRS

function Maze({ grid, onWin, onNext }: { grid: string[]; onWin: (stars: number) => void; onNext?: () => void }) {
  const rows = grid.length
  const cols = grid[0].length
  const [pos, setPos] = useState<P>(() => find(grid, 'S')[0])
  const [stars] = useState(() => find(grid, '*'))
  const [got, setGot] = useState<Set<string>>(new Set())
  const [won, setWon] = useState(false)
  const [bump, setBump] = useState(0)
  const state = useRef({ pos, got, won })
  useEffect(() => {
    state.current = { pos, got, won }
  })

  const move = useCallback(
    (d: Dir) => {
      const { pos, got, won } = state.current
      if (won) return
      const n = { r: pos.r + DIRS[d].r, c: pos.c + DIRS[d].c }
      const cell = grid[n.r]?.[n.c]
      if (!cell || cell === '#') {
        setBump((b) => b + 1)
        return
      }
      setPos(n)
      let g = got
      if (cell === '*' && !got.has(`${n.r},${n.c}`)) {
        g = new Set(got).add(`${n.r},${n.c}`)
        setGot(g)
        pop(1.8)
      } else pop(1.1)
      if (cell === 'E') {
        setWon(true)
        onWin(stars.length ? 1 + Math.round((g.size / stars.length) * 2) : 3)
      }
    },
    [grid, onWin, stars.length],
  )

  // الكيبورد
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const d = ({ ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' } as Record<string, Dir>)[e.key]
      if (d) {
        e.preventDefault()
        move(d)
      }
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [move])

  // السحب بالصباع على المتاهة
  const start = useRef<{ x: number; y: number } | null>(null)
  const onUp = (e: React.PointerEvent) => {
    if (!start.current) return
    const dx = e.clientX - start.current.x
    const dy = e.clientY - start.current.y
    start.current = null
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up')
  }

  const cell = 100 / cols
  return (
    <div className="mx-auto max-w-xl">
      <p className="mb-3 text-center text-lg font-bold text-gold-200">
        ⭐ {ar(got.size)} / {ar(stars.length)} · حرّك بالأسهم أو اسحب بصباعك
      </p>
      <motion.div
        dir="ltr"
        animate={bump ? { x: bump % 2 ? [0, -6, 6, -3, 0] : [0, 6, -6, 3, 0] } : {}}
        transition={{ duration: 0.3 }}
        onPointerDown={(e) => (start.current = { x: e.clientX, y: e.clientY })}
        onPointerUp={onUp}
        className="relative touch-none overflow-hidden rounded-3xl border-4 border-gold-400/70 bg-[#8fd06a] select-none"
        style={{ aspectRatio: `${cols} / ${rows}` }}
        role="application"
        aria-label="المتاهة"
      >
        {grid.flatMap((row, r) =>
          [...row].map((ch, c) =>
            ch === '#' ? (
              <span
                key={`${r}-${c}`}
                className="absolute rounded-md bg-[radial-gradient(circle_at_35%_30%,#4fa83a,#1f6b2a)] shadow-[inset_0_-3px_0_rgb(0_0_0/.25)]"
                style={{ left: `${c * cell}%`, top: `${(r * 100) / rows}%`, width: `${cell}%`, height: `${100 / rows}%` }}
              />
            ) : ch === '*' && !got.has(`${r},${c}`) ? (
              <span key={`${r}-${c}`} className="absolute grid place-items-center text-2xl sm:text-3xl" style={{ left: `${c * cell}%`, top: `${(r * 100) / rows}%`, width: `${cell}%`, height: `${100 / rows}%` }}>
                ⭐
              </span>
            ) : ch === 'E' ? (
              <span key={`${r}-${c}`} className="absolute grid place-items-center text-2xl sm:text-3xl" style={{ left: `${c * cell}%`, top: `${(r * 100) / rows}%`, width: `${cell}%`, height: `${100 / rows}%` }}>
                🏁
              </span>
            ) : null,
          ),
        )}
        <motion.img
          src="/img/mascot.webp"
          alt="فانوس"
          className="mascot-img absolute p-0.5"
          animate={{ left: `${pos.c * cell}%`, top: `${(pos.r * 100) / rows}%` }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          style={{ width: `${cell}%`, height: `${100 / rows}%`, objectFit: 'contain' }}
        />
      </motion.div>

      {/* أسهم للموبايل */}
      <div dir="ltr" className="mx-auto mt-4 grid w-48 grid-cols-3 gap-2">
        {(
          [
            [null, 'up', '⬆️'],
            ['left', null, '⬅️'],
            ['right', null, '➡️'],
            [null, 'down', '⬇️'],
          ] as const
        ).map(([h, v, icon]) => {
          const d = (h ?? v) as Dir
          const place = { up: 'col-start-2', left: 'col-start-1 row-start-2', right: 'col-start-3 row-start-2', down: 'col-start-2 row-start-3' }[d]
          return (
            <button key={d} onClick={() => move(d)} aria-label={{ up: 'فوق', down: 'تحت', left: 'شمال', right: 'يمين' }[d]} className={`${place} grid aspect-square place-items-center rounded-2xl border-2 border-gold-400/50 bg-night-800/80 text-2xl active:scale-90`}>
              {icon}
            </button>
          )
        })}
      </div>

      {won && (
        <div className="mt-4 text-center">
          <p className="text-2xl font-extrabold text-gold-200">🎉 فانوس وصل!</p>
          {onNext && (
            <button onClick={() => (pop(), onNext())} className="btn-gold mt-3 rounded-full px-8 py-2 text-xl font-extrabold">
              المرحلة الجاية ⬅
            </button>
          )}
        </div>
      )}
    </div>
  )
}
