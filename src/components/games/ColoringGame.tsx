import { useState } from 'react'
import { m as motion } from 'motion/react'
import type { ColoringConfig } from '../../lib/games'
import { pop } from '../../lib/sound'
import { ar } from '../../lib/storyFormat'

// تلوين: اختار لون ودوس على أي جزء في الرسمة
export default function ColoringGame({ config, onWin }: { config: ColoringConfig; onWin: (stars: number) => void }) {
  const [pic, setPic] = useState(0)
  return (
    <div>
      <div className="mb-4 flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="اختار الرسمة">
        {config.pictures.map((p, i) => (
          <button
            key={p.name}
            role="radio"
            aria-checked={i === pic}
            onClick={() => (pop(), setPic(i))}
            className={`rounded-full border-2 px-4 py-1.5 text-base font-extrabold transition ${i === pic ? 'btn-gold border-gold-200' : 'border-gold-400/40 bg-night-800/70 text-gold-100'}`}
          >
            {p.name}
          </button>
        ))}
      </div>
      <Canvas key={pic} regions={config.pictures[pic].regions} palette={config.palette} onWin={onWin} />
    </div>
  )
}

function Canvas({ regions, palette, onWin }: { regions: string[]; palette: string[]; onWin: (stars: number) => void }) {
  const [color, setColor] = useState(palette[0])
  const [fills, setFills] = useState<(string | null)[]>(() => regions.map(() => null))
  const [sent, setSent] = useState(false)
  const filled = fills.filter(Boolean).length
  const all = filled === regions.length

  const paint = (i: number) => {
    pop(1.3)
    setFills((f) => f.map((c, j) => (j === i ? color : c)))
  }

  return (
    <div className="mx-auto grid max-w-3xl items-start gap-4 sm:grid-cols-[1fr_auto]">
      <div className="overflow-hidden rounded-3xl border-4 border-gold-400/70 bg-white shadow-[0_0_40px_rgb(255_201_40/.3)]">
        <svg viewBox="0 0 200 200" className="block w-full touch-manipulation" role="img" aria-label="الرسمة">
          {regions.map((d, i) => (
            <path
              key={i}
              d={d}
              fillRule="evenodd"
              fill={fills[i] ?? '#ffffff'}
              stroke="#1d1b3a"
              strokeWidth={2.2}
              strokeLinejoin="round"
              onClick={() => paint(i)}
              className="cursor-pointer transition-[fill] duration-300 hover:opacity-90"
            />
          ))}
        </svg>
      </div>
      <div className="flex flex-col items-center gap-3">
        <div role="radiogroup" aria-label="الألوان" className="grid grid-cols-5 gap-2 sm:grid-cols-2">
          {palette.map((c) => (
            <motion.button
              key={c}
              role="radio"
              aria-checked={c === color}
              aria-label={`لون ${c}`}
              onClick={() => (pop(1.8), setColor(c))}
              animate={{ scale: c === color ? 1.2 : 1 }}
              className={`h-11 w-11 rounded-full border-4 shadow-[0_4px_0_rgb(0_0_0/.3)] ${c === color ? 'border-gold-200' : 'border-white/40'}`}
              style={{ background: c }}
            />
          ))}
        </div>
        <button
          onClick={() => (pop(), setFills(regions.map(() => null)), setSent(false))}
          className="rounded-full border-2 border-gold-400/50 bg-night-800/70 px-4 py-1.5 font-bold text-gold-100"
        >
          🧽 امسح
        </button>
        <button
          disabled={!all || sent}
          onClick={() => {
            setSent(true)
            onWin(3)
          }}
          className="btn-gold rounded-full px-6 py-2 text-lg font-extrabold disabled:opacity-40"
        >
          {all ? '✨ خلصت!' : `لوّن كل الأجزاء (${ar(filled)}/${ar(regions.length)})`}
        </button>
      </div>
    </div>
  )
}
