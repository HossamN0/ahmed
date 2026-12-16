import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import type { ListItem, TopicList } from '../data/topicLists'
import { COIN_COLORS } from './fx/Coin3D'
import Tilt3D from './fx/Tilt3D'

// اللوحة اللي تحت: الحرف/الرقم المختار + زرار "ابدأ الدرس"
export default function FeaturedLesson({ list, item, index }: { list: TopicList; item: ListItem; index: number }) {
  const to = `/learn/${list.category}/${list.topic}/${item.slug}`
  const english = list.lang === 'en-US'
  const color = COIN_COLORS[index % COIN_COLORS.length]

  return (
    <section className="glass-gold relative mx-auto mt-12 max-w-5xl overflow-hidden rounded-[2rem] p-4 sm:p-6" style={{ perspective: 1200 }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={item.slug}
          initial={{ opacity: 0, rotateX: -70, y: 30 }}
          animate={{ opacity: 1, rotateX: 0, y: 0 }}
          exit={{ opacity: 0, rotateX: 70, y: -30 }}
          transition={{ type: 'spring', stiffness: 120, damping: 16 }}
          className="flex flex-col items-center gap-5 md:flex-row"
        >
          {/* النص */}
          <div className="flex-1 text-center md:text-right">
            {english ? (
              <p dir="ltr" className="text-5xl font-extrabold sm:text-7xl">
                <span style={{ color: color[0], textShadow: `0 4px 0 ${color[1]}` }}>{item.char}</span>{' '}
                {item.example?.word.split('').map((ch, i) => (
                  <span key={i} style={{ color: COIN_COLORS[(i + index) % COIN_COLORS.length][0] }} className="drop-shadow-[0_3px_0_rgb(0_0_0/.4)]">
                    {ch}
                  </span>
                ))}
              </p>
            ) : (
              <p className="text-4xl font-extrabold sm:text-6xl">
                <span className="text-glow-3d">{list.featuredTitle(item)}</span>
              </p>
            )}
            <p className="mt-3 text-xl font-bold sm:text-2xl">★ {list.featuredDesc(item)}</p>
            {item.example && !english && list.kind === 'letters' && (
              <p className="mt-1 text-lg text-gold-200">
                {item.char} — {item.example.word} {item.example.emoji}
              </p>
            )}
            <p className="mt-1 text-sm text-white/70">🕒 {list.meta}</p>
          </div>

          {/* الصورة أو مثال كبير */}
          <Tilt3D max={14} className="w-56 shrink-0 sm:w-64">
            <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[1.75rem] border-2 border-gold-400/60 bg-[radial-gradient(circle_at_50%_40%,#6ec6ff,#1b2577)] shadow-[0_0_35px_rgb(255_201_40/.35)]">
              {item.image ? (
                <img src={item.image} alt={item.example?.word ?? ''} className="h-full w-full object-cover" />
              ) : list.kind === 'numbers' ? (
                <div className="flex max-w-[90%] flex-wrap justify-center gap-1 text-4xl">
                  {Array.from({ length: Number(item.slug) }, (_, i) => (
                    <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 + i * 0.07 }}>
                      {item.example?.emoji}
                    </motion.span>
                  ))}
                </div>
              ) : (
                <motion.span
                  className="text-8xl"
                  animate={{ y: [0, -10, 0], rotate: [0, -6, 6, 0] }}
                  transition={{ duration: 2.4, repeat: Infinity }}
                >
                  {item.example?.emoji}
                </motion.span>
              )}
              <span className="absolute top-2 left-2 text-3xl drop-shadow-[0_0_10px_#ffc928]">⭐</span>
            </div>
          </Tilt3D>

          {/* زرار البدء */}
          <div className="flex flex-col items-center gap-3">
            <motion.div
              animate={{ scale: [1, 1.12, 1] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              className="grid h-20 w-20 place-items-center rounded-full border-4 border-gold-300 bg-night-900 text-3xl text-gold-300 shadow-[0_0_40px_rgb(255_201_40/.7)]"
            >
              ▶
            </motion.div>
            <motion.div whileHover={{ scale: 1.07 }} whileTap={{ scale: 0.92 }}>
              <Link to={to} className="btn-gold block rounded-full px-8 py-3 text-2xl font-extrabold">
                ابدأ الدرس ◀
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  )
}
