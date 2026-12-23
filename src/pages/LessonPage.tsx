import { Link, useParams } from 'react-router-dom'
import { m as motion } from 'motion/react'
import EmojiGroup from '../components/EmojiGroup'
import LessonStage from '../components/LessonStage'
import PageHero from '../components/PageHero'
import Reveal from '../components/fx/Reveal'
import Tilt3D from '../components/fx/Tilt3D'
import { fadeUp } from '../components/fx/fadeUp'
import {ACTIVITIES, type Activity} from '../lib/lessonLogic'
import type { Lesson } from '../lib/lessonLogic'
import { useLesson } from '../api/queries'
import { Async } from '../components/QueryState'
import { useLessonProgress } from '../lib/progress'
import { pop, speak } from '../lib/sound'
import { useTrack } from '../lib/track'

function ActivityTile({ icon, bg, title, sub, to, onClick, done, index }: {
  icon: string
  bg: string
  title: string
  sub: string
  to?: string
  onClick?: () => void
  done: boolean
  index: number
}) {
  const body = (
    <Tilt3D max={16} className="h-full">
      <div className="glass-gold group relative flex h-full flex-col items-center gap-2 rounded-3xl p-4 text-center transition hover:border-gold-300 hover:bg-night-700/60">
        {done && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-2 left-2 grid h-8 w-8 place-items-center rounded-full bg-green-500 text-lg font-extrabold shadow-[0_0_14px_#22c55e]">
            ✓
          </motion.span>
        )}
        <motion.span
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, delay: index * 0.3 }}
          style={{ transform: 'translateZ(40px)' }}
          className={`grid h-20 w-20 place-items-center rounded-full text-4xl shadow-[inset_0_-6px_12px_rgb(0_0_0/.35),inset_0_5px_10px_rgb(255_255_255/.45),0_10px_20px_rgb(0_0_0/.4)] transition group-hover:scale-110 ${bg}`}
        >
          {icon}
        </motion.span>
        <span className="text-xl font-extrabold">{title}</span>
        <span className="text-xs text-white/70">{sub}</span>
      </div>
    </Tilt3D>
  )
  return to ? (
    <Link to={to} className="block h-full" onClick={() => pop()}>
      {body}
    </Link>
  ) : (
    <button onClick={onClick} className="block h-full w-full">
      {body}
    </button>
  )
}

export default function LessonPage() {
  const { category, topic, item: slug } = useParams()
  const q = useLesson(category, topic, slug)
  return <Async {...q}>{(lesson) => <LessonView lesson={lesson} />}</Async>
}

