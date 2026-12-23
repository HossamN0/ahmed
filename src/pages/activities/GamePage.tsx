import { useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import ActivityDone from '../../components/ActivityDone'
import EmojiGroup from '../../components/EmojiGroup'
import PageHero from '../../components/PageHero'
import Celebrate from '../../components/fx/Celebrate'
import {buildPairs, shuffle} from '../../lib/lessonLogic'
import type { Lesson } from '../../lib/lessonLogic'
import { useLesson } from '../../api/queries'
import { Async } from '../../components/QueryState'
import { useLessonProgress } from '../../lib/progress'
import { pop, speak } from '../../lib/sound'

type Card = ReturnType<typeof buildPairs>[number] & { id: number }

// لعبة الذاكرة: ١٢ بطاقة (٦ أزواج) بتتقلب 3D
export default function GamePage() {
  const { category, topic, item } = useParams()
  const q = useLesson(category, topic, item)
  return <Async {...q}>{(lesson) => <GameView lesson={lesson} />}</Async>
}

function GameView({ lesson }: { lesson: Lesson }) {
  const { complete } = useLessonProgress(lesson?.base ?? '')
  const [seed, setSeed] = useState(0)
  const cards = useMemo<Card[]>(
    () => (lesson ? shuffle([...buildPairs(lesson), ...buildPairs(lesson)]).map((c, id) => ({ ...c, id })) : []),
    [lesson?.base, seed], // eslint-disable-line react-hooks/exhaustive-deps
  )
  const [open, setOpen] = useState<number[]>([])
  const [matched, setMatched] = useState<string[]>([])
  const [tries, setTries] = useState(0)
  const [bubble, setBubble] = useState(false)
  const [party, setParty] = useState(false)
  const busy = useRef(false)

  const lang = lesson.list.lang
  const english = lang === 'en-US'
  const pairs = cards.length / 2
  const finished = matched.length === pairs
  const stars = tries <= 8 ? 3 : tries <= 12 ? 2 : 1

  const sayCard = (c: Card) => (c.key === 'char' ? (english ? c.char : lesson.item.name) : c.label)

  const flip = (c: Card) => {
    if (busy.current || open.includes(c.id) || matched.includes(c.key)) return
    pop(0.9 + open.length * 0.2)
    const next = [...open, c.id]
    setOpen(next)
    if (next.length < 2) return
    setTries((t) => t + 1)
    const [a, b] = next.map((id) => cards[id])
    if (a.key === b.key) {
      const m = [...matched, a.key]
      setMatched(m)
      setOpen([])
      setTimeout(() => pop(1.6), 150)
      speak(sayCard(a), a.key === 'char' || english ? lang : 'ar-SA')
      setBubble(true)
      setTimeout(() => setBubble(false), 1300)
      if (m.length === pairs) {
        const s = tries + 1 <= 8 ? 3 : tries + 1 <= 12 ? 2 : 1
        complete('game', s)
        setTimeout(() => {
          setParty(true)
          speak(english ? 'You found them all!' : 'برافو! لقيت كل الأزواج', lang)
          setTimeout(() => setParty(false), 2600)
        }, 700)
      }
    } else {
      busy.current = true
      setTimeout(() => {
        setOpen([])
        busy.current = false
      }, 900)
    }
  }

  const again = () => {
    setSeed((s) => s + 1)
    setOpen([])
    setMatched([])
    setTries(0)
  }

  const num = (n: number) => n.toLocaleString('ar-EG')

  return (
    <>
      <PageHero
        title={lesson.numbers ? `لعبة الرقم ${lesson.item.char}` : english ? `لعبة الحرف ${lesson.item.char}` : 'لعبة الحرف'}
        decor={lesson.list.decor}
        subtitle="طابق البطاقات واجمع النجوم"
      />

      <section className="mx-auto mt-6 flex max-w-4xl flex-wrap items-center justify-center gap-3">
        <div className="glass-gold rounded-full px-5 py-2 font-extrabold">🎯 المحاولات: {num(tries)}</div>
        <div className="glass-gold rounded-full px-5 py-2 font-extrabold">
          ⭐ الأزواج: {num(matched.length)} / {num(pairs)}
        </div>
      </section>

      <section className="relative mx-auto mt-6 grid max-w-4xl grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-5" style={{ perspective: 1200 }}>
        {cards.map((c, i) => {
          const isMatched = matched.includes(c.key)
          const faceUp = isMatched || open.includes(c.id)
          return (
            <motion.button
              key={`${seed}-${c.id}`}
              aria-label={faceUp ? sayCard(c) : 'بطاقة مقلوبة'}
              onClick={() => flip(c)}
              initial={{ opacity: 0, y: 60, rotateZ: i % 2 ? 8 : -8 }}
              animate={{ opacity: 1, y: 0, rotateZ: 0 }}
              transition={{ delay: i * 0.05, type: 'spring', stiffness: 140, damping: 14 }}
              whileHover={!faceUp ? { y: -8, rotateZ: i % 2 ? 2 : -2 } : {}}
              whileTap={{ scale: 0.94 }}
              className="relative aspect-[3/4] w-full"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <motion.div
                className="absolute inset-0"
                style={{ transformStyle: 'preserve-3d' }}
                animate={{ rotateY: faceUp ? 180 : 0, scale: isMatched ? [1, 1.12, 1] : 1 }}
                transition={{ type: 'spring', stiffness: 160, damping: 16 }}
              >
                {/* الضهر: كحلي بنجمة */}
                <div className="absolute inset-0 grid place-items-center rounded-2xl border-4 border-gold-400 bg-[radial-gradient(circle_at_50%_30%,#2b3a8f,#0e1445)] shadow-[0_10px_25px_rgb(0_0_0/.45)] [backface-visibility:hidden]">
                  <span className="absolute inset-2 rounded-xl border-2 border-dashed border-gold-400/40" />
                  <span className="text-5xl text-gold-400 drop-shadow-[0_0_14px_#ffc928] sm:text-6xl">★</span>
                </div>
                {/* الوش: كريمي */}
                <div
                  className={`absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-4 bg-[#fdf3d8] p-2 text-night-900 [backface-visibility:hidden] ${
                    isMatched ? 'border-green-500 shadow-[0_0_30px_rgb(34_197_94/.7)]' : 'border-gold-300 shadow-[0_10px_25px_rgb(0_0_0/.45)]'
                  }`}
                  style={{ transform: 'rotateY(180deg)' }}
                >
                  {c.char ? (
                    <span className="text-glow text-6xl font-extrabold text-gold-500 sm:text-8xl">{c.char}</span>
                  ) : (
                    <>
                      <EmojiGroup emoji={c.emoji} count={c.count} animate={false} size={c.count > 2 ? 'text-2xl sm:text-4xl' : 'text-4xl sm:text-6xl'} />
                      <span dir={english && c.key.startsWith('ex') ? 'ltr' : 'rtl'} className="mt-1 text-center text-sm leading-tight font-extrabold sm:text-lg">
                        {c.label}
                      </span>
                    </>
                  )}
                  {isMatched && (
                    <span className="absolute -top-3 -left-3 grid h-9 w-9 place-items-center rounded-full bg-green-500 text-lg font-extrabold text-white">✓</span>
                  )}
                </div>
              </motion.div>
            </motion.button>
          )
        })}

        <AnimatePresence>
          {bubble && !finished && (
            <motion.div
              initial={{ scale: 0, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0, opacity: 0 }}
              className="pointer-events-none absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-400 px-6 py-3 text-2xl font-extrabold whitespace-nowrap text-night-900 shadow-[0_0_40px_#ffc928]"
            >
              برافو! لقيت زوج ⭐
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {finished && <ActivityDone base={lesson.base} onAgain={again} />}
      <Celebrate show={party} sub={`لقيت كل الأزواج في ${num(tries)} محاولة`} stars={stars} />
    </>
  )
}
