import { useParams, Link } from 'react-router-dom'
import { motion } from 'motion/react'
import PageHero from '../components/PageHero'
import SectionHeader from '../components/SectionHeader'
import LearningPath from '../components/LearningPath'
import Tilt3D from '../components/fx/Tilt3D'
import Reveal from '../components/fx/Reveal'
import { Async } from '../components/QueryState'
import { useConceptTopic } from '../api/queries'
import type { Concept, ConceptTopic, PathStep, TopicActivity } from '../api/types'
import { canWatch, useSubscription } from '../lib/access'
import { activityKey, useAllProgress } from '../lib/progress'
import { pop, speak } from '../lib/sound'
import { ar } from '../lib/storyFormat'

// صفحة قسم شرح (الأشكال، الجمع والطرح…): كروت بصوت + دروس تفاعلية + مسار التعلّم
export default function ConceptsPage() {
  const { category, topic } = useParams()
  const q = useConceptTopic(category, topic)
  return <Async {...q}>{(data) => <ConceptsView data={data} />}</Async>
}

function ConceptsView({ data }: { data: ConceptTopic }) {
  const { subscribed } = useSubscription()
  const progress = useAllProgress()
  const starsOf = (a: TopicActivity) => progress[activityKey(data.category, data.topic, a.slug)]?.game ?? 0
  const tiles = data.concepts.filter((c) => c.size === 'tile')
  const panels = data.concepts.filter((c) => c.size === 'panel')

  // المسار: اللي خلص ✓، أول واحد لسه "أنت هنا"، والمقفول 🔒
  const first = data.activities.findIndex((a) => !starsOf(a) && canWatch(a, subscribed))
  const steps: PathStep[] = data.activities.map((a, i) => ({
    label: '',
    state: starsOf(a) ? 'done' : !canWatch(a, subscribed) ? 'locked' : i === first ? 'current' : 'todo',
  }))
  const earned = data.activities.reduce((s, a) => s + starsOf(a), 0)

  return (
    <>
      <PageHero title={data.title} decor={data.decor} subtitle={data.subtitle} />

      {tiles.length > 0 && (
        <section className="mx-auto mt-10 grid max-w-5xl grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {tiles.map((c, i) => (
            <ConceptCard key={c.title} c={c} index={i} />
          ))}
        </section>
      )}
      {panels.length > 0 && (
        <section className="mx-auto mt-10 grid max-w-5xl gap-6 sm:grid-cols-2">
          {panels.map((c, i) => (
            <ConceptPanel key={c.title} c={c} index={i} />
          ))}
        </section>
      )}

      <section className="mx-auto mt-14 max-w-5xl">
        <SectionHeader title="دروس تفاعلية" />
        <div className={`grid grid-cols-2 gap-4 sm:gap-5 ${data.activities.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
          {data.activities.map((a, i) => (
            <Reveal key={a.slug} delay={i * 0.08} className="h-full">
              <ActivityCard a={a} to={`/learn/${data.category}/${data.topic}/${a.slug}`} stars={starsOf(a)} locked={!canWatch(a, subscribed)} />
            </Reveal>
          ))}
        </div>
      </section>

      <LearningPath
        path={{ title: 'مسار التعلّم', subtitle: 'أكمل الدروس واجمع النجوم', steps, stars: earned ? `${ar(earned)} / ${ar(data.activities.length * 3)}` : undefined, rewardImage: data.rewardImage }}
      />
    </>
  )
}

function SpeakButton({ c, dark }: { c: Concept; dark?: boolean }) {
  return (
    <motion.button
      onClick={(e) => (e.stopPropagation(), pop(), speak(c.say, 'ar-SA'))}
      whileHover={{ scale: 1.15, rotate: -8 }}
      whileTap={{ scale: 0.85 }}
      aria-label={`اسمع: ${c.title}`}
      className={`${dark ? 'bg-night-900 ring-2 ring-gold-200' : 'btn-gold'} grid h-11 w-11 shrink-0 place-items-center rounded-full text-xl shadow-[0_0_16px_rgb(255_201_40/.6)] sm:h-12 sm:w-12`}
    >
      🔊
    </motion.button>
  )
}

// كارت صغير (شكل): الصورة فوق والاسم والسمّاعة تحت
function ConceptCard({ c, index }: { c: Concept; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotateX: 30 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ type: 'spring', stiffness: 110, damping: 14, delay: (index % 4) * 0.08 }}
    >
      <Tilt3D className="h-full">
        <button
          onClick={() => speak(c.say, 'ar-SA')}
          className="glass-gold block w-full overflow-hidden rounded-3xl text-right transition-shadow hover:shadow-[0_0_30px_rgb(255_201_40/.45)]"
        >
          <img src={c.image} alt={c.title} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover" />
          <div className="flex items-center gap-2 bg-night-900/80 p-2 sm:p-3">
            <SpeakButton c={c} />
            <div className="min-w-0 flex-1 text-center">
              <p className="text-xl font-extrabold sm:text-2xl">{c.title}</p>
              <p className="truncate text-sm text-lilac">{c.caption}</p>
            </div>
          </div>
        </button>
      </Tilt3D>
    </motion.div>
  )
}

// لوحة كبيرة (الجمع، الوزن…): عنوان دهبي فوق والجملة تحت
function ConceptPanel({ c, index }: { c: Concept; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50, rotateY: index % 2 ? 20 : -20 }}
      whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ type: 'spring', stiffness: 90, damping: 14, delay: (index % 2) * 0.12 }}
      style={{ transformPerspective: 1200 }}
    >
      <Tilt3D max={8} className="h-full">
        <div className="glass-gold overflow-hidden rounded-[2rem]">
          <div className="btn-gold flex items-center justify-between gap-3 px-4 py-2">
            <h3 className="text-2xl font-extrabold text-night-900 sm:text-3xl">{c.title}</h3>
            <SpeakButton c={c} dark />
          </div>
          <img src={c.image} alt={c.title} loading="lazy" decoding="async" className="aspect-[2/1] w-full object-cover" />
          <p className="bg-night-900/80 px-4 py-3 text-center text-lg font-bold">{c.caption}</p>
        </div>
      </Tilt3D>
    </motion.div>
  )
}

function ActivityCard({ a, to, stars, locked }: { a: TopicActivity; to: string; stars: number; locked: boolean }) {
  return (
    <Tilt3D className="h-full">
      <Link
        to={to}
        onClick={() => pop()}
        data-activity={a.slug}
        className="glass-gold group relative flex h-full flex-col overflow-hidden rounded-3xl transition-shadow hover:shadow-[0_0_30px_rgb(255_201_40/.45)]"
      >
        <div className="relative">
          <img src={a.image} alt="" loading="lazy" decoding="async" className="aspect-[2/1] w-full object-cover transition-transform duration-500 group-hover:scale-110" />
          <span className="btn-gold absolute bottom-2 left-1/2 grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full text-xl shadow-[0_0_20px_rgb(255_201_40/.7)] transition-transform group-hover:scale-125">
            {locked ? '🔒' : '▶'}
          </span>
          {a.free && !stars && <span className="absolute top-2 right-2 rounded-full bg-green-500 px-2 text-xs font-bold">مجاني</span>}
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-1 p-3 text-center">
          <p className="text-lg font-extrabold sm:text-xl">{a.title}</p>
          <p className="text-lg tracking-widest" aria-label={`${stars} نجوم`}>
            {[1, 2, 3].map((n) => (
              <span key={n} className={n <= stars ? 'text-gold-300 drop-shadow-[0_0_6px_#ffc928]' : 'text-white/25'}>
                ★
              </span>
            ))}
          </p>
        </div>
      </Link>
    </Tilt3D>
  )
}
