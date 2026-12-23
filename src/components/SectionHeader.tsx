import { Link } from 'react-router-dom'
import { m as motion } from 'motion/react'
import Reveal from './fx/Reveal'

export default function SectionHeader({ title, moreTo }: { title: string; moreTo?: string }) {
  return (
    <Reveal>
      <div className="mb-4 flex items-end justify-between">
        <h2 className="text-3xl font-extrabold">
          {title}{' '}
          <motion.span
            className="inline-block text-gold-400"
            animate={{ rotate: 360, scale: [1, 1.3, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            ★
          </motion.span>
        </h2>
        {moreTo && (
          <Link to={moreTo} className="text-gold-200 transition hover:-translate-x-1 hover:text-gold-300">
            عرض الكل ‹
          </Link>
        )}
      </div>
    </Reveal>
  )
}
