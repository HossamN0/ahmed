import { useEffect, useRef } from 'react'
import { AnimatePresence, m as motion } from 'motion/react'

const COLORS = ['#ffd23a', '#ff6fb5', '#4cc3ff', '#5be37a', '#c48bff', '#ff9b3d', '#ffffff']

function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!
    const ctx = c.getContext('2d')!
    const dpr = Math.min(devicePixelRatio || 1, 2)
    c.width = innerWidth * dpr
    c.height = innerHeight * dpr
    ctx.scale(dpr, dpr)
    const parts = Array.from({ length: 160 }, (_, i) => ({
      x: innerWidth / 2 + (Math.random() - 0.5) * 120,
      y: innerHeight * 0.55,
      vx: (Math.random() - 0.5) * 16,
      vy: -Math.random() * 16 - 6,
      w: 6 + Math.random() * 8,
      h: 4 + Math.random() * 6,
      r: Math.random() * 6,
      vr: (Math.random() - 0.5) * 0.4,
      color: COLORS[i % COLORS.length],
      star: i % 4 === 0,
    }))
    let raf = 0
    const tick = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight)
      for (const p of parts) {
        p.vy += 0.35
        p.vx *= 0.99
        p.x += p.vx
        p.y += p.vy
        p.r += p.vr
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.r)
        ctx.fillStyle = p.color
        if (p.star) {
          ctx.font = `${p.w * 2.2}px sans-serif`
          ctx.fillText('★', -p.w, p.w)
        } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)))
        ctx.restore()
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  return <canvas ref={ref} className="pointer-events-none fixed inset-0 h-full w-full" />
}

// احتفال كبير لما الطفل يخلّص نشاط
export default function Celebrate({ show, title = 'برافو!', sub, stars = 3 }: { show: boolean; title?: string; sub?: string; stars?: number }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-night-950/40 backdrop-blur-[2px]"
        >
          <Confetti />
          <motion.div
            initial={{ scale: 0.2, rotateX: 80, y: 80 }}
            animate={{ scale: 1, rotateX: 0, y: 0 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 12 }}
            style={{ transformPerspective: 900 }}
            className="relative text-center"
          >
            <motion.img
              src="/img/mascot.webp"
              alt=""
              className="mascot-img mx-auto h-32 sm:h-44"
              animate={{ y: [0, -18, 0], rotate: [-8, 8, -8] }}
              transition={{ duration: 0.9, repeat: Infinity }}
            />
            <p className="text-glow-3d text-7xl font-extrabold sm:text-9xl">{title}</p>
            {sub && <p className="mt-2 text-2xl font-extrabold sm:text-3xl">{sub}</p>}
            <div className="mt-3 flex justify-center gap-2 text-5xl sm:text-6xl">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', delay: 0.4 + i * 0.2 }}
                  className={i < stars ? 'text-gold-400 drop-shadow-[0_0_14px_#ffc928]' : 'text-white/25'}
                >
                  ★
                </motion.span>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
