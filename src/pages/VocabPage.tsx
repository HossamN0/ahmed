import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import PageHero from '../components/PageHero'
import Tilt3D from '../components/fx/Tilt3D'
import Reveal from '../components/fx/Reveal'
import Celebrate from '../components/fx/Celebrate'
import { fadeUp } from '../components/fx/fadeUp'
import { Async } from '../components/QueryState'
import { useVocabTopic } from '../api/queries'
import type { VocabTopic, VocabWord } from '../api/types'
import { useAllProgress, useLessonProgress } from '../lib/progress'
import { canListen, closeEnough, hush, listenOnce, pop, speak, speakThen } from '../lib/sound'
import { ar, norm } from '../lib/storyFormat'
import { useTrack } from '../lib/track'

const WORD_COLORS = ['#ffd23a', '#4cc3ff', '#ff6fb5', '#5be37a', '#ff9b3d', '#c48bff']
const isAr = (lang: string) => lang.startsWith('ar')
const BUBBLE_COLORS = ['#2563eb', '#db2777', '#16a34a', '#7c3aed', '#ea580c', '#0891b2'] // غامقة علشان الفقاعة بيضا

// صفحة كلمات إنجليزي: كروت (بأقسام أو فلاتر) أو حوار بفقاعات
export default function VocabPage() {
  const { category, topic } = useParams()
  const q = useVocabTopic(category, topic)
  return <Async {...q}>{(data) => <VocabView data={data} />}</Async>
}

function VocabView({ data }: { data: VocabTopic }) {
  const base = `/learn/${data.category}/${data.topic}`
  const progress = useAllProgress()
  useTrack({ kind: 'vocab', ref: base, title: data.title, category: data.category })
  const heard = data.words.filter((w) => progress[`${base}/${w.slug}`]?.listen || progress[`${base}/${w.slug}`]?.say).length

  return (
    <>
      <PageHero title={data.title} decor={data.decor} subtitle={data.subtitle}>
        {data.en && <motion.p
          {...fadeUp(0.6)}
          dir="ltr"
          className="mt-2 bg-gradient-to-r from-sky-400 via-pink-400 to-gold-300 bg-clip-text text-3xl font-extrabold text-transparent sm:text-5xl"
        >
          {data.en}
        </motion.p>}
      </PageHero>

      {data.mode === 'dialog' ? <Dialog data={data} base={base} /> : <Words data={data} base={base} />}

      <ProgressBar counter={data.counter} done={heard} total={data.words.length} sub={data.progress} />
    </>
  )
}

// ───────── الكروت ─────────
function Words({ data, base }: { data: VocabTopic; base: string }) {
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState<string | null>(null)
  const list = useMemo(() => {
    const q = norm(query.toLowerCase())
    return data.words.filter((w) => (!group || w.group === group) && (!q || norm(`${w.word.toLowerCase()} ${w.meaning}`).includes(q)))
  }, [data, query, group])

  const card = (w: VocabWord, i: number) => <WordCard key={w.slug} w={w} i={i} base={base} lang={data.lang} />

  if (data.mode === 'sections')
    return (
      <div className="mx-auto mt-8 max-w-5xl space-y-8">
        {data.groups.map((g) => (
          <section key={g.id} aria-label={g.label}>
            <Reveal>
              <h2 className="glass-gold mb-4 inline-flex items-center gap-3 rounded-full px-5 py-2 text-2xl font-extrabold">
                <span aria-hidden>{g.icon}</span> {g.label}
                {g.en && (
                  <span dir="ltr" className="bg-gradient-to-r from-sky-400 to-pink-400 bg-clip-text text-transparent">
                    {g.en}
                  </span>
                )}
              </h2>
            </Reveal>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">{data.words.filter((w) => w.group === g.id).map(card)}</div>
          </section>
        ))}
      </div>
    )

  return (
    <>
      {data.search && (
        <motion.label {...fadeUp(0.8)} className="glass-gold mx-auto mt-6 flex max-w-xl items-center gap-3 rounded-full px-3 py-2 focus-within:shadow-[0_0_30px_rgb(255_201_40/.5)]">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-gold-400 text-lg">🔍</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={data.search} className="w-full bg-transparent text-lg outline-none placeholder:text-lilac/80" />
        </motion.label>
      )}
      {data.groups.length > 0 && (
        <motion.div {...fadeUp(0.9)} className="mx-auto mt-5 flex flex-wrap justify-center gap-2 sm:gap-3">
          {[{ id: '', label: 'الكل', icon: '⭐' }, ...data.groups].map((g) => {
            const on = (group ?? '') === g.id
            return (
              <button
                key={g.id}
                aria-pressed={on}
                onClick={() => (pop(1.1), setGroup(g.id || null))}
                className={`relative flex items-center gap-2 rounded-full border px-4 py-1.5 text-base font-extrabold sm:px-6 sm:text-lg ${on ? 'border-transparent text-night-900' : 'border-gold-400/60 hover:bg-white/5'}`}
              >
                {on && <motion.span layoutId="vocab-pill" className="btn-gold absolute inset-0 -z-10 rounded-full" />}
                {g.label} <span aria-hidden>{g.icon}</span>
              </button>
            )
          })}
        </motion.div>
      )}
      <section className="mx-auto mt-8 grid max-w-5xl grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">{list.map(card)}</AnimatePresence>
      </section>
      {list.length === 0 && <p className="mt-8 text-center text-xl font-extrabold">مالقيناش كلمة بالاسم ده 🔍</p>}
    </>
  )
}

