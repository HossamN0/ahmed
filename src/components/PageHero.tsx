import type { ReactNode } from 'react'
import { m as motion } from 'motion/react'
import HeroTitle from './fx/HeroTitle'
import Mascot from './fx/Mascot'
import { fadeUp } from './fx/fadeUp'
import useScrollAway from './fx/useScrollAway'

const decorColors = ['text-sky-400', 'text-rose-400', 'text-green-400', 'text-gold-300', 'text-teal-300', 'text-red-400', 'text-violet-300']
// أماكن الرموز حوالين العنوان (نسبة من عرض/طول الجزء اللي فوق)
const decorSpots = [
  { top: '16%', left: '12%' },
  { top: '12%', left: '80%' },
  { top: '55%', left: '6%' },
  { top: '60%', left: '90%' },
  { top: '78%', left: '22%' },
  { top: '30%', left: '94%' },
  { top: '82%', left: '72%' },
]

// الجزء اللي فوق في الصفحات الداخلية: عنوان 3D + فانوس + رموز بتطفو + سطور تحت العنوان
export default function PageHero({
  title,
  decor,
  subtitle,
  children,
}: {
  title: string
  decor: string[]
  subtitle?: string
  children?: ReactNode // سطور إضافية بين العنوان والسطر الصغير
}) {
  const hero = useScrollAway<HTMLElement>()
  return (
    <motion.section ref={hero.ref} style={hero.style} className="relative pt-10 text-center">
      {decor.map((d, i) => (
        <motion.span
          key={i}
          aria-hidden
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1, y: [0, -16, 0], rotate: [0, i % 2 ? 12 : -12, 0] }}
          transition={{
            opacity: { delay: 0.8 + i * 0.1 },
            scale: { type: 'spring', delay: 0.8 + i * 0.1 },
            y: { duration: 3 + i * 0.4, repeat: Infinity, ease: 'easeInOut' },
            rotate: { duration: 4 + i * 0.3, repeat: Infinity, ease: 'easeInOut' },
          }}
          style={decorSpots[i % decorSpots.length]}
          className={`pointer-events-none absolute text-3xl font-extrabold drop-shadow-[0_4px_0_rgb(0_0_0/.35)] sm:text-5xl ${decorColors[i % decorColors.length]}`}
        >
          {d}
        </motion.span>
      ))}

      <div className="flex items-center justify-center gap-2">
        <HeroTitle text={title} className="max-w-[14ch] text-5xl sm:text-7xl lg:text-8xl" />
        <Mascot className="h-24 shrink-0 sm:h-40" />
      </div>
      {children}
      {subtitle && (
        <motion.p {...fadeUp(0.7)} className="mt-3 text-lg text-lilac sm:text-xl">
          ••• {subtitle} •••
        </motion.p>
      )}
    </motion.section>
  )
}
