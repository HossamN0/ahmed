import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { m as motion } from 'motion/react'
import FeaturedLesson from '../components/FeaturedLesson'
import PageHero from '../components/PageHero'
import Coin3D, { COIN_COLORS } from '../components/fx/Coin3D'
import { fadeUp } from '../components/fx/fadeUp'
import { Async } from '../components/QueryState'
import { useTopicList } from '../api/queries'
import type { ListItem, TopicList } from '../api/types'
import { useAllProgress } from '../lib/progress'
import { pop, speak } from '../lib/sound'

function YouAreHere() {
  return (
    <motion.span
      animate={{ y: [0, -3, 0] }}
      transition={{ duration: 1.2, repeat: Infinity }}
      className="rounded-full bg-gradient-to-b from-rose-500 to-rose-700 px-3 py-0.5 text-sm font-extrabold whitespace-nowrap shadow-[0_0_14px_rgb(244_63_94/.7)]"
    >
      أنت هنا ★
    </motion.span>
  )
}

// كارت رقم: عملة + الاسم + نجوم بعدد الرقم + زرار صوت
function NumberCard({ item, index, list, selected, current, flipKey, onPick }: CardProps) {
  const n = Number(item.slug)
  return (
    <motion.div
      initial={{ opacity: 0, y: 60, rotateY: 90 }}
      whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ type: 'spring', stiffness: 90, damping: 12, delay: 0.2 + index * 0.06 }}
      style={{ transformPerspective: 900 }}
      onClick={onPick}
      className={`glass-gold group relative flex cursor-pointer flex-col items-center rounded-3xl px-3 pt-4 pb-3 transition duration-300 hover:-translate-y-2 ${
        selected ? 'border-gold-300 bg-night-700/70 shadow-[0_0_45px_rgb(255_201_40/.6)]' : ''
      }`}
    >
      {current && (
        <div className="absolute -top-3 left-1/2 z-10 -translate-x-1/2">
          <YouAreHere />
        </div>
      )}
      <Coin3D
        char={item.char}
        color={COIN_COLORS[index % COIN_COLORS.length]}
        back="🍎"
        backLabel={`× ${item.char}`}
        flipKey={flipKey}
        className="w-28 text-base sm:w-32"
        charClass="text-6xl sm:text-7xl"
        lang="ar"
      />
      <div className="glass-gold -mt-2 w-full rounded-full py-1 text-center text-xl font-extrabold">{item.name}</div>
      <div className="mt-2 flex min-h-[3.5rem] max-w-[9rem] flex-wrap content-center justify-center gap-0.5 text-lg text-gold-400 drop-shadow-[0_0_6px_#ffc928]">
        {Array.from({ length: n }, (_, i) => (
          <motion.span
            key={i}
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', delay: 0.5 + index * 0.06 + i * 0.04 }}
          >
            ★
          </motion.span>
        ))}
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation()
          pop(1.3)
          speak(item.say, list.lang)
        }}
        aria-label={`اسمع ${item.name}`}
        className="btn-gold absolute bottom-2 left-2 grid h-9 w-9 place-items-center rounded-full text-base transition hover:scale-125 active:scale-90"
      >
        🔊
      </button>
    </motion.div>
  )
}

// عملة حرف
function LetterCoin({ item, index, list, selected, current, done, flipKey, onPick }: CardProps & { done: boolean }) {
  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.2, rotateY: 180 }}
      whileInView={{ opacity: 1, scale: 1, rotateY: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ type: 'spring', stiffness: 110, damping: 12, delay: 0.15 + index * 0.035 }}
      style={{ transformPerspective: 900 }}
      onClick={onPick}
      aria-label={item.name}
      className="relative flex flex-col items-center"
    >
      {/* موجة خفيفة بتعدّي على العملات */}
      <motion.div
        animate={{ y: [0, -7, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: (index % 7) * 0.18 }}
        className={`relative w-full rounded-full transition duration-300 ${
          selected || current ? 'shadow-[0_0_45px_10px_rgb(255_201_40/.55)]' : 'shadow-[0_10px_20px_-6px_rgb(0_0_0/.6)]'
        } ${selected ? 'scale-110' : 'hover:scale-105'}`}
      >
        <Coin3D
          char={item.char}
          color={COIN_COLORS[index % COIN_COLORS.length]}
          back={item.example?.emoji}
          backLabel={item.example?.word}
          flipKey={flipKey}
          className="w-full text-[13px] sm:text-[19px]"
          charClass="text-4xl sm:text-6xl"
          lang={list.lang === 'en-US' ? 'en' : 'ar'}
        />
        {done && (
          <span className="absolute -top-1 -right-1 text-2xl drop-shadow-[0_0_8px_#ffc928] sm:text-3xl" aria-label="خلّصته">
            ⭐
          </span>
        )}
      </motion.div>
      {current && (
        <div className="-mt-3">
          <YouAreHere />
        </div>
      )}
    </motion.button>
  )
}

