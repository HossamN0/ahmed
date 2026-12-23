import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import PageHero from '../components/PageHero'
import Art from '../components/Art'
import Tilt3D from '../components/fx/Tilt3D'
import { fadeUp } from '../components/fx/fadeUp'
import { Async } from '../components/QueryState'
import { useSearch, useSiteBlock } from '../api/queries'
import type { SearchHit, SiteBlocks } from '../api/types'
import { useSubscription } from '../lib/access'
import { pop } from '../lib/sound'
import { ar } from '../lib/storyFormat'

const decor = ['🔍', '★', '✦', '☾']
const kindIcon: Record<SearchHit['kind'], string> = { topic: '🧭', story: '📖', activity: '🧩', item: '🔤', word: '💬', song: '🎵', cartoon: '📺', game: '🎮' }

export default function SearchPage() {
  const block = useSiteBlock('search')
  return <Async {...block}>{(b) => <SearchView b={b} />}</Async>
}

function SearchView({ b }: { b: SiteBlocks['search'] }) {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const [text, setText] = useState(q)
  // الفلتر بيرجع للكل لوحده لما الكلمة تتغيّر
  const [pick, setPick] = useState<{ q: string; kind: SearchHit['kind'] | null }>({ q, kind: null })
  const kind = pick.q === q ? pick.kind : null
  const input = useRef<HTMLInputElement>(null)

  // الكتابة بتحدّث الرابط بعد وقفة صغيرة (عشان زرار الرجوع والمشاركة)
  useEffect(() => {
    const t = setTimeout(() => {
      if (text.trim() !== q) setParams(text.trim() ? { q: text.trim() } : {}, { replace: true })
    }, 300)
    return () => clearTimeout(t)
  }, [text, q, setParams])

  const res = useSearch(q)
  const hits = q.trim().length >= 2 ? (res.data ?? []) : []
  const kinds = [...new Set(hits.map((h) => h.kind))]
  const shown = kind ? hits.filter((h) => h.kind === kind) : hits

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setParams(text.trim() ? { q: text.trim() } : {}, { replace: true })
    input.current?.blur()
  }

  return (
    <div className="pb-6">
      <PageHero title={b.title} decor={decor} subtitle={b.subtitle} />

      <motion.form {...fadeUp(0.5)} role="search" onSubmit={submit} className="glass-gold mx-auto mt-8 flex max-w-3xl items-center gap-2 rounded-full p-1.5 transition focus-within:shadow-[0_0_40px_rgb(255_201_40/.5)]">
        <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold-400/60 text-gold-300">
          🔍
        </span>
        <input
          ref={input}
          type="search"
          autoFocus={!q}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={b.placeholder}
          aria-label={b.placeholder}
          className="min-w-0 flex-1 bg-transparent text-lg font-bold outline-none placeholder:text-white/70"
        />
        <button className="btn-gold rounded-full px-6 py-2 text-lg font-extrabold transition hover:scale-105 active:scale-95">★ {b.button}</button>
      </motion.form>

      {q.trim().length < 2 ? (
        <motion.div {...fadeUp(0.7)} className="mt-8 text-center">
          <p className="font-bold text-lilac">{b.hint}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {b.suggestions.map((s) => (
              <button key={s} onClick={() => (pop(), setText(s), setParams({ q: s }, { replace: true }))} className="rounded-full border border-gold-400/60 px-4 py-1.5 font-bold text-gold-200 transition hover:-translate-y-0.5 hover:bg-gold-400/10">
                {s}
              </button>
            ))}
          </div>
        </motion.div>
      ) : res.isLoading ? (
        <p role="status" className="mt-10 text-center text-lg font-bold text-gold-200">
          بندوّر… ✨
        </p>
      ) : hits.length === 0 ? (
        <div className="mt-10 text-center">
          <img src="/img/mascot.webp" alt="" className="mascot-img mx-auto h-24 opacity-80" />
          <p className="mt-2 text-xl font-extrabold">{b.empty}</p>
        </div>
      ) : (
        <>
          <div className="no-scrollbar -mx-3 mt-6 flex gap-2 overflow-x-auto px-3 pb-2 sm:justify-center" role="tablist" aria-label="نوع النتيجة">
            {[null, ...kinds].map((k) => {
              const on = kind === k
              const n = k ? hits.filter((h) => h.kind === k).length : hits.length
              return (
                <button
                  key={k ?? 'all'}
                  role="tab"
                  aria-selected={on}
                  onClick={() => (pop(), setPick({ q, kind: k }))}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-base font-extrabold transition ${on ? 'btn-gold' : 'border border-gold-400/50 text-gold-200 hover:bg-gold-400/10'}`}
                >
                  {k ? `${kindIcon[k]} ${b.kinds[k]}` : 'الكل'} ({ar(n)})
                </button>
              )
            })}
          </div>
          <p className="mt-3 text-center text-sm font-bold text-lilac" aria-live="polite">
            {b.results.replace('{n}', ar(shown.length))}
          </p>
          <div className="mx-auto mt-4 grid max-w-5xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {shown.map((h, i) => (
                <motion.div
                  key={h.link + h.title}
                  layout
                  initial={{ opacity: 0, y: 20, rotateX: 20 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: Math.min(i, 12) * 0.03 }}
                  style={{ transformPerspective: 800 }}
                >
                  <HitCard h={h} label={b.kinds[h.kind]} index={i} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </>
      )}
    </div>
  )
}

function HitCard({ h, label, index }: { h: SearchHit; label: string; index: number }) {
  const { subscribed } = useSubscription()
  const locked = h.free === false && !subscribed
  return (
    <Tilt3D max={10} className="rounded-3xl">
      <Link to={h.link} onClick={() => pop()} data-hit={h.kind} className="glass-gold group flex items-center gap-3 overflow-hidden rounded-3xl p-2 pe-3 transition hover:shadow-[0_0_25px_rgb(255_201_40/.4)]">
        <div className="relative w-24 shrink-0 overflow-hidden rounded-2xl sm:w-28">
          <Art image={h.image} art={h.emoji ?? kindIcon[h.kind]} ratio="aspect-square" index={index} className="transition duration-500 group-hover:scale-110 [&>span]:text-4xl" />
        </div>
        <div className="min-w-0 flex-1">
          <span className="text-xs font-bold text-gold-300">
            {kindIcon[h.kind]} {label}
          </span>
          <p className="truncate text-lg font-extrabold" dir="auto">
            {h.title}
          </p>
          <p className="truncate text-sm text-lilac" dir="auto">
            {h.subtitle}
          </p>
        </div>
        <span className="text-xl">{locked ? '🔒' : <span className="text-gold-300 transition group-hover:-translate-x-1">‹</span>}</span>
      </Link>
    </Tilt3D>
  )
}
