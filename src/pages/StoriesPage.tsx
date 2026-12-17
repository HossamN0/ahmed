import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import PageHero from '../components/PageHero'
import StoryCard from '../components/StoryCard'
import { fadeUp } from '../components/fx/fadeUp'
import { Async } from '../components/QueryState'
import { useStoryTopic } from '../api/queries'
import type { StoryTopic } from '../api/types'
import { matchesAge, type StoryAge } from '../lib/storyFormat'
import { canWatch, useSubscription } from '../lib/access'
import { useAllProgress } from '../lib/progress'
import { pop } from '../lib/sound'

const AGES: { id: StoryAge; label: string; icon: string }[] = [
  { id: 'all', label: 'الكل', icon: '⭐' },
  { id: '4-6', label: '٤ - ٦ سنوات', icon: '🧒' },
  { id: '7-9', label: '٧ - ٩ سنوات', icon: '📚' },
  { id: '10+', label: '+١٠ سنوات', icon: '🧸' },
]

// صفحة قايمة القصص (قصص الأنبياء): بحث + فلتر بالسن + كروت
export default function StoriesPage() {
  const { category, topic } = useParams()
  const q = useStoryTopic(category, topic)
  return <Async {...q}>{(data) => <StoriesView data={data} />}</Async>
}

function StoriesView({ data }: { data: StoryTopic }) {
  const { category, topic } = data
  const { subscribed } = useSubscription()
  const progress = useAllProgress()
  const [query, setQuery] = useState('')
  const [age, setAge] = useState<StoryAge>('all')
  const [freeOnly, setFreeOnly] = useState(false)

  const list = useMemo(() => {
    const q = query.trim().replace(/[أإآ]/g, 'ا')
    return data.stories.filter(
      (st) => matchesAge(st, age) && (!freeOnly || st.free) && (!q || `${st.title} ${st.value}`.replace(/[أإآ]/g, 'ا').includes(q)),
    )
  }, [data, query, age, freeOnly])

  const base = `/learn/${category}/${topic}`

  return (
    <>
      <PageHero title={data.title} decor={data.decor} subtitle={data.subtitle} />

      {/* البحث */}
      <motion.label
        {...fadeUp(0.8)}
        className="glass-gold mx-auto mt-6 flex max-w-xl items-center gap-3 rounded-full px-3 py-2 focus-within:shadow-[0_0_30px_rgb(255_201_40/.5)]"
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-gold-400 text-lg">🔍</span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث عن قصة..."
          className="w-full bg-transparent text-lg outline-none placeholder:text-lilac/80"
        />
        {query && (
          <button onClick={() => setQuery('')} aria-label="امسح البحث" className="px-2 text-xl text-white/60 hover:text-white">
            ✕
          </button>
        )}
      </motion.label>

      {/* فلتر السن */}
      <motion.div {...fadeUp(0.9)} className="mx-auto mt-5 flex max-w-4xl flex-wrap items-center justify-center gap-2 sm:gap-3">
        {AGES.map((a) => (
          <button
            key={a.id}
            onClick={() => {
              setAge(a.id)
              pop(1.1)
            }}
            className={`relative flex items-center gap-2 rounded-full border px-4 py-1.5 text-base font-extrabold transition sm:px-6 sm:text-lg ${
              age === a.id ? 'border-transparent text-night-900' : 'border-gold-400/60 hover:bg-white/5'
            }`}
          >
            {age === a.id && <motion.span layoutId="age-pill" className="btn-gold absolute inset-0 -z-10 rounded-full" />}
            {a.label} <span aria-hidden>{a.icon}</span>
          </button>
        ))}
        <button
          onClick={() => setFreeOnly((f) => !f)}
          aria-pressed={freeOnly}
          title="المجاني بس"
          className={`flex h-11 items-center gap-1 rounded-full px-3 text-lg font-extrabold transition ${freeOnly ? 'bg-green-500 shadow-[0_0_16px_#22c55e]' : 'btn-gold'}`}
        >
          {freeOnly ? '🎁 المجاني' : '⚙️'}
        </button>
      </motion.div>

      <section className="mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((st, i) => (
            <StoryCard
              key={st.slug}
              story={st}
              index={i}
              to={`${base}/${st.slug}`}
              locked={!canWatch(st, subscribed)}
              watched={!!progress[`${base}/${st.slug}`]?.watch}
            />
          ))}
        </AnimatePresence>
      </section>

      {list.length === 0 && (
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="mt-8 text-center">
          <img src="/img/mascot.webp" alt="" className="mascot-img animate-float mx-auto h-28" />
          <p className="mt-2 text-xl font-extrabold">مالقيناش قصة بالاسم ده 🔍</p>
          <button
            onClick={() => {
              setQuery('')
              setAge('all')
              setFreeOnly(false)
            }}
            className="btn-gold mt-3 rounded-full px-6 py-2 font-extrabold"
          >
            اعرض كل القصص
          </button>
        </motion.div>
      )}
    </>
  )
}
