import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import PageHero from '../../components/PageHero'
import FunCard from '../../components/fun/FunCard'
import FunFilters from '../../components/fun/FunFilters'
import ChallengeBanner from '../../components/games/ChallengeBanner'
import { Async } from '../../components/QueryState'
import { useFunSection } from '../../api/queries'
import type { FunSectionData } from '../../api/types'
import { canWatch, useSubscription } from '../../lib/access'
import { useAllProgress } from '../../lib/progress'
import { useTodayChallenge } from '../../lib/games'
import { norm } from '../../lib/storyFormat'
import { pop } from '../../lib/sound'

const decor = ['★', '🎮', '☾', '✦', '🧩']

export default function GamesPage() {
  const q = useFunSection('games')
  return <Async {...q}>{(d) => <GamesView data={d} />}</Async>
}

function GamesView({ data }: { data: FunSectionData }) {
  const { section, categories, items } = data
  const { subscribed } = useSubscription()
  const progress = useAllProgress()
  const challenge = useTodayChallenge().data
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
          {list.map((it, i) => {
            const best = progress[`fun:games:${it.slug}`]?.play
            return (
              <FunCard
                key={it.id}
                item={it}
                index={i}
                locked={!canWatch(it, subscribed)}
                done={!!best}
                doneLabel={`${'★'.repeat(best ?? 0)} لعبتها`}
                onClick={() => (pop(), navigate(`/fun/games/${it.slug}`))}
              />
            )
          })}
        </AnimatePresence>
      </div>
      {list.length === 0 && (
        <p className="mt-8 text-center text-xl font-bold text-lilac">
          مفيش لعبة بالاسم ده 🤔{' '}
          <button onClick={() => (setQuery(''), setCat(null))} className="text-gold-300 underline">
            اعرض الكل
          </button>
        </p>
      )}

      {challenge && <ChallengeBanner c={challenge} />}
    </div>
  )
}
