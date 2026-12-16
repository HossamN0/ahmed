import { useRef, type ReactNode } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'

// بيميل العنصر ناحية الماوس في 3D، مع لمعة بتتحرك على السطح
export default function Tilt3D({
  children,
  className = '',
  max = 14,
  glare = true,
}: {
  children: ReactNode
  className?: string
  max?: number
  glare?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const cfg = { stiffness: 200, damping: 18 }
  const rotY = useSpring(useTransform(px, [0, 1], [-max, max]), cfg)
  const rotX = useSpring(useTransform(py, [0, 1], [max, -max]), cfg)
  const glareBg = useTransform(
    [px, py],
    ([x, y]) => `radial-gradient(circle at ${(x as number) * 100}% ${(y as number) * 100}%, rgb(255 255 255 / .35), transparent 55%)`,
  )

  return (
    <div style={{ perspective: 900 }} className={className}>
      <motion.div
        ref={ref}
        onPointerMove={(e) => {
          const r = ref.current!.getBoundingClientRect()
          px.set((e.clientX - r.left) / r.width)
          py.set((e.clientY - r.top) / r.height)
        }}
        onPointerLeave={() => {
          px.set(0.5)
          py.set(0.5)
        }}
        style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d' }}
        className="relative h-full"
      >
        {children}
        {glare && (
          <motion.div
            style={{ background: glareBg }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 [div:hover>&]:opacity-100"
          />
        )}
      </motion.div>
    </div>
  )
}