function LessonView({ lesson }: { lesson: Lesson }) {
  const { done, complete } = useLessonProgress(lesson?.base ?? '')
  useTrack({ kind: 'lesson', ref: lesson.base, title: lesson.title, category: lesson.list.category })

  const { item, list, numbers, examples } = lesson
  const english = list.lang === 'en-US'
  const doneCount = ACTIVITIES.filter((a) => done[a]).length
  const isDone = (a: Activity) => Boolean(done[a])

  const listen = () => {
    pop()
    speak(numbers ? `${item.char}. ${item.name}` : english ? `${item.char}. ${item.char}. ${examples.map((e) => e.say).join(', ')}` : `${item.name}. ${examples.map((e) => e.say).join('، ')}`, list.lang)
    complete('listen')
  }

  return (
    <>
      <PageHero title={lesson.title} decor={list.decor} subtitle={lesson.subtitle}>
        {numbers && (
          <motion.p {...fadeUp(0.5)} className="glass-gold mx-auto mt-2 w-fit rounded-full px-8 py-1 text-3xl font-extrabold">
            ★ {item.name} ★
          </motion.p>
        )}
      </PageHero>

      <LessonStage lesson={lesson} onDone={() => complete('watch')} />

      {/* الأنشطة */}
      <section className="mx-auto mt-8 grid max-w-5xl grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { icon: '🔊', bg: 'bg-gradient-to-b from-sky-400 to-blue-700', title: numbers ? 'اسمع الرقم' : 'اسمع الحرف', sub: 'استمع وكرّر بصوت عالٍ', onClick: listen, a: 'listen' as const },
          { icon: '✏️', bg: 'bg-gradient-to-b from-violet-400 to-purple-700', title: numbers ? 'اكتب الرقم' : 'اكتب الحرف', sub: 'تتبّع بإصبعك', to: `${lesson.base}/trace`, a: 'trace' as const },
          { icon: numbers ? '❓' : '🖼️', bg: 'bg-gradient-to-b from-green-400 to-green-700', title: lesson.chooseTitle, sub: numbers ? 'عدّ واختار الصح' : 'اختار الصورة الصح', to: `${lesson.base}/choose`, a: 'choose' as const },
          { icon: '🎮', bg: 'bg-gradient-to-b from-pink-400 to-rose-600', title: numbers ? 'لعبة الرقم' : 'لعبة الحرف', sub: 'العب واجمع النجوم', to: `${lesson.base}/game`, a: 'game' as const },
        ].map((t, i) => (
          <Reveal key={t.a} delay={i * 0.08} className="h-full">
            <ActivityTile {...t} done={isDone(t.a)} index={i} />
          </Reveal>
        ))}
      </section>

      {/* الأمثلة */}
      <section className="mx-auto mt-6 grid max-w-5xl grid-cols-3 gap-3 sm:gap-5">
        {examples.map((e, i) => (
          <Reveal key={e.label} delay={i * 0.1}>
            <Tilt3D max={14}>
              <button
                onClick={() => {
                  pop(1.2)
                  speak(e.say, list.lang)
                }}
                className="glass-gold group flex w-full flex-col items-center gap-2 rounded-3xl bg-[radial-gradient(circle_at_50%_30%,#2a3a9a,#0b1242)] p-3 sm:p-5"
              >
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.4 }}
                  className="grid min-h-[6rem] place-items-center transition group-hover:scale-110"
                >
                  <EmojiGroup emoji={e.emoji} count={e.count} size="text-5xl sm:text-7xl" animate={false} />
                </motion.div>
                <div className="h-4 w-3/4 bg-[radial-gradient(closest-side,rgb(255_201_40/.4)_55%,transparent)]" />
                <span className="glass-gold w-full rounded-full py-1 text-base font-extrabold sm:text-xl">{e.label}</span>
              </button>
            </Tilt3D>
          </Reveal>
        ))}
      </section>

      {/* التقدّم + الدرس التالي */}
      <section className="mx-auto mt-6 flex max-w-5xl flex-col items-center gap-4 md:flex-row">
        <div className="glass-gold flex-1 rounded-3xl px-5 py-3 text-center">
          <p className="font-extrabold">★ تقدّمك في الدرس</p>
          <div className="mt-1 flex justify-center gap-1 text-3xl">
            {ACTIVITIES.map((a, i) => (
              <motion.span
                key={a}
                animate={done[a] ? { scale: [1, 1.3, 1] } : {}}
                transition={{ delay: i * 0.1 }}
                className={done[a] ? 'text-gold-400 drop-shadow-[0_0_8px_#ffc928]' : 'text-white/25'}
              >
                ★
              </motion.span>
            ))}
          </div>
          <div className="mx-auto mt-1 h-2 max-w-xs overflow-hidden rounded-full bg-night-700">
            <motion.div className="h-full rounded-full bg-gold-400" animate={{ width: `${(doneCount / ACTIVITIES.length) * 100}%` }} />
          </div>
          <p className="mt-1 text-sm text-white/70">
            {doneCount} من {ACTIVITIES.length}
          </p>
        </div>
        {lesson.next && (
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.94 }} className="flex-1">
            <Link to={lesson.next.to} className="btn-gold flex items-center justify-center gap-3 rounded-full px-6 py-4 text-2xl font-extrabold">
              الدرس التالي: {lesson.next.title}
              <span className="grid h-10 w-10 place-items-center rounded-full bg-night-900 text-gold-300">←</span>
            </Link>
          </motion.div>
        )}
      </section>
    </>
  )
}
