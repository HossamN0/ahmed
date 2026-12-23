import ShareButtons from '../../components/share/ShareButtons'
import { fill } from '../../lib/children'
import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import HeroTitle from '../../components/fx/HeroTitle'
import StoryPlayer from '../../components/StoryPlayer'
import { MetaPill } from '../../components/StoryCard'
import FunCard from '../../components/fun/FunCard'
import SectionHeader from '../../components/SectionHeader'
import { Async } from '../../components/QueryState'
import { useEpisodeScenes, useFunItem, useSiteBlock } from '../../api/queries'
import type { FunItemData } from '../../api/types'
import { canWatch, useSubscription } from '../../lib/access'
import { useAllProgress, useLessonProgress } from '../../lib/progress'
import { useClearWatch, useSaveWatch, useWatchHistory } from '../../lib/watchHistory'
import { ar, durationLabel } from '../../lib/storyFormat'
import { pop } from '../../lib/sound'
import { useTrack } from '../../lib/track'

export default function CartoonPage() {
  const { slug } = useParams()
  const q = useFunItem('cartoons', slug)
  return <Async {...q}>{(d) => <CartoonView key={d.item.id} data={d} />}</Async>
}

function CartoonView({ data }: { data: FunItemData }) {
  const { item, episodes, related } = data
  const { subscribed } = useSubscription()
  const share = useSiteBlock('share').data
  const can = canWatch(item, subscribed)
  useTrack({ kind: 'cartoon', ref: `fun:cartoons:${item.slug}`, title: item.title, category: 'cartoons', image: item.image })
  const [params] = useSearchParams()
  const history = useWatchHistory().data?.find((h) => h.itemId === item.id)
  const navigate = useNavigate()

  // الحلقة: من الرابط، أو من آخر مكان وقف فيه، أو الأولى
  const [ep, setEp] = useState(() => {
    const n = Number(params.get('ep'))
    return episodes.some((e) => e.number === n) ? n : (history?.episode ?? episodes[0]?.number ?? 1)
  })
  const [startAt, setStartAt] = useState(() => (params.get('ep') ? Number(params.get('at')) || 0 : history?.episode === ep ? history.scene : 0))
  const [finished, setFinished] = useState(false)
  const scenes = useEpisodeScenes(item.id, ep, can)
  const save = useSaveWatch()
  const clear = useClearWatch()
  const progress = useAllProgress()
  const { complete } = useLessonProgress(`fun:cartoons:${item.slug}:${ep}`)
  const current = episodes.find((e) => e.number === ep)
  const nextEp = episodes.find((e) => e.number === ep + 1)

  const open = (n: number) => {
    pop()
    setEp(n)
    setStartAt(0)
    setFinished(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const done = () => {
    complete('watch', 3)
    setFinished(true)
    if (nextEp) save.mutate({ itemId: item.id, episode: nextEp.number, scene: 0, total: 1 })
    else clear.mutate(item.id)
  }

  return (
    <div className="pb-6">
      <motion.div initial={{ opacity: 0, y: 40, rotateX: 20 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ type: 'spring', stiffness: 80, damping: 14 }} style={{ transformPerspective: 1200 }} className="mt-6">
        <StoryPlayer
          key={`${ep}-${scenes.data?.length ?? 0}`}
          story={{ imageWide: item.image, free: item.free }}
          scenes={scenes.data ?? ['…']}
          locked={!can || (scenes.isFetched && !scenes.data)}
          loading={can && scenes.isLoading}
          startScene={startAt}
          onScene={(scene, total) => save.mutate({ itemId: item.id, episode: ep, scene, total })}
          onDone={done}
          endText="خلصت الحلقة ✨"
          lockedText="الكرتون ده للمشتركين"
        />
      </motion.div>

      <AnimatePresence>
        {finished && nextEp && (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="mt-4 text-center">
            <button onClick={() => open(nextEp.number)} className="btn-gold rounded-full px-8 py-3 text-xl font-extrabold shadow-[0_0_30px_rgb(255_201_40/.6)]">
              ▶ الحلقة {ar(nextEp.number)}: {nextEp.title}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="mx-auto mt-6 max-w-5xl text-center">
        <HeroTitle text={item.title} className="text-4xl sm:text-6xl" />
        {current && (
          <p className="mt-1 text-xl font-bold text-gold-200">
            الحلقة {ar(current.number)}: {current.title}
          </p>
        )}
        <div className="mt-3 flex flex-wrap justify-center gap-2 sm:gap-3">
          <MetaPill icon="🎁">
            {ar(item.ageMin)}-{ar(item.ageMax)} سنوات
          </MetaPill>
          <MetaPill icon="🕒">{durationLabel(item.seconds)}</MetaPill>
          <MetaPill icon="📺">{ar(episodes.length)} حلقات</MetaPill>
        </div>
        {share && <ShareButtons className="mt-4" text={fill(share.cartoon, { title: item.title })} path={`/fun/cartoons/${item.slug}`} />}
      </section>

      {/* الحلقات */}
      <section className="mx-auto mt-8 max-w-5xl" aria-label="الحلقات">
        <h2 className="mb-3 text-2xl font-extrabold">📺 الحلقات</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {episodes.map((e, i) => {
            const on = e.number === ep
            const seen = !!progress[`fun:cartoons:${item.slug}:${e.number}`]?.watch
            return (
              <motion.button
                key={e.number}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.08 }}
                whileHover={{ y: -4 }}
                onClick={() => open(e.number)}
                aria-current={on}
                className={`flex items-center gap-3 rounded-2xl border-2 p-2 text-start transition ${on ? 'border-gold-300 bg-gold-400/15 shadow-[0_0_24px_rgb(255_201_40/.4)]' : 'border-gold-400/30 bg-night-800/70 hover:border-gold-300/70'}`}
              >
                <span className="relative shrink-0">
                  <img loading="lazy" decoding="async" src={item.image} alt="" className="h-14 w-24 rounded-xl object-cover" />
                  <span className="absolute inset-0 grid place-items-center text-xl drop-shadow-[0_2px_4px_#000]">{can ? (on ? '▶' : '') : '🔒'}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-gold-300">الحلقة {ar(e.number)}</span>
                  <span className="block truncate text-lg font-extrabold">{e.title}</span>
                </span>
                {seen && <span className="shrink-0 rounded-full bg-green-500 px-2 py-0.5 text-xs font-extrabold">✓ اتفرجت</span>}
              </motion.button>
            )
          })}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mx-auto mt-12 max-w-5xl">
          <SectionHeader title="كرتون تاني" moreTo="/fun/cartoons" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {related.map((r, i) => (
              <FunCard key={r.id} item={r} index={i} locked={!canWatch(r, subscribed)} onClick={() => navigate(`/fun/cartoons/${r.slug}`)} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
