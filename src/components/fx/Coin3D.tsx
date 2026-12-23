import { useEffect, useRef, useState } from 'react'
import { m as motion, useMotionValue, useSpring, useTransform } from 'motion/react'

// ألوان الحروف (لون + لون أغمق للعمق)
export const COIN_COLORS: [string, string][] = [
  ['#ef3b3b', '#9e1c1c'],
  ['#2f6fff', '#1a3c9e'],
  ['#ff8a1f', '#a85200'],
  ['#9b4dff', '#5a21ab'],
  ['#25c04a', '#127028'],
  ['#14b8a6', '#0a6b61'],
  ['#ff4f8b', '#a3204f'],
]

const LAYERS = 7 // عدد طبقات سُمك العملة

// عملة ذهبية 3D حقيقية: ليها سُمك، بتميل مع الماوس، ولما تدوس عليها بتتقلب وتوريك الصورة اللي وراها
export default function Coin3D({
  char,
  color,
  back,
  backLabel,
  flipKey,
  className = '',
  charClass = 'text-5xl sm:text-6xl',
  lang,
}: {
  char: string
  color: [string, string]
  back?: string // إيموجي على ضهر العملة
  backLabel?: string
  flipKey?: number // كل ما الرقم يتغير العملة بتتقلب
  className?: string
  charClass?: string
  lang?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const cfg = { stiffness: 220, damping: 16 }
  const tiltY = useSpring(useTransform(px, [-1, 1], [-25, 25]), cfg)
  const tiltX = useSpring(useTransform(py, [-1, 1], [25, -25]), cfg)
  const [flipped, setFlipped] = useState(false)

  useEffect(() => {
    if (!flipKey) return
    setFlipped(true)
    const t = setTimeout(() => setFlipped(false), 1800)
    return () => clearTimeout(t)
  }, [flipKey])

  const face = 'absolute inset-0 rounded-full [backface-visibility:hidden]'
  const gold =
    'bg-[radial-gradient(circle_at_35%_28%,#fff6c2_0%,#ffd23a_32%,#f5b301_62%,#d48f00_100%)] shadow-[inset_0_-6px_12px_rgb(150_85_0/.55),inset_0_5px_10px_rgb(255_255_255/.6)]'

  return (
    <div
      ref={ref}
      style={{ perspective: 600 }}
      className={`aspect-square ${className}`}
      onPointerMove={(e) => {
        const r = ref.current!.getBoundingClientRect()
        px.set(((e.clientX - r.left) / r.width) * 2 - 1)
        py.set(((e.clientY - r.top) / r.height) * 2 - 1)
      }}
      onPointerLeave={() => {
        px.set(0)
        py.set(0)
      }}
    >
      <motion.div style={{ rotateX: tiltX, rotateY: tiltY, transformStyle: 'preserve-3d' }} className="relative h-full w-full">
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 11 }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative h-full w-full"
        >
          {/* سُمك العملة */}
          {Array.from({ length: LAYERS }, (_, i) => (
            <div
              key={i}
              className="absolute inset-0 rounded-full bg-[#b87900]"
              style={{ transform: `translateZ(${i - LAYERS / 2}px)`, filter: `brightness(${0.75 + (i / LAYERS) * 0.35})` }}
            />
          ))}
          {/* الوش */}
          <div className={`${face} ${gold} grid place-items-center`} style={{ transform: `translateZ(${LAYERS / 2}px)` }}>
            <span className="pointer-events-none absolute inset-[7%] rounded-full border-2 border-[#fff3b0]/60" />
            <span className="pointer-events-none absolute top-[8%] left-[20%] h-[26%] w-[42%] -rotate-12 rounded-[50%] bg-gradient-to-b from-white/70 to-white/0" />
            <span
              lang={lang}
              className={`relative leading-none font-extrabold select-none ${charClass}`}
              style={{
                color: color[0],
                textShadow: `0 1px 0 ${color[1]}, 0 2px 0 ${color[1]}, 0 3px 0 ${color[1]}, 0 4px 0 ${color[1]}, 0 5px 0 ${color[1]}, 0 0 2px #fff, 0 8px 10px rgb(0 0 0 / .35)`,
              }}
            >
              {char}
            </span>
          </div>
          {/* الضهر */}
          <div
            className={`${face} ${gold} grid place-items-center`}
            style={{ transform: `rotateY(180deg) translateZ(${LAYERS / 2}px)` }}
          >
            <div className="flex flex-col items-center">
              <span className="text-[2.6em] leading-none">{back ?? '★'}</span>
              {backLabel && <span className="mt-1 text-[0.8em] font-extrabold text-night-900">{backLabel}</span>}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}
