import { m as motion } from 'motion/react'
import type { QuizVisual } from '../../api/types'
import { ar } from '../../lib/storyFormat'

// الأشكال الهندسية مرسومة SVG (خفيفة ومن غير صور)
const SHAPES: Record<string, { d: string; fill: string }> = {
  circle: { d: 'M50 8a42 42 0 1 0 0.01 0Z', fill: '#3b82f6' },
  square: { d: 'M12 12h76v76H12Z', fill: '#ef4444' },
  triangle: { d: 'M50 8 92 88H8Z', fill: '#22c55e' },
  rectangle: { d: 'M4 26h92v48H4Z', fill: '#f59e0b' },
  star: { d: 'M50 5l12.4 29.6 32 2.6-24.4 21 7.5 31.2L50 72.7 22.5 89.4 30 58.2 5.6 37.2l32-2.6Z', fill: '#facc15' },
  heart: { d: 'M50 88S8 62 8 34a20 20 0 0 1 42-10 20 20 0 0 1 42 10c0 28-42 54-42 54Z', fill: '#ec4899' },
  rhombus: { d: 'M50 4 90 50 50 96 10 50Z', fill: '#a855f7' },
  hexagon: { d: 'M28 10h44l22 40-22 40H28L6 50Z', fill: '#14b8a6' },
}

export function Shape({ name, className = 'h-20 w-20' }: { name: string; className?: string }) {
  const s = SHAPES[name] ?? SHAPES.circle
  return (
    <svg viewBox="0 0 100 100" className={className} aria-label={name}>
      <path d={s.d} fill={s.fill} stroke="#fff8" strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="38" cy="32" rx="12" ry="6" fill="#fff" opacity=".25" />
    </svg>
  )
}

// ساعة بعقربين
function Clock({ h, m }: { h: number; m: number }) {
  const hourDeg = ((h % 12) + m / 60) * 30
  const minDeg = m * 6
  return (
    <svg viewBox="0 0 200 200" className="h-48 w-48 drop-shadow-[0_0_20px_rgb(255_201_40/.5)] sm:h-56 sm:w-56" aria-label={`${h}:${m}`}>
      <circle cx="100" cy="100" r="94" fill="#fff8e1" stroke="#ffc928" strokeWidth="8" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = ((i + 1) * 30 - 90) * (Math.PI / 180)
        return (
          <text key={i} x={100 + 72 * Math.cos(a)} y={100 + 72 * Math.sin(a)} textAnchor="middle" dominantBaseline="central" fontSize="20" fontWeight="800" fill="#1e2a78">
            {ar(i + 1)}
          </text>
        )
      })}
      <line x1="100" y1="100" x2="100" y2="52" stroke="#1e2a78" strokeWidth="9" strokeLinecap="round" transform={`rotate(${hourDeg} 100 100)`} />
      <line x1="100" y1="100" x2="100" y2="28" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" transform={`rotate(${minDeg} 100 100)`} />
      <circle cx="100" cy="100" r="8" fill="#ffc928" />
    </svg>
  )
}

// مسطرة والحاجة فوقها بنفس الطول
function Ruler({ cm, item }: { cm: number; item: string }) {
  const max = 10
  return (
    <div dir="ltr" className="w-full max-w-md px-2">
      <div className="px-4">
        <div className="relative h-14" style={{ width: `${(cm / max) * 100}%` }}>
          <div className="absolute inset-y-3 left-0 right-0 rounded-full bg-gradient-to-r from-gold-300 to-gold-500 opacity-40" />
          <span className="absolute inset-0 grid place-items-center text-4xl">{item}</span>
        </div>
      </div>
      <div className="mt-1 h-12 rounded-lg border-2 border-gold-400 bg-[#fff8e1] px-[14px]">
        <div className="relative h-full">
          {Array.from({ length: max + 1 }, (_, i) => (
            <div key={i} className="absolute top-0 flex flex-col items-center" style={{ left: `${(i / max) * 100}%`, transform: 'translateX(-50%)' }}>
              <div className="h-4 w-0.5 bg-night-900" />
              <span className="text-xs font-bold text-night-900">{ar(i)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// فلوس: الجنيه عملة دهبي والباقي ورق أخضر
export function Money({ v, small }: { v: number; small?: boolean }) {
  if (v === 1)
    return (
      <span className={`grid place-items-center rounded-full border-4 border-gold-200 bg-[radial-gradient(circle_at_35%_30%,#fff3b0,#f5b400_60%,#b07800)] font-extrabold text-night-900 shadow-[0_0_14px_rgb(255_201_40/.6)] ${small ? 'h-12 w-12 text-lg' : 'h-16 w-16 text-2xl'}`}>
        {ar(1)}
      </span>
    )
  const color = v >= 20 ? 'from-[#8b5cf6] to-[#5b21b6]' : v >= 10 ? 'from-[#f97316] to-[#c2410c]' : 'from-[#22c55e] to-[#15803d]'
  return (
    <span className={`grid place-items-center rounded-lg border-2 border-white/60 bg-gradient-to-br ${color} font-extrabold text-white shadow-lg ${small ? 'h-12 w-20 text-lg' : 'h-16 w-28 text-2xl'}`}>
      {ar(v)} ج
    </span>
  )
}

export default function Visual({ v }: { v: QuizVisual }) {
  switch (v.kind) {
    case 'emoji':
      return <p className="text-center text-5xl leading-snug tracking-wider sm:text-6xl">{v.text}</p>
    case 'big':
      return <p className="text-glow text-center text-6xl text-gold-300 font-extrabold sm:text-7xl">{v.text}</p>
    case 'shape':
      return (
        <motion.div animate={{ rotate: [0, -6, 6, 0] }} transition={{ duration: 3, repeat: Infinity }}>
          <Shape name={v.shape} className="h-36 w-36 sm:h-44 sm:w-44" />
        </motion.div>
      )
    case 'clock':
      return <Clock h={v.h} m={v.m} />
    case 'ruler':
      return <Ruler cm={v.cm} item={v.item} />
    case 'money':
      return (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {v.amounts.map((a, i) => (
            <motion.span key={i} initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.12 }}>
              <Money v={a} />
            </motion.span>
          ))}
        </div>
      )
  }
}
