import ShareButtons from '../components/share/ShareButtons'
import { fill } from '../lib/children'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import Celebrate from '../components/fx/Celebrate'
import HeroTitle from '../components/fx/HeroTitle'
import Reveal from '../components/fx/Reveal'
import { MetaPill } from '../components/StoryCard'
import StoryPlayer from '../components/StoryPlayer'
import { Async } from '../components/QueryState'
import { useSiteBlock, useStoryScenes, useStoryTopic } from '../api/queries'
import type { Story, StoryTopic } from '../api/types'
import { agesLabel, minutesLabel } from '../lib/storyFormat'
import { canWatch, useSubscription } from '../lib/access'
import { useLessonProgress } from '../lib/progress'
import { pop, speak } from '../lib/sound'
import { useTrack } from '../lib/track'

const LETTERS = [
  { l: 'أ', bg: 'from-gold-300 to-gold-500 text-night-900' },
  { l: 'ب', bg: 'from-violet-400 to-violet-700' },
  { l: 'ج', bg: 'from-teal-400 to-teal-700' },
]

// صورة نشاط التلوين: لو مفيش رسمة جاهزة بنحوّل صورة القصة لخطوط
const coloringOf = (st: Story) => (st.coloringImage ? { src: st.coloringImage, lineart: false } : { src: st.image, lineart: true })
const LINEART = 'grayscale(1) contrast(2.2) brightness(1.5)'

