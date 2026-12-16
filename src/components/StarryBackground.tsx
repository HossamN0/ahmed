import { useEffect, useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'

type Star = { x: number; y: number; z: number; gold: boolean; tw: number }

const COUNT = 420
const DEPTH = 1600

// سما ثلاثية الأبعاد: نجوم على أعماق مختلفة، بتتحرك مع الماوس وبتطير لقدام مع الـ scroll
export default function StarryBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { scrollYProgress } = useScroll()
  const cloudsBackY = useTransform(scrollYProgress, [0, 1], [0, -120])
  const cloudsFrontY = useTransform(scrollYProgress, [0, 1], [0, -320])

  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0, h = 0, raf = 0
    let mx = 0, my = 0, cx = 0, cy = 0
    let lastScroll = window.scrollY, speed = 0

    const rand = () => ({
      x: (Math.random() - 0.5) * 2400,
      y: (Math.random() - 0.5) * 2400,
      z: Math.random() * DEPTH,
      gold: Math.random() > 0.65,
      tw: Math.random() * Math.PI * 2,
    })
    const stars: Star[] = Array.from({ length: COUNT }, rand)

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const onMove = (e: PointerEvent) => {
      mx = (e.clientX / w - 0.5) * 2
      my = (e.clientY / h - 0.5) * 2
    }

    const frame = (t: number) => {
      // سرعة الطيران = سرعة الـ scroll (بتهدى تدريجيًا)
      const sy = window.scrollY
      speed += (sy - lastScroll) * 0.6
      lastScroll = sy
      speed *= 0.9
      cx += (mx - cx) * 0.05
      cy += (my - cy) * 0.05

      ctx.clearRect(0, 0, w, h)
      const f = Math.min(w, h) * 0.9
      for (const s of stars) {
        if (!reduce) s.z -= 0.6 + Math.abs(speed) * 0.5
        if (s.z < 1) Object.assign(s, rand(), { z: DEPTH })
        if (s.z > DEPTH) s.z = 1
        const k = f / s.z
        const px = (s.x - cx * 160) * k + w / 2
        const py = (s.y - cy * 160) * k + h / 2
        if (px < -10 || px > w + 10 || py < -10 || py > h + 10) continue
        const near = 1 - s.z / DEPTH
        const r = Math.max(0.4, near * 2.8)
        const alpha = near * (0.55 + 0.45 * Math.sin(t / 600 + s.tw))
        ctx.fillStyle = s.gold ? `rgba(255,215,90,${alpha})` : `rgba(255,255,255,${alpha})`
        ctx.beginPath()
        ctx.arc(px, py, r, 0, Math.PI * 2)
        ctx.fill()
        if (s.gold && near > 0.75) {
          ctx.fillStyle = `rgba(255,201,40,${alpha * 0.18})`
          ctx.beginPath()
          ctx.arc(px, py, r * 4, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      raf = requestAnimationFrame(frame)
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#1b2577_0%,#0b1242_45%,#070b2e_100%)]" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {/* سحاب بطبقتين، كل طبقة بسرعة مختلفة مع الـ scroll (parallax) */}
      <motion.div style={{ y: cloudsBackY }} className="absolute inset-x-0 bottom-0 h-full">
        <div className="absolute bottom-[18%] -left-40 h-80 w-[28rem] rounded-full bg-night-700/80 blur-2xl" />
        <div className="absolute bottom-[18%] -right-40 h-80 w-[28rem] rounded-full bg-night-700/80 blur-2xl" />
      </motion.div>
      <motion.div style={{ y: cloudsFrontY }} className="absolute inset-x-0 bottom-0 h-full">
        <div className="absolute -bottom-28 -left-24 h-96 w-[30rem] rounded-full bg-gold-300/30 blur-3xl" />
        <div className="absolute -bottom-28 -right-24 h-96 w-[30rem] rounded-full bg-gold-300/30 blur-3xl" />
      </motion.div>
    </div>
  )
}