type CardProps = {
  item: ListItem
  index: number
  list: TopicList
  selected: boolean
  current: boolean
  flipKey: number
  onPick: () => void
}

export default function TopicListPage() {
  const { category, topic } = useParams()
  const q = useTopicList(category, topic)
  return <Async {...q}>{(list) => <TopicListView list={list} />}</Async>
}

function TopicListView({ list }: { list: TopicList }) {
  // التقدّم من حساب الطفل: الدرس "خلص" لو عمل فيه أي نشاط، و"أنت هنا" = أول درس لسه
  const progress = useAllProgress()
  const base = `/learn/${list.category}/${list.topic}`
  const done = list.items.flatMap((it, i) => (progress[`${base}/${it.slug}`] ? [i] : []))
  const firstTodo = list.items.findIndex((_, i) => !done.includes(i))
  const current = firstTodo < 0 ? list.items.length - 1 : firstTodo
  const [picked, setSelected] = useState<number | null>(null)
  const selected = picked ?? current
  const [flips, setFlips] = useState<Record<number, number>>({})

  const pick = (i: number) => {
    setSelected(i)
    setFlips((f) => ({ ...f, [i]: (f[i] ?? 0) + 1 }))
    pop(1 + (i % 7) * 0.08)
    speak(list.items[i].say, list.lang)
  }

  const numbers = list.kind === 'numbers'

  return (
    <>
      <PageHero title={list.title} decor={list.decor} subtitle={list.subtitle || undefined}>
        {list.tagline && (
          <motion.p {...fadeUp(0.5)} dir="ltr" className="mt-1 text-5xl font-extrabold sm:text-6xl">
            {list.tagline.colored.split('').map((ch, i) => (
              <motion.span
                key={i}
                className="inline-block"
                style={{ color: COIN_COLORS[i][0], textShadow: `0 4px 0 ${COIN_COLORS[i][1]}` }}
                animate={{ y: [0, -10, 0], rotate: [0, -8, 0] }}
                transition={{ duration: 1, repeat: Infinity, delay: i * 0.15, repeatDelay: 1.6 }}
              >
                {ch}
              </motion.span>
            ))}
            <span className="text-gold-100">{list.tagline.rest}</span>
          </motion.p>
        )}
      </PageHero>

      <motion.p {...fadeUp(0.9)} className="mt-4 text-center text-base text-gold-200">
        👆 دوس على {numbers ? 'أي رقم' : 'أي حرف'} عشان تسمعه وتشوف المثال
      </motion.p>

      {numbers ? (
        <section className="mx-auto mt-8 grid max-w-6xl grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {list.items.map((it, i) => (
            <NumberCard
              key={it.slug}
              item={it}
              index={i}
              list={list}
              selected={selected === i}
              current={current === i}
              flipKey={flips[i] ?? 0}
              onPick={() => pick(i)}
            />
          ))}
        </section>
      ) : (
        <section dir={list.dir} className="mx-auto mt-8 grid max-w-5xl grid-cols-4 gap-x-3 gap-y-5 sm:grid-cols-5 sm:gap-x-5 lg:grid-cols-7">
          {list.items.map((it, i) => (
            <LetterCoin
              key={it.slug}
              item={it}
              index={i}
              list={list}
              selected={selected === i}
              current={current === i}
              done={done.includes(i)}
              flipKey={flips[i] ?? 0}
              onPick={() => pick(i)}
            />
          ))}
        </section>
      )}

      <FeaturedLesson list={list} item={list.items[selected]} index={selected} />
    </>
  )
}
