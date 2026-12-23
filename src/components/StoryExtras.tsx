import { Link } from 'react-router-dom'
import { m as motion } from 'motion/react'
import Tilt3D from './fx/Tilt3D'
import Reveal from './fx/Reveal'
import type { Story, StoryLabels } from '../api/types'
import { pop } from '../lib/sound'
import { ar } from '../lib/storyFormat'

// تنبيه فوق الكروت (زي: جرّب دائماً مع شخص كبير)
export function Notice({ n }: { n: NonNullable<StoryLabels['notice']> }) {
  return (
    <Reveal>
      <div role="note" className="glass-gold mx-auto mt-6 flex max-w-3xl items-center gap-4 overflow-hidden rounded-3xl p-3 pe-5 shadow-[0_0_30px_rgb(255_201_40/.25)]">
        {n.image ? (
          <img src={n.image} alt="" className="h-20 w-32 shrink-0 rounded-2xl object-cover sm:h-24 sm:w-40" />
        ) : (
          <span className="text-5xl">🛡️</span>
        )}
        <div>
          <p className="text-xl font-extrabold sm:text-2xl">
            {n.title.split(' ').slice(0, -2).join(' ')} <span className="text-gold-300">{n.title.split(' ').slice(-2).join(' ')}</span>
          </p>
          <p className="text-sm text-lilac sm:text-base">{n.body}</p>
        </div>
      </div>
    </Reveal>
  )
}

// كارت طولي صغير (الشتاء، الصيف…)
export function CompactCard({ story, index, to, locked, stars }: { story: Story; index: number; to: string; locked: boolean; stars: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotateY: -25 }}
      whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 100, damping: 14, delay: index * 0.08 }}
      style={{ transformPerspective: 1000 }}
    >
      <Tilt3D className="h-full">
        <Link to={to} onClick={() => pop()} className="glass-gold group block overflow-hidden rounded-3xl transition-shadow hover:shadow-[0_0_30px_rgb(255_201_40/.45)]">
          <div className="relative">
            <img src={story.image} alt="" loading="lazy" decoding="async" className="aspect-[1/1] w-full object-cover transition-transform duration-500 group-hover:scale-110" />
            <span className="btn-gold absolute bottom-2 left-1/2 grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full text-xl shadow-[0_0_20px_rgb(255_201_40/.7)] transition-transform group-hover:scale-125">
              {locked ? '🔒' : '▶'}
            </span>
            {story.free && <span className="absolute top-2 right-2 rounded-full bg-green-500 px-2 text-xs font-bold">مجاني</span>}
          </div>
          <div className="p-3 text-center">
            <p className="text-2xl font-extrabold sm:text-3xl">{story.title}</p>
            <p className="text-sm tracking-widest" aria-label={`${stars} نجوم`}>
              {[1, 2, 3].map((n) => (
                <span key={n} className={n <= stars ? 'text-gold-300' : 'text-white/25'}>
                  ★
                </span>
              ))}
            </p>
          </div>
        </Link>
      </Tilt3D>
    </motion.div>
  )
}

// شريط "نجومي": النجوم اللي اتجمعت من أسئلة الدروس
export function StarsBar({ title, subtitle, earned, total }: { title: string; subtitle: string; earned: number; total: number }) {
  const big = 5
  const lit = Math.round((earned / total) * big)
  return (
    <Reveal>
      <section aria-label={title} className="glass-gold mx-auto mt-12 flex max-w-5xl flex-wrap items-center gap-4 rounded-[2rem] p-4 sm:flex-nowrap sm:p-5">
        <div className="shrink-0">
          <h2 className="text-2xl font-extrabold sm:text-3xl">
            <span className="text-gold-400">★</span> {title}
          </h2>
          <p className="text-sm text-lilac">{subtitle}</p>
        </div>
        <motion.span animate={{ y: [0, -6, 0], rotate: [-10, 0, -10] }} transition={{ duration: 2.4, repeat: Infinity }} className="text-3xl">
          🚀
        </motion.span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1">
            {Array.from({ length: big }, (_, i) => (
              <motion.span
                key={i}
                initial={{ scale: 0, rotate: -90 }}
                whileInView={{ scale: 1, rotate: 0 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', delay: 0.2 + i * 0.1 }}
                className={`text-3xl sm:text-4xl ${i < lit ? 'text-gold-300 drop-shadow-[0_0_10px_#ffc928]' : 'text-white/20'}`}
              >
                ★
              </motion.span>
            ))}
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-night-900/80 ring-1 ring-gold-400/40">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: `${(earned / total) * 100}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              className="h-full rounded-full bg-gradient-to-l from-gold-200 to-gold-500"
            />
          </div>
        </div>
        <div className="shrink-0 text-center">
          <p className="text-4xl text-gold-300 drop-shadow-[0_0_10px_#ffc928]">★</p>
          <p className="font-extrabold" data-stars={earned}>
            {ar(earned)} / {ar(total)}
          </p>
        </div>
      </section>
    </Reveal>
  )
}
