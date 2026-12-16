import { useEffect, useRef } from 'react'

type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; color: string; rot: number; vr: number }

const TRAIL = ['#ffe066', '#fff6c2', '#ffd23a']
const BURST = ['#ffd23a', '#ff6fb5', '#4cc3ff', '#5be37a', '#c48bff', '#ff9b3d', '#ffffff']

function star(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const rr = i % 2 ? r * 0.45 : r
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
  }
  ctx.closePath()
  ctx.fill()
}

// شرار ذهبي ورا الماوس + انفجار نجوم ملوّنة مع كل ضغطة
export default function MagicTrail() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const fine = window.matchMedia('(pointer: fine)').matches
    const ps: P[] = []
    let raf = 0, lx = -1, ly = -1

    const resize = () => {
      canvas.width = innerWidth * dpr
      canvas.height = innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const add = (p: Partial<P> & { x: number; y: number }) => {
      ps.push({ vx: 0, vy: 0, life: 0, max: 40, size: 3, color: '#fff', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, ...p })
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const tick = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight)
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i]
        p.life++
        p.x += p.vx; p.y += p.vy
        p.vy += 0.08; p.vx *= 0.97
        p.rot += p.vr
        const t = 1 - p.life / p.max
        if (t <= 0) { ps.splice(i, 1); continue }
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.globalAlpha = t
        ctx.fillStyle = p.color
        ctx.shadowColor = p.color
        ctx.shadowBlur = 8
        star(ctx, p.size * (0.4 + t * 0.6))
        ctx.restore()
      }
      raf = ps.length ? requestAnimationFrame(tick) : 0
    }
    const onMove = (e: PointerEvent) => {
      if (!fine || e.pointerType !== 'mouse') return
      const d = Math.hypot(e.clientX - lx, e.clientY - ly)
      if (d < 14) return
      lx = e.clientX; ly = e.clientY
      add({
        x: e.clientX + 2, y: e.clientY + 2,
        vx: (Math.random() - 0.5) * 0.8, vy: Math.random() * 0.5,
        size: 2.5 + Math.random() * 3, max: 34 + Math.random() * 16,
        color: TRAIL[(Math.random() * TRAIL.length) | 0],
      })
    }
    const onDown = (e: PointerEvent) => {
      for (let i = 0; i < 14; i++) {
        const a = (Math.PI * 2 * i) / 14 + Math.random() * 0.3
        const sp = 2.5 + Math.random() * 3.5
        add({
          x: e.clientX, y: e.clientY,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5,
          size: 4 + Math.random() * 5, max: 45 + Math.random() * 20,
          color: BURST[i % BURST.length],
        })
      }
    }

    resize()
    addEventListener('resize', resize)
    addEventListener('pointermove', onMove)
    addEventListener('pointerdown', onDown)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', resize)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerdown', onDown)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[60] h-full w-full" />
}
