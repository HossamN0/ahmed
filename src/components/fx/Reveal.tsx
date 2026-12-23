import type { ReactNode } from 'react'
import { m as motion } from 'motion/react'

// بيظهر العنصر وهو داخل الشاشة مع الـ scroll: بيطلع لفوق ويتعدل من ميلة 3D
export default function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  return (
    <motion.div
      className={className}
      style={{ transformPerspective: 1000 }}
      initial={{ opacity: 0, y: 60, rotateX: 25, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ type: 'spring', stiffness: 90, damping: 16, delay }}
    >
      {children}
    </motion.div>
  )
}
