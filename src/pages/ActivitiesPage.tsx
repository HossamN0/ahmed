import { useDeferredValue, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { m as motion } from 'motion/react'
import PageHero from '../components/PageHero'
import SectionHeader from '../components/SectionHeader'
import Marked from '../components/Marked'
import ActivityCard from '../components/ActivityCard'
import FunFilters from '../components/fun/FunFilters'
import Reveal from '../components/fx/Reveal'
import { fadeUp } from '../components/fx/fadeUp'
import { Async } from '../components/QueryState'
import { useAllActivities, useSiteBlock } from '../api/queries'
import type { ActivityEntry, SiteBlocks } from '../api/types'
import { canWatch, useSubscription } from '../lib/access'
import { activityKey, useAllProgress } from '../lib/progress'
import { pop } from '../lib/sound'
import { ar } from '../lib/storyFormat'

const decor = ['✏️', '★', '🧩', '✦', '🎯']

export default function ActivitiesPage() {
  const block = useSiteBlock('activities')
  const list = useAllActivities()
  const data = block.data && list.data ? { block: block.data, list: list.data } : undefined
  return (
    <Async data={data} isLoading={block.isLoading || list.isLoading} error={block.error ?? list.error} refetch={() => (block.refetch(), list.refetch())}>
      {(d) => <ActivitiesView {...d} />}
    </Async>
  )
}

const norm = (s: string) => s.replace(/[ًٌٍَُِّْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase()

function ActivitiesView({ block, list }: { block: SiteBlocks['activities']; list: ActivityEntry[] }) {
  const { subscribed } = useSubscription()
  const progress = useAllProgress()
  const [query, setQuery] = useState('')
  const [params, setParams] = useSearchParams()
  const cat = params.get('cat')
  const setCat = (c: string | null) => setParams(c ? { cat: c } : {}, { replace: true })
  const q = norm(useDeferredValue(query).trim())

  const starsOf = (a: ActivityEntry) => progress[activityKey(a.category, a.topic, a.slug)]?.game ?? 0
  const categories = useMemo(() => {
    const seen = new Map<string, string>()
    for (const a of list) seen.set(a.category, a.categoryTitle)
    return [...seen].map(([slug, title]) => ({ slug, title, icon: null }))
  }, [list])
  const shown = list.filter((a) => (!cat || a.category === cat) && (!q || norm(`${a.title} ${a.topicTitle} ${a.categoryTitle}`).includes(q)))
  const done = list.filter((a) => starsOf(a) > 0).length

  return (
    <div className="pb-6">
      <PageHero title={block.title} decor={decor} subtitle={block.subtitle}>
        <motion.p {...fadeUp(0.5)} className="mt-1 text-3xl font-extrabold sm:text-5xl">
          <Marked text={block.tagline} />
        </motion.p>
      </PageHero>

      <section className="mx-auto mt-10 max-w-4xl">
        <SectionHeader title={block.quick_title} />
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 sm:gap-5">
          {block.quick.map((it, i) => (
            <motion.div
              key={it.to}
              initial={{ opacity: 0, scale: 0.4, rotateY: 160 }}
              whileInView={{ opacity: 1, scale: 1, rotateY: 0 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 80, damping: 12, delay: i * 0.08 }}
              style={{ transformPerspective: 800 }}
            >
              <Link to={it.to} onClick={() => pop()} className="group block text-center">
                <motion.span
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: i * 0.35 }}
                  className="btn-gold mx-auto grid aspect-square w-full max-w-[7rem] place-items-center rounded-full text-4xl shadow-[0_0_30px_rgb(255_201_40/.5)] transition-transform group-hover:scale-110 sm:text-5xl"
                >
                  {it.icon}
                </motion.span>
                <span className="mt-2 block text-base font-extrabold sm:text-lg">{it.label}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <FunFilters placeholder={block.search_placeholder} query={query} onQuery={setQuery} categories={categories} cat={cat} onCat={setCat} />

      <section className="mt-8">
        <SectionHeader title={block.list_title} />
        <p className="-mt-2 mb-4 text-lg font-bold text-gold-200" aria-live="polite">
          ★ {block.done_label.replace('{done}', ar(done)).replace('{total}', ar(list.length))}
        </p>
        {shown.length === 0 ? (
          <p className="py-10 text-center text-xl font-bold text-lilac">{block.empty} 🔍</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
            {shown.map((a, i) => (
              <Reveal key={a.id} delay={(i % 4) * 0.06} className="h-full">
                <ActivityCard
                  a={a}
                  to={`/learn/${a.category}/${a.topic}/${a.slug}`}
                  stars={starsOf(a)}
                  locked={!canWatch(a, subscribed)}
                  meta={`${a.categoryTitle} • ${a.topicTitle}`}
                />
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
