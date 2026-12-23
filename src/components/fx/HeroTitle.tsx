import { m as motion } from 'motion/react'

// عنوان كبير مجسّم بيدخل وهو بيتقلب 3D
export default function HeroTitle({ text, className = '' }: { text: string; className?: string }) {
  return (
    <motion.h1
      initial={{ opacity: 0, rotateX: -90, y: -40 }}
      animate={{ opacity: 1, rotateX: 0, y: 0 }}
      transition={{ type: 'spring', stiffness: 80, damping: 10, delay: 0.15 }}
      style={{ transformPerspective: 800 }}
      className={`text-glow-3d leading-tight font-extrabold ${className}`}
    >
      {text}
    </motion.h1>
  )
}
