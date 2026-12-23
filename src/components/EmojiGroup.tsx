import { m as motion } from 'motion/react'

// إيموجي متكرر بعدد معيّن (للعدّ)، بيترتب بشكل مريح
export default function EmojiGroup({ emoji, count, size = 'text-5xl', animate = true }: { emoji: string; count: number; size?: string; animate?: boolean }) {
  return (
    <div className={`flex max-w-full flex-wrap content-center justify-center gap-x-1 ${count > 4 ? 'text-[0.7em]' : ''} ${size}`}>
      {Array.from({ length: count }, (_, i) => (
        <motion.span
          key={i}
          className="inline-block drop-shadow-[0_6px_6px_rgb(0_0_0/.3)]"
          initial={animate ? { scale: 0, y: -20 } : false}
          animate={{ scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 14, delay: i * 0.06 }}
        >
          {emoji}
        </motion.span>
      ))}
    </div>
  )
}