function WordCard({ w, i, base, lang }: { w: VocabWord; i: number; base: string; lang: VocabTopic['lang'] }) {
  const { done, complete } = useLessonProgress(`${base}/${w.slug}`)
  const [bounce, setBounce] = useState(0)
  const play = () => {
    pop(1.2)
    speak(w.say, lang)
    setBounce((b) => b + 1)
    complete('listen')
  }
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.6, rotateY: -40 }}
      animate={{ opacity: 1, scale: 1, rotateY: 0 }}
      exit={{ opacity: 0, scale: 0.6 }}
      transition={{ type: 'spring', stiffness: 140, damping: 14, delay: (i % 8) * 0.05 }}
      style={{ transformPerspective: 900 }}
    >
      <Tilt3D className="h-full">
        <button onClick={play} data-word={w.slug} aria-label={`${w.word} — ${w.meaning}`} className="glass-gold relative block w-full overflow-hidden rounded-3xl pb-3 text-center transition-shadow hover:shadow-[0_0_30px_rgb(255_201_40/.45)]">
          <motion.div key={bounce} animate={bounce ? { y: [0, -14, 0], scale: [1, 1.08, 1] } : {}} transition={{ duration: 0.5 }}>
            {w.image ? (
              <img src={w.image} alt="" loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover" />
            ) : (
              <div className="grid aspect-[16/10] w-full place-items-center bg-[radial-gradient(circle,#3a4aa8,#0b1242)] text-6xl sm:text-7xl">{w.emoji}</div>
            )}
          </motion.div>
          <p dir={isAr(lang) ? 'rtl' : 'ltr'} className="text-3d mt-1 text-3xl font-extrabold sm:text-4xl" style={{ color: w.color ?? WORD_COLORS[i % WORD_COLORS.length] }}>
            {w.word}
          </p>
          <p className="pr-2 pl-11 text-base leading-snug font-bold sm:pl-12 sm:text-lg">{w.meaning}</p>
          <span className="btn-gold absolute bottom-2 left-2 grid h-9 w-9 place-items-center rounded-full text-base shadow-[0_0_12px_rgb(255_201_40/.6)] sm:h-10 sm:w-10">🔊</span>
          {done.listen ? <span className="absolute top-2 right-2 rounded-full bg-green-500 px-2 text-xs font-bold">✓</span> : null}
        </button>
      </Tilt3D>
    </motion.div>
  )
}

// ───────── الحوار ─────────
type Mode = 'listen' | 'repeat' | 'role' | null

