import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import PageHero from '../../components/PageHero'
import FunCard from '../../components/fun/FunCard'
import FunFilters from '../../components/fun/FunFilters'
import { norm } from '../../lib/storyFormat'
import ContinueBanner from '../../components/fun/ContinueBanner'
import { Async } from '../../components/QueryState'
import { useFunSection } from '../../api/queries'
import type { FunSectionData } from '../../api/types'
import { canWatch, useSubscription } from '../../lib/access'
import { useWatchHistory } from '../../lib/watchHistory'
import { pop } from '../../lib/sound'

const decor = ['★', '✦', '☾', '★', '✦']

export default function CartoonsPage() {
  const q = useFunSection('cartoons')
  return <Async {...q}>{(d) => <CartoonsView data={d} />}</Async>
}

function CartoonsView({ data }: { data: FunSectionData }) {
  const { section, categories, items } = data
  const { subscribed } = useSubscription()
  const history = useWatchHistory().data?.filter((h) => h.section === 'cartoons') ?? []
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState<string | null>(null)
  const list = useMemo(() => {
    const q = norm(query)
    return items.filter((it) => (!cat || it.category === cat) && (!q || norm(`${it.title} ${it.subtitle ?? ''}`).includes(q)))
  }, [items, cat, query])

  return (
    <div className="pb-6">
      <PageHero title={section.title} subtitle={section.subtitle} decor={decor} />
      <FunFilters placeholder={section.searchPlaceholder ?? 'ابحث…'} query={query} onQuery={setQuery} categories={categories} cat={cat} onCat={setCat} />

      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((it, i) => (
            <FunCard
              key={it.id}
              item={it}
              index={i}
              locked={!canWatch(it, subscribed)}
              done={history.some((h) => h.itemId === it.id)}
              doneLabel="▶ بتتفرج"
              onClick={() => (pop(), navigate(`/fun/cartoons/${it.slug}`))}
            />
          ))}
        </AnimatePresence>
      </div>
      {list.length === 0 && (
        <p className="mt-8 text-center text-xl font-bold text-lilac">
          مفيش كرتون بالاسم ده 🤔{' '}
          <button onClick={() => (setQuery(''), setCat(null))} className="text-gold-300 underline">
            اعرض الكل
          </button>
        </p>
      )}

      {history[0] && <ContinueBanner entry={history[0]} />}
    </div>
  )
}
