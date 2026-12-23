import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import ActivityDone from '../../components/ActivityDone'
import EmojiGroup from '../../components/EmojiGroup'
import PageHero from '../../components/PageHero'
import Celebrate from '../../components/fx/Celebrate'
import { fadeUp } from '../../components/fx/fadeUp'
import {buildQuestions} from '../../lib/lessonLogic'
import type { Lesson } from '../../lib/lessonLogic'
import { useLesson } from '../../api/queries'
import { Async } from '../../components/QueryState'
import { useLessonProgress } from '../../lib/progress'
import { pop, speak } from '../../lib/sound'

// نشاط "عدّ واختر" (أرقام) / "اختر الصورة الصحيحة" (حروف): ٥ أسئلة
export default function ChoosePage() {
  const { category, topic, item } = useParams()
  const q = useLesson(category, topic, item)
  return <Async {...q}>{(lesson) => <ChooseView lesson={lesson} />}</Async>
}

function ChooseView({ lesson }: { lesson: Lesson }) {
  const { complete } = useLessonProgress(lesson?.base ?? '')
  const questions = useMemo(() => (lesson ? buildQuestions(lesson) : []), [lesson?.base]) // eslint-disable-line react-hooks/exhaustive-deps
  const [q, setQ] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [wrong, setWrong] = useState<number[]>([])
  const [mistakes, setMistakes] = useState(0)
  const [finished, setFinished] = useState(false)
  const [party, setParty] = useState(false)

  const question = questions[q]
  const lang = lesson?.list.lang ?? 'ar-SA'
  const english = lang === 'en-US'

  // السؤال بيتقري لوحده أول ما يظهر
  useEffect(() => {
    if (question) speak(question.say, lang)
  }, [q, question, lang])

  if (!question) return null

  const solved = picked !== null && question.choices[picked].correct
  const stars = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1

  const choose = (i: number) => {
    if (solved) return
    const c = question.choices[i]
    if (c.correct) {
      setPicked(i)
      pop(1.4)
      speak(english ? `${c.say}. Great!` : `أحسنت! ${c.say}`, lang)
    } else {
      setWrong((w) => (w.includes(i) ? w : [...w, i]))
      setMistakes((m) => m + 1)
      speak(english ? 'Try again' : 'حاول تاني', lang)
    }
  }

  const next = () => {
    if (q === questions.length - 1) {
      setFinished(true)
      setParty(true)
      complete('choose', stars)
      speak(english ? 'Great job!' : 'برافو! خلّصت كل الأسئلة', lang)
      setTimeout(() => setParty(false), 2600)
      return
    }
    setQ(q + 1)
    setPicked(null)
    setWrong([])
  }

  const again = () => {
    setQ(0)
    setPicked(null)
    setWrong([])
    setMistakes(0)
    setFinished(false)
  }

  const num = (n: number) => n.toLocaleString('ar-EG')

  return (
    <>
      <PageHero title={lesson.chooseTitle} decor={lesson.list.decor}>
        <motion.p {...fadeUp(0.5)} className="mt-2 text-2xl font-extrabold sm:text-4xl">
          {question.prompt} <span className="text-rose-400">{question.highlight}</span>؟
        </motion.p>
        {english && (
          <motion.p {...fadeUp(0.6)} dir="ltr" className="mt-1 text-lg font-bold">
            Which picture starts with <span className="text-rose-400">{lesson.item.char}</span>?
          </motion.p>
        )}
      </PageHero>

      <section className="relative mx-auto mt-10 max-w-5xl rounded-[2rem] border-4 border-gold-400 bg-[#fdf3d8] p-3 pt-12 text-night-900 shadow-[0_0_50px_rgb(255_201_40/.35)] sm:p-8 sm:pt-14">
        <button
          onClick={() => speak(question.say, lang)}
          className="absolute -top-6 right-4 flex items-center gap-2 rounded-full border-2 border-gold-400 bg-white py-1 pr-1 pl-4 text-sm font-extrabold shadow-lg transition hover:scale-105"
        >
          <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-b from-sky-400 to-blue-700 text-xl">🔊</span>
          اسمع السؤال وكرّر
        </button>

        <AnimatePresence mode="wait">
          <motion.div
            key={q}
            initial={{ opacity: 0, rotateY: -40, x: 80 }}
            animate={{ opacity: 1, rotateY: 0, x: 0 }}
            exit={{ opacity: 0, rotateY: 40, x: -80 }}
            transition={{ type: 'spring', stiffness: 110, damping: 15 }}
            style={{ transformPerspective: 1000 }}
            className="grid grid-cols-3 gap-2 sm:gap-6"
          >
            {question.choices.map((c, i) => {
              const isRight = picked === i
              const isWrong = wrong.includes(i)
              return (
                <motion.button
                  key={i}
                  onClick={() => choose(i)}
                  initial={{ y: 40, opacity: 0 }}
                  animate={isWrong ? { x: [0, -12, 12, -8, 8, 0], y: 0, opacity: 0.55 } : { y: 0, opacity: 1, scale: isRight ? 1.05 : 1 }}
                  transition={{ delay: isWrong ? 0 : i * 0.08 }}
                  whileHover={!solved ? { y: -8 } : {}}
                  whileTap={{ scale: 0.95 }}
                  className={`relative flex flex-col items-center rounded-3xl border-4 bg-white/70 p-2 pb-3 transition-shadow sm:p-4 ${
                    isRight
                      ? 'border-green-500 shadow-[0_0_40px_rgb(34_197_94/.8)]'
                      : isWrong
                        ? 'border-rose-400'
                        : 'border-gold-300 hover:shadow-[0_0_30px_rgb(255_201_40/.6)]'
                  }`}
                >
                  {isRight && (
                    <motion.span
                      initial={{ scale: 0, rotate: -90 }}
                      animate={{ scale: 1, rotate: 0 }}
                      className="absolute -top-4 -left-3 z-10 grid h-12 w-12 place-items-center rounded-full bg-green-500 text-2xl font-extrabold text-white shadow-[0_0_20px_#22c55e]"
                    >
                      ✓
                    </motion.span>
                  )}
                  <div className="grid aspect-square w-full place-items-center rounded-2xl bg-[linear-gradient(180deg,#bfe3ff,#e9f7ff_60%,#b6e39b)] p-2">
                    <EmojiGroup emoji={c.emoji} count={c.count} size={c.count > 3 ? 'text-3xl sm:text-5xl' : 'text-5xl sm:text-8xl'} />
                  </div>
                  {lesson.numbers && <span className="mt-1 text-4xl font-extrabold text-night-800 sm:text-6xl">{num(c.count)}</span>}
                  <span dir={english ? 'ltr' : 'rtl'} className="mt-1 text-base leading-tight font-extrabold sm:text-3xl">
                    {c.label}
                  </span>
                  <span className={`mt-2 rounded-full px-2 py-0.5 text-[11px] font-bold sm:px-3 sm:text-sm ${isRight ? 'bg-green-500 text-white' : 'bg-violet-200'}`}>
                    {isRight && '✓ '}
                    {c.hint}
                  </span>
                </motion.button>
              )
            })}
          </motion.div>
        </AnimatePresence>
      </section>

      {/* الشريط اللي تحت */}
      <section className="mx-auto mt-6 flex max-w-5xl flex-col items-center gap-4 sm:flex-row">
        <div className="glass-gold rounded-3xl px-5 py-2 text-center">
          <p className="font-extrabold">
            السؤال {num(q + 1)} من {num(questions.length)}
          </p>
          <div className="mt-1 flex gap-1.5">
            {questions.map((_, i) => {
              const ok = i < q || (i === q && solved) || finished
              return (
                <span key={i} className={`grid h-7 w-7 place-items-center rounded-full border-2 border-gold-400 text-sm ${ok ? 'bg-gold-400 text-night-900' : ''}`}>
                  {ok ? '★' : ''}
                </span>
              )
            })}
          </div>
        </div>
        <AnimatePresence>
          {solved && !finished && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="glass-gold flex-1 rounded-3xl px-5 py-2 text-center">
              <p className="text-xl font-extrabold">أحسنت! ⭐</p>
              <p className="text-sm text-white/70">إجابة صحيحة</p>
            </motion.div>
          )}
        </AnimatePresence>
        {!finished && (
          <motion.button
            disabled={!solved}
            onClick={next}
            animate={solved ? { scale: [1, 1.06, 1] } : {}}
            transition={{ duration: 1, repeat: Infinity }}
            className="btn-gold rounded-full px-8 py-3 text-2xl font-extrabold disabled:opacity-40 disabled:grayscale sm:ms-auto"
          >
            {q === questions.length - 1 ? 'خلّصت!' : 'السؤال التالي ‹'}
          </motion.button>
        )}
      </section>

      {finished && <ActivityDone base={lesson.base} onAgain={again} />}
      <Celebrate show={party} sub={english ? 'Great job!' : 'خلّصت كل الأسئلة'} stars={stars} />
    </>
  )
}