function printActivity(st: Story) {
  const c = coloringOf(st)
  const w = window.open('', '_blank', 'width=800,height=1000')
  if (!w) return
  const img = c.src
  w.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${st.title} - نشاط</title>
<style>body{font-family:sans-serif;text-align:center;padding:24px}h1{font-size:28px;margin:0 0 8px}p{font-size:20px;margin:4px}
img{width:90%;margin-top:16px;border:3px dashed #999;border-radius:16px;${c.lineart ? `filter:${LINEART}` : ''}}
.name{margin-top:24px;font-size:20px}</style></head><body>
<h1>${st.title} 🌙</h1>${st.activity.lines.map((l) => `<p>✏️ ${l}</p>`).join('')}
<img src="${img}" onload="setTimeout(()=>print(),300)"><p class="name">اسمي: ..............................</p></body></html>`)
  w.document.close()
}

// صفحة القصة: مشغّل + معلومات + سؤال الحلقة + نشاط ورقي + الحلقة التالية
export default function StoryPage() {
  const { category, topic, item } = useParams()
  const q = useStoryTopic(category, topic)
  const i = q.data?.stories.findIndex((st) => st.slug === item) ?? -1
  return (
    <Async {...q} data={i < 0 ? (q.data ? null : undefined) : q.data}>
      {(data) => <StoryView key={data.stories[i].slug} data={data} index={i} />}
    </Async>
  )
}

function StoryView({ data, index }: { data: StoryTopic; index: number }) {
  const story = data.stories[index]
  const next = data.stories[index + 1]
  const base = `/learn/${data.category}/${data.topic}`
  useTrack({ kind: 'story', ref: `${base}/${story.slug}`, title: story.title, category: data.category, image: story.image })
  const { subscribed } = useSubscription()
  const locked = !canWatch(story, subscribed)
  // نص القصة بييجي بس لو مسموح (قاعدة البيانات نفسها بتمنعه عن غير المشترك)
  const scenes = useStoryScenes(data.category, data.topic, story.slug, !locked)
  const { done, complete } = useLessonProgress(`${base}/${story.slug}`)
  const [picked, setPicked] = useState<number | null>(null)
  const [wrong, setWrong] = useState<number[]>([])
  const [party, setParty] = useState(false)

  const solved = picked === story.question.answer
  const coloring = coloringOf(story)

  const answer = (i: number) => {
    if (solved) return
    if (i === story.question.answer) {
      setPicked(i)
      pop(1.5)
      speak(`أحسنت! ${story.question.options[i]}`, 'ar-SA')
      complete('choose', wrong.length === 0 ? 3 : wrong.length === 1 ? 2 : 1)
      setParty(true)
      setTimeout(() => setParty(false), 2600)
    } else {
      setWrong((w) => [...w, i])
      speak('حاول تاني', 'ar-SA')
    }
  }

  const share = useSiteBlock('share').data
  return (
    <>
      <motion.div initial={{ opacity: 0, y: 40, rotateX: 20 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ type: 'spring', stiffness: 80, damping: 14 }} style={{ transformPerspective: 1200 }} className="mt-6">
        <StoryPlayer key={`${story.slug}-${scenes.data?.length ?? 0}`} story={story} scenes={scenes.data ?? [story.summary]} locked={locked || (scenes.isFetched && !scenes.data)} loading={!locked && scenes.isLoading} onDone={() => complete('watch')} endText={`انتهت الحكاية ✨ جاوب ${data.labels.question} تحت`} />
      </motion.div>

      {/* العنوان والمعلومات */}
      <section className="mx-auto mt-6 max-w-5xl text-center">
        <HeroTitle text={story.title} className="text-4xl sm:text-6xl" />
        {story.subtitle && <p className="mt-1 text-xl font-bold text-gold-200">{story.subtitle}</p>}
        <div className="mt-3 flex flex-wrap justify-center gap-2 sm:gap-3">
          <span className={`flex items-center gap-1.5 rounded-full px-4 py-1 text-base font-extrabold ${story.free ? 'bg-gradient-to-b from-green-500 to-green-700 shadow-[0_0_14px_#22c55e]' : 'border border-gold-300/60 bg-night-900'}`}>
            {story.free ? '🎁 مجاني' : '🔒 للمشتركين'}
          </span>
          <MetaPill icon="🧸">{agesLabel(story)}</MetaPill>
          <MetaPill icon="🕒">{minutesLabel(story.minutes)}</MetaPill>
          {done.watch && <span className="rounded-full bg-green-500/90 px-3 py-0.5 text-sm font-extrabold">✓ اتفرجت</span>}
        </div>
        <p className="mx-auto mt-4 max-w-3xl text-lg leading-relaxed text-white/90">{story.summary}</p>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          className="glass-gold mx-auto mt-4 inline-flex items-center gap-3 rounded-full py-1.5 pr-1.5 pl-6"
        >
          <motion.span animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.2, repeat: Infinity }} className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-b from-rose-400 to-violet-600 text-2xl">
            💜
          </motion.span>
          <span className="text-lilac">{data.labels.value}:</span>
          <span className="text-2xl font-extrabold sm:text-3xl">{story.value}</span>
        </motion.div>
        {share && <ShareButtons className="mt-4" text={fill(share.story, { title: story.title })} path={location.pathname} />}
      </section>

      {/* سؤال الحلقة + النشاط الورقي */}
      <section className="mx-auto mt-8 grid max-w-5xl gap-5 md:grid-cols-2">
        <Reveal>
          <div className="glass-gold relative h-full rounded-3xl p-5 pt-9">
            <span className="absolute -top-5 right-5 flex items-center gap-2 rounded-full bg-gradient-to-b from-violet-500 to-violet-800 px-5 py-1.5 text-xl font-extrabold shadow-[0_0_20px_rgb(139_92_246/.7)]">
              {data.labels.question} <span className="grid h-7 w-7 place-items-center rounded-full border-2 border-white/70 text-base">?</span>
            </span>
            <p className="text-lg font-bold">{story.question.q}</p>
            <div className="mt-3 flex flex-col gap-2.5">
              {story.question.options.map((o, i) => {
                const ok = solved && i === picked
                const bad = wrong.includes(i)
                return (
                  <motion.button
                    key={i}
                    onClick={() => answer(i)}
                    animate={bad ? { x: [0, -10, 10, -6, 6, 0] } : { scale: ok ? 1.03 : 1 }}
                    whileHover={!solved ? { x: -6 } : {}}
                    className={`flex items-center gap-3 rounded-full border-2 py-1 pr-1 pl-4 text-start text-lg font-bold transition ${
                      ok ? 'border-green-400 bg-green-500/25 shadow-[0_0_20px_#22c55e]' : bad ? 'border-rose-400/70 opacity-60' : 'border-gold-400/50 hover:bg-white/5'
                    }`}
                  >
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-b text-xl font-extrabold ${LETTERS[i].bg}`}>{ok ? '✓' : LETTERS[i].l}</span>
                    {o}
                  </motion.button>
                )
              })}
            </div>
            <AnimatePresence>
              {wrong.length > 0 && !solved && (
                <motion.p key={wrong.length} initial={{ scale: 0 }} animate={{ scale: 1 }} className="mt-2 text-center font-extrabold text-gold-300">
                  حاول تاني، إنت قدها! 💪
                </motion.p>
              )}
              {solved && (
                <motion.p initial={{ scale: 0 }} animate={{ scale: 1 }} className="mt-2 text-center text-xl font-extrabold text-green-300">
                  إجابة صحيحة! ⭐
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="glass-gold relative flex h-full gap-4 rounded-3xl p-5 pt-9">
            <span className="absolute -top-5 right-5 flex items-center gap-2 rounded-full bg-gradient-to-b from-green-500 to-green-700 px-5 py-1.5 text-xl font-extrabold shadow-[0_0_20px_rgb(34_197_94/.6)]">
              {data.labels.activity} ✏️
            </span>
            <div className="flex flex-1 flex-col">
              <p className="font-bold text-gold-200">{story.activity.title}:</p>
              {story.activity.lines.map((l) => (
                <p key={l} className="text-lg">
                  🌿 {l}
                </p>
              ))}
              <button onClick={() => printActivity(story)} className="mt-auto flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-green-500 to-green-700 px-5 py-2.5 text-lg font-extrabold shadow-[0_6px_0_#14532d] transition active:translate-y-1 active:shadow-none">
                🖨️ اطبع النشاط
              </button>
            </div>
            <motion.div whileHover={{ rotate: -3, scale: 1.05 }} className="w-[44%] shrink-0 rotate-2 overflow-hidden rounded-xl border-4 border-white bg-white shadow-[0_10px_25px_rgb(0_0_0/.5)]">
              <img loading="lazy" decoding="async" src={coloring.src} alt="صفحة تلوين" className="h-full w-full object-cover" style={coloring.lineart ? { filter: LINEART } : undefined} />
            </motion.div>
          </div>
        </Reveal>
      </section>

      {/* الحلقة التالية */}
      <Reveal>
        {next ? (
          <Link to={`${base}/${next.slug}`} className="glass-gold group mx-auto mt-6 flex max-w-5xl items-center gap-4 overflow-hidden rounded-3xl p-3 transition hover:shadow-[0_0_40px_rgb(255_201_40/.45)]">
            <div className="relative aspect-[2.6/1] w-[45%] shrink-0 overflow-hidden rounded-2xl">
              <img loading="lazy" decoding="async" src={next.image} alt="" className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-110" />
            </div>
            <div className="flex-1">
              <span className="rounded-full bg-violet-600 px-3 py-0.5 text-sm font-extrabold">{data.labels.next} ★</span>
              <h3 className="mt-1 text-xl font-extrabold sm:text-3xl">{next.title}</h3>
              <div className="mt-1 flex flex-wrap gap-2">
                <MetaPill icon="🧸">{agesLabel(next)}</MetaPill>
                <MetaPill icon="🕒">{minutesLabel(next.minutes)}</MetaPill>
              </div>
            </div>
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff3b0,#ffc928_50%,#e09a00)] text-2xl text-white shadow-[0_0_30px_rgb(255_201_40/.8)] transition group-hover:scale-110 sm:h-20 sm:w-20 sm:text-4xl">
              ▶
            </span>
          </Link>
        ) : (
          <div className="mt-6 text-center">
            <Link to={base} className="btn-gold inline-block rounded-full px-8 py-3 text-xl font-extrabold">
              {data.labels.done}
            </Link>
          </div>
        )}
      </Reveal>

      <Celebrate show={party} sub={data.labels.solved} stars={wrong.length === 0 ? 3 : wrong.length === 1 ? 2 : 1} />
    </>
  )
}
