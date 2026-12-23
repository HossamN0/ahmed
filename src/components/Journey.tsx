import { m as motion } from 'motion/react'
import type { Story } from '../api/types'
import StoryCard from './StoryCard'
import { ar } from '../lib/storyFormat'

type Item = { story: Story; number: number; locked: boolean; watched: boolean }

// "رحلة": الكروت على الجنبين وبينهم طريق ذهبي متعرّج عليه أرقام الحلقات (السيرة والصحابة)
export default function Journey({ items, base }: { items: Item[]; base: string }) {
  const rows = Math.ceil(items.length / 2)
  return (
    <section className="relative mx-auto mt-8 max-w-5xl">
      {/* الطريق: بيظهر بس على الشاشات الكبيرة، وبيترسم مع الـ scroll */}
      {rows > 0 && (
        <svg aria-hidden viewBox={`0 0 100 ${rows * 100}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-y-0 left-1/2 hidden h-full w-28 -translate-x-1/2 sm:block">
          <defs>
            <linearGradient id="jr" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff3b0" />
              <stop offset="1" stopColor="#ffb300" />
            </linearGradient>
          </defs>
          {[10, 4].map((w, k) => (
            <motion.path
              key={w}
              d={wave(rows)}
              fill="none"
              stroke={k ? 'url(#jr)' : 'rgb(255 201 40 / .25)'}
              strokeWidth={w}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 2.2, ease: 'easeInOut' }}
            />
          ))}
        </svg>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-x-36 sm:gap-y-6">
        {items.map((it, i) => (
          <div key={it.story.slug} className="relative">
            <StoryCard story={it.story} index={i} to={`${base}/${it.story.slug}`} locked={it.locked} watched={it.watched} />
            {/* رقم الحلقة: على الطريق في الكمبيوتر، وفوق الكارت في الموبايل */}
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 12, delay: 0.5 + i * 0.1 }}
              className={`absolute -top-3 z-10 grid h-11 w-11 place-items-center rounded-full border-2 border-gold-200 bg-night-900 text-xl font-extrabold text-gold-200 shadow-[0_0_20px_rgb(255_201_40/.8)] ${
                // العمودين بيتقابلوا في النص، فبنخلّي أرقام كل عمود في ارتفاع مختلف (زي التصميم)
                i % 2 ? '-right-2 sm:top-[62%] sm:-right-[5.9rem]' : '-right-2 sm:top-[8%] sm:right-auto sm:-left-[5.9rem]'
              }`}
            >
              {ar(it.number)}
            </motion.span>
          </div>
        ))}
      </div>
    </section>
  )
}

// موجة بتعدّي بين أماكن الأرقام في كل صف
function wave(rows: number) {
  let d = 'M 50 0'
  for (let r = 0; r < rows; r++) {
    const y = r * 100
    d += ` C 100 ${y + 15}, 100 ${y + 30}, 50 ${y + 50} S 0 ${y + 85}, 50 ${y + 100}`
  }
  return d
}
