import { ar } from '../../lib/storyFormat'
import { pop } from '../../lib/sound'

// اختيار المرحلة (سهل / متوسط / صعب)
const NAMES = ['سهل', 'متوسط', 'صعب', 'خارق']
export function LevelPicker({ count, level, onLevel }: { count: number; level: number; onLevel: (n: number) => void }) {
  if (count < 2) return null
  return (
    <div role="radiogroup" aria-label="المرحلة" className="mb-4 flex flex-wrap justify-center gap-2">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          role="radio"
          aria-checked={i === level}
          onClick={() => (pop(), onLevel(i))}
          className={`rounded-full border-2 px-4 py-1.5 text-base font-extrabold transition ${
            i === level ? 'btn-gold border-gold-200' : 'border-gold-400/40 bg-night-800/70 text-gold-100 hover:border-gold-300'
          }`}
        >
          {NAMES[i] ?? `مرحلة ${ar(i + 1)}`}
        </button>
      ))}
    </div>
  )
}

// شريط الوقت
export function TimeBar({ left, total }: { left: number; total: number }) {
  const pct = (left / total) * 100
  return (
    <div className="mx-auto flex max-w-xl items-center gap-3" aria-label={`فاضل ${left} ثانية`}>
      <span className="text-2xl">⏱️</span>
      <div className="h-3 flex-1 overflow-hidden rounded-full bg-night-900/80 ring-1 ring-gold-400/40">
        <div
          className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${pct < 25 ? 'bg-rose-500' : 'bg-gradient-to-l from-gold-200 to-gold-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-10 text-center text-xl font-extrabold text-gold-200">{ar(left)}</span>
    </div>
  )
}

// زرار ابدأ كبير قبل الألعاب اللي فيها وقت
export function StartButton({ onStart, hint }: { onStart: () => void; hint: string }) {
  return (
    <div className="grid min-h-64 place-items-center text-center">
      <div>
        <p className="mb-4 text-xl font-bold text-gold-100">{hint}</p>
        <button onClick={() => (pop(), onStart())} className="btn-gold rounded-full px-10 py-3 text-2xl font-extrabold shadow-[0_0_30px_rgb(255_201_40/.6)]">
          ▶ ابدأ
        </button>
      </div>
    </div>
  )
}
