import { useMemo } from 'react'

// خلفية السما: نجوم بتلمع + سحاب في الأطراف
export default function StarryBackground() {
  const stars = useMemo(
    () =>
      Array.from({ length: 90 }, (_, i) => ({
        id: i,
        top: Math.random() * 100,
        left: Math.random() * 100,
        size: Math.random() * 2.5 + 1,
        delay: Math.random() * 3,
        gold: Math.random() > 0.6,
      })),
    [],
  )

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#1b2577_0%,#0b1242_45%,#070b2e_100%)]" />
      {stars.map((s) => (
        <span
          key={s.id}
          className={`animate-twinkle absolute rounded-full ${s.gold ? 'bg-gold-300' : 'bg-white'}`}
          style={{ top: `${s.top}%`, left: `${s.left}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}
        />
      ))}
      {/* سحاب */}
      <div className="absolute -bottom-24 -left-32 h-96 w-96 rounded-full bg-gold-300/25 blur-3xl" />
      <div className="absolute -bottom-24 -right-32 h-96 w-96 rounded-full bg-gold-300/25 blur-3xl" />
      <div className="absolute bottom-1/3 -left-40 h-80 w-80 rounded-full bg-night-700/70 blur-2xl" />
      <div className="absolute bottom-1/3 -right-40 h-80 w-80 rounded-full bg-night-700/70 blur-2xl" />
    </div>
  )
}
