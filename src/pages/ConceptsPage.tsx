import { useParams } from 'react-router-dom'
import { m as motion } from 'motion/react'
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
import ActivityCard from '../components/ActivityCard'
import Art from '../components/Art'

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
        {/* الكارت كله بيتكلم بالماوس، وزرار السماعة هو اللي للكيبورد وقارئ الشاشة */}
        <div
          onClick={() => speak(c.say, 'ar-SA')}
          className="glass-gold block w-full cursor-pointer overflow-hidden rounded-3xl text-right transition-shadow hover:shadow-[0_0_30px_rgb(255_201_40/.45)]"
        >
          <Art image={c.image} art={c.art} alt={c.title} ratio="aspect-[16/10]" index={index} />
          <div className="flex items-center gap-2 bg-night-900/80 p-2 sm:p-3">
            <SpeakButton c={c} />
            <div className="min-w-0 flex-1 text-center">
              <p className="text-xl font-extrabold sm:text-2xl">{c.title}</p>
              <p className="truncate text-sm text-lilac">{c.caption}</p>
            </div>
          </div>
        </div>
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
          <Art image={c.image} art={c.art} alt={c.title} ratio="aspect-[2/1]" index={index + 1} />
          <p className="bg-night-900/80 px-4 py-3 text-center text-lg font-bold">{c.caption}</p>
        </div>
      </Tilt3D>
    </motion.div>
  )
}

