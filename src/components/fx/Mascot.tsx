import { useEffect } from 'react'
import { m as motion, useMotionValue, useSpring } from 'motion/react'

// الفانوس: بيتأرجح، وبيبص ناحية الماوس بلفة 3D، وبينط لما تدوس عليه
export default function Mascot({ className = '' }: { className?: string }) {
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const rotX = useSpring(rx, { stiffness: 60, damping: 12 })
  const rotY = useSpring(ry, { stiffness: 60, damping: 12 })

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      ry.set((e.clientX / window.innerWidth - 0.5) * 40)
      rx.set(-(e.clientY / window.innerHeight - 0.5) * 30)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [rx, ry])

  return (
    <motion.div
      initial={{ opacity: 0, y: -160, rotate: -30 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 70, damping: 9, delay: 0.5 }}
      style={{ perspective: 600 }}
      className={className}
    >
      <motion.div
        animate={{ rotate: [-6, 6, -6], y: [0, -12, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: 'top center' }}
        className="h-full"
      >
        <motion.img
          src="/img/mascot.webp"
          alt="فانوس"
          draggable={false}
          style={{ rotateX: rotX, rotateY: rotY }}
          whileTap={{ scale: 1.25, rotate: 15 }}
          whileHover={{ scale: 1.08 }}
          className="mascot-img h-full w-auto cursor-pointer select-none drop-shadow-[0_0_35px_rgb(255_201_40/.6)]"
        />
      </motion.div>
    </motion.div>
  )
}