function Dialog({ data, base }: { data: VocabTopic; base: string }) {
  const people = data.people!
  const [mode, setMode] = useState<Mode>(null)
  const [at, setAt] = useState(-1) // السطر اللي شغّال
  const [waiting, setWaiting] = useState(false) // مستنيين الطفل يقول
  const [heardText, setHeardText] = useState<string | null>(null)
  const [party, setParty] = useState(false)
  const stopRef = useRef<() => void>(() => {})
  const progress = useAllProgress()
  const lines = data.words

  useEffect(
    () => () => {
      hush()
      stopRef.current()
    },
    [],
  )

  const stop = () => {
    hush()
    stopRef.current()
    setMode(null)
    setAt(-1)
    setWaiting(false)
  }
  const end = () => {
    stop()
    setParty(true)
    setTimeout(() => setParty(false), 2600)
  }

  // نشغّل سطر وبعدين نكمّل حسب الوضع
  const run = (m: Mode, i: number) => {
    if (i >= lines.length) return end()
    setAt(i)
    setWaiting(false)
    setHeardText(null)
    const l = lines[i]
    const kidTurn = (m === 'role' && l.speaker === 'b') || m === 'repeat'
    if (m === 'role' && l.speaker === 'b') return setWaiting(true)
    const after = () => (kidTurn ? setWaiting(true) : run(m, i + 1))
    if (!speakThen(l.word, data.lang, () => setTimeout(after, 350))) setTimeout(after, 1500)
  }
  const start = (m: Exclude<Mode, null>) => {
    stop()
    pop()
    setMode(m)
    run(m, 0)
  }

  return (
    <section className="mx-auto mt-8 max-w-4xl">
      <div className="flex flex-col gap-4">
        {lines.map((l, i) => (
          <Bubble
            key={l.slug}
            line={l}
            index={i}
            person={l.speaker === 'b' ? people.b : people.a}
            right={l.speaker === 'b'}
            base={base}
            lang={data.lang}
            active={at === i}
            waiting={waiting && at === i}
            heard={!!(progress[`${base}/${l.slug}`]?.listen || progress[`${base}/${l.slug}`]?.say)}
            heardText={at === i ? heardText : null}
            onSaid={(text) => {
              setHeardText(text)
              setWaiting(false)
              setTimeout(() => run(mode, i + 1), 900)
            }}
            setStop={(f) => (stopRef.current = f)}
          />
        ))}
      </div>

      {/* أزرار التدريب */}
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {(
          [
            ['listen', '🔊 اسمع الحوار', 'from-blue-500 to-blue-800'],
            ['repeat', '🎤 كرر بصوتك', 'from-pink-500 to-violet-700'],
            ['role', '🧒 العب دورك في الحوار', 'from-green-500 to-green-700'],
          ] as const
        ).map(([m, label, bg]) => (
          <motion.button
            key={m}
            whileHover={{ y: -4, scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => (mode === m ? stop() : start(m))}
            aria-pressed={mode === m}
            className={`rounded-full bg-gradient-to-b ${bg} px-5 py-3 text-xl font-extrabold shadow-[0_6px_0_rgb(0_0_0/.35)] ${mode === m ? 'ring-4 ring-gold-300' : ''}`}
          >
            {mode === m ? '⏹ وقّف' : label}
          </motion.button>
        ))}
      </div>
      {mode === 'role' && <p className="mt-3 text-center text-lilac">إنت {people.b.name}! لما ييجي دورك قول جملتك{isAr(data.lang) ? '' : ' بالإنجليزي'}.</p>}
      <Celebrate show={party} title="برافو!" sub="خلّصت الحوار كله ✨" stars={3} />
    </section>
  )
}

function Bubble(props: {
  line: VocabWord
  index: number
  person: { name: string; image: string }
  right: boolean
  base: string
  lang: VocabTopic['lang']
  active: boolean
  waiting: boolean
  heard: boolean
  heardText: string | null
  onSaid: (text: string | null) => void
  setStop: (f: () => void) => void
}) {
  const { line, index, person, right, base, lang, active, waiting, heard, heardText, onSaid, setStop } = props
  const { complete } = useLessonProgress(`${base}/${line.slug}`)
  const [listening, setListening] = useState(false)
  const play = () => {
    pop(1.2)
    speak(line.word, lang)
    complete('listen')
  }
  const mic = () => {
    setListening(true)
    setStop(
      listenOnce(lang, (text) => {
        setListening(false)
        if (text && closeEnough(text, line.word)) {
          pop(1.6)
          complete('say')
          onSaid(text)
        } else if (text) {
          speak(isAr(lang) ? 'حاول تاني' : 'Try again!', lang)
        } else onSaid(null) // مفيش ميكروفون: نكمّل عادي
      }),
    )
  }
  const said = () => {
    pop(1.4)
    complete('say')
    onSaid(null)
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: right ? 80 : -80, scale: 0.8 }}
      whileInView={{ opacity: 1, x: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 120, damping: 14, delay: index * 0.08 }}
      className={`flex items-end gap-3 ${right ? 'flex-row self-start' : 'flex-row-reverse self-end'}`}
    >
      <motion.img
        src={person.image}
        alt={person.name}
        animate={active ? { y: [0, -10, 0] } : {}}
        transition={{ duration: 0.6, repeat: active ? Infinity : 0 }}
        className="h-16 w-16 shrink-0 rounded-full border-4 border-gold-300 bg-night-800 object-cover shadow-[0_0_20px_rgb(255_201_40/.6)] sm:h-20 sm:w-20"
      />
      <div
        data-line={index}
        className={`relative max-w-md rounded-3xl bg-gradient-to-b from-white to-[#f3e9ff] px-5 py-3 text-night-900 shadow-[0_8px_25px_rgb(0_0_0/.35)] transition ${
          active ? 'scale-105 ring-4 ring-gold-300 shadow-[0_0_40px_rgb(255_201_40/.7)]' : ''
        }`}
      >
        <p dir={isAr(lang) ? 'rtl' : 'ltr'} className="text-2xl font-extrabold sm:text-3xl" style={{ color: BUBBLE_COLORS[index % BUBBLE_COLORS.length] }}>
          {line.word}
        </p>
        <div className="mt-1 flex items-center justify-between gap-3">
          <p className="text-lg font-bold">{line.meaning}</p>
          <button onClick={play} aria-label={`اسمع: ${line.word}`} className="btn-gold grid h-10 w-10 shrink-0 place-items-center rounded-full">
            🔊
          </button>
        </div>
        {heard && <span className="absolute -top-2 -left-2 grid h-7 w-7 place-items-center rounded-full bg-green-500 text-sm font-bold text-white">✓</span>}
        <AnimatePresence>
          {waiting && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 flex flex-wrap items-center gap-2 border-t border-night-900/10 pt-2">
              <span className="font-extrabold text-violet-700">دورك! قولها بصوت عالي</span>
              {canListen() && (
                <button onClick={mic} disabled={listening} className="rounded-full bg-gradient-to-b from-pink-500 to-violet-700 px-3 py-1 font-extrabold text-white">
                  {listening ? '👂 بسمعك…' : '🎤 اتكلم'}
                </button>
              )}
              <button onClick={said} className="rounded-full bg-green-600 px-3 py-1 font-extrabold text-white">
                قلتها ✓
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        {heardText && (
          <p dir="ltr" className="mt-1 text-sm text-violet-700">
            🎤 “{heardText}”
          </p>
        )}
      </div>
    </motion.div>
  )
}

