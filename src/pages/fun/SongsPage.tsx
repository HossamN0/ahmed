import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import PageHero from '../../components/PageHero'
import FunCard from '../../components/fun/FunCard'
import MiniPlayer from '../../components/fun/MiniPlayer'
import { fadeUp } from '../../components/fx/fadeUp'
import { Async } from '../../components/QueryState'
import { useFunSection } from '../../api/queries'
import type { FunItem, FunSectionData } from '../../api/types'
import { canWatch, useSubscription } from '../../lib/access'
import { useAllProgress } from '../../lib/progress'
import { useSongPlayer } from '../../lib/useSongPlayer'
import { pop } from '../../lib/sound'

const decor = ['♪', '♫', '♬', '♪', '★']

export default function SongsPage() {
  const q = useFunSection('songs')
  return <Async {...q}>{(d) => <SongsView data={d} />}</Async>
}

function SongsView({ data }: { data: FunSectionData }) {
  const { section, categories, items } = data
  const { subscribed } = useSubscription()
  const progress = useAllProgress()
  const [cat, setCat] = useState<string | null>(null)
  const can = (it: FunItem) => canWatch(it, subscribed)
  // لينك مباشر لأنشودة (?play=letters)
  const [params, setParams] = useSearchParams()
  const [linked] = useState(() => items.find((x) => x.slug === params.get('play')) ?? null)
  const [lockedItem, setLockedItem] = useState<FunItem | null>(() => (linked && !can(linked) ? linked : null))
  const list = useMemo(() => items.filter((it) => !cat || it.category === cat), [items, cat])
  const player = useSongPlayer(list, can)

  const { select } = player
  useEffect(() => {
    if (!linked) return
    if (canWatch(linked, subscribed)) select(linked)
    setParams({}, { replace: true })
    // مرة واحدة بس لما الصفحة تفتح
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const choose = (it: FunItem) => {
    pop()
    if (can(it)) player.select(it)
    else setLockedItem(it)
  }

  return (
    <div className={player.current ? 'pb-28' : 'pb-6'}>
      <PageHero title={section.title} subtitle={section.subtitle} decor={decor} />

      {/* الأقسام */}
      <div className="no-scrollbar -mx-3 mt-8 flex gap-3 overflow-x-auto px-3 pt-2 pb-3 sm:justify-center sm:gap-5" role="tablist" aria-label="أنواع الأناشيد">
        {categories.map((c, i) => {
          const on = cat === c.slug
          return (
            <motion.button
              key={c.slug}
              role="tab"
              aria-selected={on}
              onClick={() => (pop(1.2), setCat(on ? null : c.slug))}
              {...fadeUp(0.3 + i * 0.07)}
              whileHover={{ y: -6 }}
              whileTap={{ scale: 0.9 }}
              className="w-24 shrink-0 text-center sm:w-32"
            >
              <span
                className={`relative mx-auto block aspect-square w-[88%] overflow-hidden rounded-full border-[3px] transition ${
                  on ? 'border-gold-200 shadow-[0_0_30px_rgb(255_201_40/.9)]' : 'border-gold-400/70 shadow-[0_0_14px_rgb(255_201_40/.3)]'
                }`}
              >
                {c.image ? <img loading="lazy" decoding="async" src={c.image} alt="" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-4xl">{c.icon}</span>}
              </span>
              <span className={`glass-gold -mt-2 block rounded-2xl px-1 py-1 text-xs leading-tight font-extrabold sm:text-sm ${on ? 'border-gold-200 bg-gold-400/30' : ''}`}>{c.title}</span>
            </motion.button>
          )
        })}
      </div>

      {/* الأناشيد */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((it, i) => (
            <FunCard
              key={it.id}
              item={it}
              index={i}
              locked={!can(it)}
              active={player.current?.id === it.id}
              playing={player.playing}
              done={!!progress[`fun:songs:${it.slug}`]?.listen}
              onClick={() => choose(it)}
            />
          ))}
          {section.promo && (
            <motion.div
              key="promo"
              layout
              {...fadeUp(0.4)}
              className="relative flex min-h-48 flex-col items-center justify-center overflow-hidden rounded-[1.6rem] border-2 border-gold-400/60 bg-gradient-to-br from-violet-700 via-fuchsia-800 to-night-800 p-4 text-center shadow-[0_0_30px_rgb(192_38_211/.35)]"
            >
              {['♪', '♫', '♬', '♪'].map((n, i) => (
                <motion.span
                  key={i}
                  aria-hidden
                  className="absolute text-3xl text-gold-300/80"
                  style={{ top: `${10 + i * 20}%`, left: `${8 + ((i * 27) % 80)}%` }}
                  animate={{ y: [0, -14, 0], rotate: [0, 15, 0] }}
                  transition={{ duration: 2.5 + i * 0.4, repeat: Infinity }}
                >
                  {n}
                </motion.span>
              ))}
              <motion.img src="/img/mascot.webp" alt="" className="mascot-img h-20 sm:h-24" animate={{ rotate: [-8, 8, -8] }} transition={{ duration: 2.2, repeat: Infinity }} />
              <p className="text-glow mt-1 text-2xl font-extrabold sm:text-3xl">{section.promo.title}</p>
              <p className="text-sm font-bold text-gold-100 sm:text-base">{section.promo.subtitle}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {list.length === 0 && <p className="mt-6 text-center text-xl font-bold text-lilac">أناشيد القسم ده جاية قريب 🎶</p>}

      {/* أنشودة مقفولة */}
      <AnimatePresence>
        {lockedItem && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLockedItem(null)} className="fixed inset-0 z-40 grid place-items-center bg-night-950/80 p-4 backdrop-blur-sm">
            <motion.div
              role="dialog"
              aria-modal
              aria-label="الأنشودة للمشتركين"
              initial={{ scale: 0.7, rotateX: -30 }}
              animate={{ scale: 1, rotateX: 0 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-gold w-full max-w-sm rounded-[2rem] bg-night-900/95 p-6 text-center"
            >
              <img loading="lazy" decoding="async" src={lockedItem.image} alt="" className="mx-auto aspect-[2/1] w-full rounded-2xl object-cover" />
              <p className="mt-3 text-4xl">🔒</p>
              <h2 className="text-2xl font-extrabold">«{lockedItem.title}» للمشتركين</h2>
              <p className="mt-1 text-lilac">اشترك وافتح كل الأناشيد والقصص — أول ٧ أيام مجانًا</p>
              <Link to="/subscribe" className="btn-gold mt-4 block rounded-full py-2.5 text-xl font-extrabold">
                ★ اشترك دلوقتي
              </Link>
              <button onClick={() => setLockedItem(null)} className="mt-2 text-gold-200 underline">
                مش دلوقتي
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <MiniPlayer p={player} />
    </div>
  )
}
