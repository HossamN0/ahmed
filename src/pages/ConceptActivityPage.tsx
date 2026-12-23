import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { m as motion } from 'motion/react'
import HeroTitle from '../components/fx/HeroTitle'
import Celebrate from '../components/fx/Celebrate'
import { MetaPill } from '../components/StoryCard'
import Quiz from '../components/quiz/Quiz'
import { Async, PageLoading } from '../components/QueryState'
import { useActivityConfig, useConceptTopic } from '../api/queries'
import type { ConceptTopic } from '../api/types'
import { canWatch, useSubscription } from '../lib/access'
import { activityKey, useLessonProgress } from '../lib/progress'
import { withNext } from '../lib/auth'
import { pop } from '../lib/sound'
import Art from '../components/Art'
import { useTrack } from '../lib/track'

// درس تفاعلي جوّه قسم شرح (الأسئلة جاية من قاعدة البيانات)
export default function ConceptActivityPage() {
  const { category, topic, item } = useParams()
  const q = useConceptTopic(category, topic)
  return <Async {...q}>{(data) => <ActivityView key={item} data={data} />}</Async>
}

function ActivityView({ data }: { data: ConceptTopic }) {
  const { item } = useParams()
  const idx = data.activities.findIndex((a) => a.slug === item)
  const a = data.activities[idx]
  useTrack(a ? { kind: 'concept', ref: activityKey(data.category, data.topic, a.slug), title: a.title, category: data.category, image: a.image } : null)
  const { subscribed } = useSubscription()
  const can = !!a && canWatch(a, subscribed)
  const config = useActivityConfig(a?.id, can)
  const { done, complete } = useLessonProgress(a ? activityKey(data.category, data.topic, a.slug) : '')
  const [round, setRound] = useState(0)
  const [win, setWin] = useState<number | null>(null)
  const [finished, setFinished] = useState(false)
  const base = `/learn/${data.category}/${data.topic}`

  if (!a)
    return (
      <div className="mt-16 text-center">
        <p className="text-2xl font-bold">الدرس ده مش موجود</p>
        <Link to={base} className="btn-gold mt-4 inline-block rounded-full px-6 py-2 font-extrabold">
          ارجع لـ {data.title}
        </Link>
      </div>
    )

  const next = data.activities[idx + 1]
  const locked = !can || (config.isFetched && !config.data)
  const onDone = (stars: number) => {
    complete('game', stars)
    setWin(stars)
    setFinished(true)
    setTimeout(() => setWin(null), 2600)
  }

  return (
    <div className="pb-6">
      <section className="mx-auto mt-6 max-w-5xl text-center">
        <Link to={base} className="text-sm text-lilac hover:text-gold-200">
          {data.title} ←
        </Link>
        <HeroTitle text={a.title} className="mt-2 text-4xl sm:text-6xl" />
        {done.game ? (
          <div className="mt-3 flex justify-center">
            <MetaPill icon="🏅">
              أحسن نتيجة: <span className="text-gold-300">{'★'.repeat(done.game)}</span>
            </MetaPill>
          </div>
        ) : null}
      </section>

      <motion.div
        initial={{ opacity: 0, y: 40, rotateX: 20 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ type: 'spring', stiffness: 80, damping: 14 }}
        style={{ transformPerspective: 1200 }}
        className="glass-gold mx-auto mt-6 max-w-4xl rounded-[2rem] p-4 sm:p-8"
      >
        {locked ? (
          <div className="relative overflow-hidden rounded-3xl">
            <Art image={a.image} art={a.art} ratio="aspect-[2/1]" index={a.id} className="opacity-50" />
            <div className="absolute inset-0 grid place-items-center bg-night-950/50 p-4 text-center">
              <div>
                <p className="text-5xl">🔒</p>
                <p className="mt-2 text-2xl font-extrabold">الدرس ده للمشتركين</p>
                <Link to={withNext('/subscribe', `${base}/${a.slug}`)} className="btn-gold mt-3 inline-block rounded-full px-6 py-2 text-lg font-extrabold">
                  ★ اشترك وافتح كل الدروس
                </Link>
              </div>
            </div>
          </div>
        ) : !config.data ? (
          <PageLoading label="بنجهّز الدرس…" />
        ) : finished ? (
          <div className="grid min-h-64 place-items-center text-center">
            <div>
              <p className="text-6xl">🎉</p>
              <p className="mt-2 text-3xl font-extrabold">خلّصت الدرس!</p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button onClick={() => (pop(), setFinished(false), setRound((r) => r + 1))} className="rounded-full border-2 border-gold-400 px-6 py-2 text-lg font-extrabold">
                  ↻ حاول تاني
                </button>
                {next ? (
                  <Link to={`${base}/${next.slug}`} onClick={() => pop()} className="btn-gold rounded-full px-6 py-2 text-lg font-extrabold">
                    الدرس اللي بعده: {next.title}
                  </Link>
                ) : (
                  <Link to={base} className="btn-gold rounded-full px-6 py-2 text-lg font-extrabold">
                    ارجع للقسم
                  </Link>
                )}
              </div>
            </div>
          </div>
        ) : (
          <Quiz key={`${a.slug}-${round}`} config={config.data} onDone={onDone} />
        )}
      </motion.div>

      <Celebrate show={win !== null} title={win === 3 ? 'ممتاز!' : win === 2 ? 'برافو!' : 'شاطر!'} sub="كسبت نجوم ✨" stars={win ?? 0} />
    </div>
  )
}