// ───────── التقدّم ─────────
function ProgressBar({ counter, done, total, sub }: { counter: string; done: number; total: number; sub?: string }) {
  const stars = done === 0 ? 0 : done >= total ? 3 : done >= total / 2 ? 2 : 1
  return (
    <Reveal>
      <section aria-label="تقدّمك" className="glass-gold mx-auto mt-12 flex max-w-5xl flex-wrap items-center justify-between gap-4 rounded-[2rem] p-4 sm:p-5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-extrabold">تقدّمك</h2>
            <span className="text-2xl tracking-wider" aria-label={`${stars} نجوم`}>
              {[1, 2, 3].map((n) => (
                <span key={n} className={n <= stars ? 'text-gold-300 drop-shadow-[0_0_8px_#ffc928]' : 'text-white/25'}>
                  ★
                </span>
              ))}
            </span>
          </div>
          <p className="text-sm text-lilac">{sub ?? (done ? 'أحسنت! أكمل لتجمع النجوم' : 'دوس على السمّاعة واسمع الكلمة')}</p>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-night-900/80 ring-1 ring-gold-400/40">
            <motion.div animate={{ width: `${(done / total) * 100}%` }} transition={{ duration: 0.8 }} className="h-full rounded-full bg-gradient-to-l from-gold-200 to-gold-500" />
          </div>
        </div>
        <span className="glass-gold rounded-full px-5 py-2 text-xl font-extrabold" data-heard={done}>
          {counter} {ar(done)} / {ar(total)} <span className="text-gold-300">★</span>
        </span>
      </section>
    </Reveal>
  )
}
