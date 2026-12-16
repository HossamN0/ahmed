import { motion } from 'motion/react'
import type { Category, PathStep } from '../data/categories'

function Node({ step, index }: { step: PathStep; index: number }) {
  const current = step.state === 'current'
  const base = 'relative grid place-items-center rounded-full border-[3px]'
  const look = {
    done: `${base} h-14 w-14 border-gold-300 bg-night-900 text-2xl text-gold-300 shadow-[0_0_20px_rgb(255_201_40/.5)] sm:h-16 sm:w-16`,
    current: `${base} h-20 w-20 border-gold-200 btn-gold text-3xl sm:h-24 sm:w-24`,
    locked: `${base} h-14 w-14 border-gold-600/60 bg-night-800 text-xl opacity-80 sm:h-16 sm:w-16`,
    todo: `${base} h-14 w-14 border-gold-300 bg-[radial-gradient(circle,#3a2a00,#0b1242)] text-2xl text-gold-300 shadow-[0_0_20px_rgb(255_201_40/.45)] sm:h-16 sm:w-16`,
  }[step.state]
  const icon = { done: '✓', current: '▶', locked: '🔒', todo: '★' }[step.state]

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0, rotate: -120 }}
      whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 140, damping: 11, delay: 0.4 + index * 0.18 }}
      className="relative z-10 flex shrink-0 flex-col items-center gap-1"
    >
      <motion.div
        className={look}
        animate={current ? { scale: [1, 1.1, 1], boxShadow: ['0 0 20px #ffc92880', '0 0 50px #ffc928', '0 0 20px #ffc92880'] } : undefined}
        transition={current ? { duration: 1.6, repeat: Infinity } : undefined}
        whileHover={{ scale: 1.15, rotate: step.state === 'locked' ? [0, -10, 10, -10, 0] : 0 }}
      >
        {icon}
      </motion.div>
      {step.label && <span className="text-sm font-bold whitespace-nowrap sm:text-base">{step.label}</span>}
      {current && <span className="btn-gold -mt-1 rounded-full px-2 text-xs font-extrabold">أنت هنا</span>}
    </motion.div>
  )
}

// مسار التقدّم: الخط بيترسم مع الـ scroll، والنقط بتظهر واحدة ورا التانية
export default function LearningPath({ path }: { path: NonNullable<Category['path']> }) {
  return (
    <section className="glass-gold mx-auto mt-14 max-w-5xl rounded-[2rem] p-5">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-2xl font-extrabold sm:text-3xl">
            <span className="text-gold-400">★</span> {path.title}
          </h2>
          <p className="text-sm text-lilac">{path.subtitle}</p>
        </div>
        {path.stars && <span className="glass-gold rounded-full px-3 py-1 text-sm font-bold">⭐ {path.stars}</span>}
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="relative flex min-w-max items-center justify-between gap-6 px-2 pt-3 sm:min-w-0">
          {/* الخط المنقّط */}
          <motion.div
            aria-hidden
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.6, ease: 'easeInOut', delay: 0.2 }}
            className="absolute inset-x-6 top-1/2 h-1 origin-right -translate-y-1/2 rounded-full bg-[repeating-linear-gradient(90deg,#ffc928_0_8px,transparent_8px_16px)] shadow-[0_0_10px_#ffc928]"
          />
          {path.steps.map((s, i) => (
            <Node key={i} step={s} index={i} />
          ))}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.4 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 120, damping: 9, delay: 0.4 + path.steps.length * 0.18 }}
            whileHover={{ scale: 1.2, rotate: [0, -8, 8, 0] }}
            className="relative z-10 shrink-0"
          >
            <img
              src={`/img/learn/reward-${path.reward}.png`}
              alt={path.reward === 'chest' ? 'كنز' : 'كأس'}
              className="h-20 w-auto [mask-image:radial-gradient(ellipse,#000_55%,transparent_72%)] drop-shadow-[0_0_20px_rgb(255_201_40/.8)] sm:h-24"
            />
          </motion.div>
        </div>
      </div>
    </section>
  )
}
