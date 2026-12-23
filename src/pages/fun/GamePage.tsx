import { lazy, Suspense, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import HeroTitle from '../../components/fx/HeroTitle'
import Celebrate from '../../components/fx/Celebrate'
import { MetaPill } from '../../components/StoryCard'
import FunCard from '../../components/fun/FunCard'
import SectionHeader from '../../components/SectionHeader'
import ChallengeBanner from '../../components/games/ChallengeBanner'
import { Async, PageLoading } from '../../components/QueryState'
import { useFunItem } from '../../api/queries'
import type { FunItemData } from '../../api/types'
import { canWatch, useSubscription } from '../../lib/access'
import { useAllProgress } from '../../lib/progress'
import { type GameDef, useGame, useRecordPlay, useTodayChallenge } from '../../lib/games'
import { withNext } from '../../lib/auth'
import { ar } from '../../lib/storyFormat'
import { pop } from '../../lib/sound'
import { useTrack } from '../../lib/track'

// كل لعبة في ملف لوحدها: بتتحمّل بس لما الطفل يفتحها
const games = {
  memory: lazy(() => import('../../components/games/MemoryGame')),
  puzzle: lazy(() => import('../../components/games/PuzzleGame')),
  stars: lazy(() => import('../../components/games/StarsGame')),
  race: lazy(() => import('../../components/games/RaceGame')),
  coloring: lazy(() => import('../../components/games/ColoringGame')),
  maze: lazy(() => import('../../components/games/MazeGame')),
}

export default function GamePage() {
  const { slug } = useParams()
  const q = useFunItem('games', slug)
  return <Async {...q}>{(d) => <GameView key={d.item.id} data={d} />}</Async>
}

function GameView({ data }: { data: FunItemData }) {
  const { item, related } = data
  const { subscribed } = useSubscription()
  const can = canWatch(item, subscribed)
  useTrack({ kind: 'game', ref: `fun:games:${item.slug}`, title: item.title, category: 'games', image: item.image })
  const game = useGame(item.id, can)
  const record = useRecordPlay()
  const best = useAllProgress()[`fun:games:${item.slug}`]?.play
  const challenge = useTodayChallenge().data
  const navigate = useNavigate()
  const [win, setWin] = useState<number | null>(null)
  const [round, setRound] = useState(0)

  const onWin = (stars: number) => {
    setWin(stars)
    record.mutate({ itemId: item.id, stars })
    setTimeout(() => setWin(null), 2600)
  }
  const locked = !can || (game.isFetched && !game.data)

  return (
    <div className="pb-6">
      <section className="mx-auto mt-6 max-w-5xl text-center">
        <HeroTitle text={item.title} className="text-4xl sm:text-6xl" />
        <div className="mt-3 flex flex-wrap justify-center gap-2 sm:gap-3">
          <MetaPill icon="🎁">
            {ar(item.ageMin)}-{ar(item.ageMax)} سنوات
          </MetaPill>
          {best ? (
            <MetaPill icon="🏅">
              أحسن نتيجة: <span className="text-gold-300">{'★'.repeat(best)}</span>
            </MetaPill>
          ) : null}
        </div>
      </section>

      <motion.div
        initial={{ opacity: 0, y: 40, rotateX: 20 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ type: 'spring', stiffness: 80, damping: 14 }}
        style={{ transformPerspective: 1200 }}
        className="glass-gold mx-auto mt-6 max-w-5xl rounded-[2rem] p-3 sm:p-6"
      >
        {locked ? (
          <Locked image={item.image} slug={item.slug} />
        ) : game.isLoading || !game.data ? (
          <PageLoading label="بنجهّز اللعبة…" />
        ) : (
          <Suspense fallback={<PageLoading label="بنجهّز اللعبة…" />}>
            <Play key={round} def={game.data} onWin={onWin} />
          </Suspense>
        )}
      </motion.div>

      <AnimatePresence>
        {win === null && record.isSuccess && (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="mt-4 text-center">
            <button onClick={() => (pop(), setRound((r) => r + 1), record.reset())} className="btn-gold rounded-full px-8 py-3 text-xl font-extrabold shadow-[0_0_30px_rgb(255_201_40/.6)]">
              ↻ العب تاني
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {challenge && challenge.itemId === item.id && <ChallengeBanner c={challenge} compact />}

      {related.length > 0 && (
        <section className="mx-auto mt-12 max-w-5xl">
          <SectionHeader title="ألعاب تانية" moreTo="/fun/games" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {related.map((r, i) => (
              <FunCard key={r.id} item={r} index={i} locked={!canWatch(r, subscribed)} onClick={() => navigate(`/fun/games/${r.slug}`)} />
            ))}
          </div>
        </section>
      )}

      <Celebrate show={win !== null} title={win === 3 ? 'ممتاز!' : win === 2 ? 'برافو!' : 'شاطر!'} sub="كسبت نجوم ✨" stars={win ?? 0} />
    </div>
  )
}

function Play({ def, onWin }: { def: GameDef; onWin: (stars: number) => void }) {
  const Game = games[def.kind] as React.ComponentType<{ config: GameDef['config']; onWin: (stars: number) => void }>
  return <Game config={def.config} onWin={onWin} />
}

function Locked({ image, slug }: { image: string; slug: string }) {
  return (
    <div className="relative overflow-hidden rounded-3xl">
      <img src={image} alt="" className="aspect-[2/1] w-full object-cover opacity-50" />
      <div className="absolute inset-0 grid place-items-center bg-night-950/50 p-4 text-center">
        <div>
          <p className="text-5xl">🔒</p>
          <p className="mt-2 text-2xl font-extrabold">اللعبة دي للمشتركين</p>
          <Link to={withNext('/subscribe', `/fun/games/${slug}`)} className="btn-gold mt-3 inline-block rounded-full px-6 py-2 text-lg font-extrabold">
            ★ اشترك وافتح كل الألعاب
          </Link>
        </div>
      </div>
    </div>
  )
}
