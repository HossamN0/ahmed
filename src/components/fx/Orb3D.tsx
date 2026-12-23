import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { m as motion, useMotionValue, useSpring, useTransform } from 'motion/react'

// زرار كورة ذهبية 3D: بتطفو، بتلف ناحية الماوس، اللمعة بتتحرك، ونجوم بتدور حواليها
export default function Orb3D({ to, label, delay = 0 }: { to: string; label: string; delay?: number }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const cfg = { stiffness: 180, damping: 14 }
  const rotY = useSpring(useTransform(px, [-1, 1], [-22, 22]), cfg)
  const rotX = useSpring(useTransform(py, [-1, 1], [22, -22]), cfg)
  const shineX = useSpring(useTransform(px, [-1, 1], [20, 50]), cfg)
  const shineY = useSpring(useTransform(py, [-1, 1], [15, 45]), cfg)
  const bg = useTransform(
    [shineX, shineY],
    ([x, y]) =>
      `radial-gradient(circle at ${x}% ${y}%, #fffbe0 0%, #ffe066 18%, #ffc928 45%, #e99a00 80%, #b86e00 100%)`,
  )
  const textX = useTransform(rotY, (v) => v * 0.6)
  const textY = useTransform(rotX, (v) => -v * 0.6)

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.3, y: 80 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 120, damping: 10, delay }}
      style={{ perspective: 700 }}
      className="relative"
    >
      {/* نجوم بتدور حوالين الكورة */}
      <motion.div
        aria-hidden
        animate={{ rotate: 360 }}
        transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute -inset-6 sm:-inset-8"
      >
        <span className="absolute top-0 left-1/2 text-xl text-gold-300 drop-shadow-[0_0_8px_#ffc928]">★</span>
        <span className="absolute bottom-3 left-2 text-sm text-gold-200">✦</span>
        <span className="absolute top-1/2 -right-1 text-base text-white/90">✦</span>
      </motion.div>

      <motion.div animate={{ y: [0, -14, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay }}>
        <motion.div style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d' }}>
          <Link
            ref={ref}
            to={to}
            dir="ltr"
            onPointerMove={(e) => {
              const r = ref.current!.getBoundingClientRect()
              px.set(((e.clientX - r.left) / r.width) * 2 - 1)
              py.set(((e.clientY - r.top) / r.height) * 2 - 1)
            }}
            onPointerLeave={() => {
              px.set(0)
              py.set(0)
            }}
            className="group relative block aspect-square w-36 rounded-full transition-transform duration-150 active:scale-90 sm:w-56"
          >
            <motion.span
              style={{ background: bg }}
              className="absolute inset-0 rounded-full shadow-[0_0_50px_rgb(255_201_40/.55),0_25px_40px_-10px_rgb(0_0_0/.6),inset_0_-14px_26px_rgb(150_85_0/.55),inset_0_8px_14px_rgb(255_255_255/.5)] transition-shadow group-hover:shadow-[0_0_90px_rgb(255_201_40/.85),0_25px_40px_-10px_rgb(0_0_0/.6),inset_0_-14px_26px_rgb(150_85_0/.55),inset_0_8px_14px_rgb(255_255_255/.5)]"
            />
            {/* انعكاس زجاجي فوق */}
            <span className="absolute top-[7%] left-[20%] h-[28%] w-[45%] -rotate-12 rounded-[50%] bg-gradient-to-b from-white/70 to-white/0 blur-[2px]" />
            <motion.span
              style={{ x: textX, y: textY, translateZ: 40 }}
              className="text-3d absolute inset-0 grid place-items-center text-4xl font-extrabold sm:text-6xl"
            >
              {label}
            </motion.span>
          </Link>
        </motion.div>
      </motion.div>
      {/* ضل الكورة على الأرض */}
      <motion.div
        aria-hidden
        animate={{ scaleX: [1, 0.8, 1], opacity: [0.5, 0.3, 0.5] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay }}
        className="mx-auto mt-3 h-6 w-3/4 bg-[radial-gradient(closest-side,rgb(0_0_0/.5)_50%,transparent)]"
      />
    </motion.div>
  )
}
