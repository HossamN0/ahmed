import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import ActivityDone from '../../components/ActivityDone'
import EmojiGroup from '../../components/EmojiGroup'
import PageHero from '../../components/PageHero'
import Celebrate from '../../components/fx/Celebrate'
import {type Lesson} from '../../lib/lessonLogic'
import { useLesson } from '../../api/queries'
import { Async } from '../../components/QueryState'
import { useLessonProgress } from '../../lib/progress'
import { pop, speak } from '../../lib/sound'

const ROUNDS = 3
const SIZE = 600 // دقة اللوحة الداخلية
const FONT = "800 FSpx 'Baloo Bhaijaan 2 Variable', sans-serif"
const PASS = 0.6 // نسبة التغطية اللي تخلّص لوحدها
const MIN = 0.45 // أقل نسبة يقبلها زرار "خلّصت"
const MIN_INSIDE = 0.3 // على الأقل ٣٠٪ من الرسم لازم يبقى جوه الشكل

// نشاط "اكتب الحرف/الرقم": الطفل يتتبّع الشكل بإصبعه، وبنحسب قد إيه غطّى منه
export default function TracePage() {
  const { category, topic, item } = useParams()
  const q = useLesson(category, topic, item)
  return <Async {...q}>{(lesson) => <TraceView lesson={lesson} />}</Async>
}

function TraceView({ lesson }: { lesson: Lesson }) {
  const { complete } = useLessonProgress(lesson?.base ?? '')
  const canvas = useRef<HTMLCanvasElement>(null)
  const mask = useRef<Uint8Array | null>(null) // نقط الشكل
  const maskCount = useRef(1)
  const drawing = useRef(false)
  const locked = useRef(false) // بعد ما الجولة تنجح لحد ما اللوحة تتمسح
  const last = useRef<{ x: number; y: number } | null>(null)
  const [round, setRound] = useState(0)
  const [cover, setCover] = useState(0)
  const [hint, setHint] = useState('')
  const [finished, setFinished] = useState(false)
  const [party, setParty] = useState(false)
  const [ready, setReady] = useState(false)

  const char = lesson?.item.char ?? ''
  const lang = lesson?.list.lang ?? 'ar-SA'
  const english = lang === 'en-US'
  const fontSize = char.length > 1 ? 330 : english ? 440 : 400
  const font = FONT.replace('FS', String(fontSize))
  const sayChar = lesson ? (lesson.numbers ? lesson.item.name : english ? lesson.item.char : lesson.item.name) : ''

  // يرسم الشكل الإرشادي (دهبي فاتح بخط متقطع)
  const paintGuide = useCallback(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, SIZE, SIZE)
    ctx.font = font
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.direction = english ? 'ltr' : 'rtl'
    ctx.fillStyle = 'rgba(255, 201, 40, 0.18)'
    ctx.fillText(char, SIZE / 2, SIZE / 2 + 20)
    ctx.setLineDash([14, 12])
    ctx.lineWidth = 4
    ctx.strokeStyle = 'rgba(255, 214, 102, 0.7)'
    ctx.strokeText(char, SIZE / 2, SIZE / 2 + 20)
    ctx.setLineDash([])
  }, [char, font, english])

  // يعمل قناع للشكل في لوحة مخفية علشان نعرف النقط اللي جوه الحرف
  useEffect(() => {
    if (!lesson) return
    let live = true
    document.fonts.load(font, char).finally(() => {
      if (!live) return
      const off = document.createElement('canvas')
      off.width = off.height = SIZE
      const o = off.getContext('2d')!
      o.font = font
      o.textAlign = 'center'
      o.textBaseline = 'middle'
      o.direction = english ? 'ltr' : 'rtl'
      o.fillText(char, SIZE / 2, SIZE / 2 + 20)
      const data = o.getImageData(0, 0, SIZE, SIZE).data
      const m = new Uint8Array(SIZE * SIZE)
      let n = 0
      for (let i = 0; i < m.length; i += 1) if (data[i * 4 + 3] > 128) (m[i] = 1), n++
      mask.current = m
      maskCount.current = Math.max(1, n)
      paintGuide()
      setReady(true)
    })
    return () => {
      live = false
    }
  }, [lesson?.base, font, char, english, paintGuide]) // eslint-disable-line react-hooks/exhaustive-deps


  // قد إيه الشكل اتلوّن، وقد إيه الرسم جوه الشكل مش برّه (علشان الشخبطة على اللوحة كلها متعدّيش)
  const measure = () => {
    const ctx = canvas.current?.getContext('2d')
    const m = mask.current
    if (!ctx || !m) return { cover: 0, inside: 0 }
    const data = ctx.getImageData(0, 0, SIZE, SIZE).data
    let hit = 0
    let total = 0
    let ink = 0
    for (let i = 0; i < m.length; i += 4) {
      // ضربة الطفل لونها دهبي قوي وشفافيتها كاملة
      const painted = data[i * 4 + 3] > 230 && data[i * 4] > 240
      if (painted) ink++
      if (!m[i]) continue
      total++
      if (painted) hit++
    }
    return { cover: total ? hit / total : 0, inside: ink ? hit / ink : 0 }
  }

  // بيحسب النتيجة: لو الرسم أغلبه برّه الشكل، التغطية متتحسبش
  const score = () => {
    const { cover, inside } = measure()
    const messy = inside < MIN_INSIDE && cover > 0.2
    return { cover: messy ? Math.min(cover, MIN - 0.05) : cover, messy }
  }

  const point = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * SIZE, y: ((e.clientY - r.top) / r.height) * SIZE }
  }

  const stroke = (to: { x: number; y: number }) => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    const from = last.current ?? to
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = fontSize * 0.13
    const g = ctx.createLinearGradient(from.x, from.y, to.x, to.y)
    g.addColorStop(0, '#ffd23f')
    g.addColorStop(1, '#ffb703')
    ctx.strokeStyle = g
    ctx.shadowColor = '#ffc928'
    ctx.shadowBlur = 18
    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(to.x + 0.01, to.y)
    ctx.stroke()
    ctx.shadowBlur = 0
    last.current = to
  }

  const accept = () => {
    if (locked.current) return
    locked.current = true
    drawing.current = false
    pop(1.5)
    const nextRound = round + 1
    setHint('')
    if (nextRound >= ROUNDS) {
      setRound(nextRound)
      setFinished(true)
      setParty(true)
      complete('trace', 3)
      speak(english ? 'Great job!' : 'برافو! كتابتك حلوة', lang)
      setTimeout(() => setParty(false), 2600)
      return
    }
    speak(english ? 'Great! Again' : 'أحسنت! مرة كمان', lang)
    setRound(nextRound)
    setTimeout(() => {
      paintGuide()
      setCover(0)
      locked.current = false
    }, 700)
  }

  const onUp = () => {
    if (!drawing.current) return
    drawing.current = false
    last.current = null
    const { cover: c, messy } = score()
    setCover(c)
    if (c >= PASS) accept()
    else if (messy) setHint('ارسم جوه الشكل بس ✏️')
  }

  const onDone = () => {
    const { cover: c, messy } = score()
    setCover(c)
    if (c >= MIN) accept()
    else {
      setHint(messy ? 'ارسم جوه الشكل بس ✏️' : 'كمّل شوية! ✨')
      speak(english ? 'Keep going' : 'كمّل شوية', lang)
    }
  }

  const clear = () => {
    paintGuide()
    setCover(0)
    setHint('')
  }

  const again = () => {
    locked.current = false
    setRound(0)
    setFinished(false)
    clear()
  }

  const num = (n: number) => n.toLocaleString('ar-EG')
  const ex = lesson.examples[0]

  return (
    <>
      <PageHero
        title={lesson.numbers ? `اكتب الرقم ${char}` : english ? `اكتب الحرف ${char}` : 'اكتب الحرف'}
        decor={lesson.list.decor}
        subtitle={lesson.numbers ? `تتبّع الرقم ${char} بإصبعك` : `تتبّع حرف ${english ? char : lesson.item.name} بإصبعك`}
      />

      <section className="mx-auto mt-8 grid max-w-5xl items-start gap-6 md:grid-cols-[1fr_260px]">
        <div className="relative">
          <motion.div
            initial={{ rotateX: 25, opacity: 0, y: 40 }}
            animate={{ rotateX: 0, opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 90, damping: 14 }}
            style={{ transformPerspective: 1200 }}
            className="relative mx-auto aspect-square w-full max-w-[520px] rounded-[2.2rem] border-4 border-gold-400 bg-[radial-gradient(circle_at_50%_35%,#1e2a6b,#0b1033)] shadow-[0_0_60px_rgb(255_201_40/.35),inset_0_0_60px_rgb(0_0_0/.5)]"
          >
            <canvas
              ref={canvas}
              width={SIZE}
              height={SIZE}
              aria-label={`لوحة تتبّع ${char}`}
              className="absolute inset-0 h-full w-full rounded-[2rem]"
              style={{ touchAction: 'none' }}
              onPointerDown={(e) => {
                if (finished || !ready || locked.current) return
                ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
                drawing.current = true
                last.current = null
                stroke(point(e))
              }}
              onPointerMove={(e) => drawing.current && stroke(point(e))}
              onPointerUp={onUp}
              onPointerCancel={onUp}
            />
            {!ready && <p className="absolute inset-0 grid place-items-center text-xl font-bold text-white/60">ثانية واحدة…</p>}
            <AnimatePresence>
              {cover < 0.05 && ready && !finished && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, x: [0, 30, 0], y: [0, 40, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 2.4, repeat: Infinity }}
                  className="pointer-events-none absolute top-[30%] left-[48%] text-5xl drop-shadow-[0_4px_8px_rgb(0_0_0/.5)]"
                >
                  👆
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>

          {/* شريط التقدّم في الجولة */}
          <div className="mx-auto mt-4 h-4 max-w-[520px] overflow-hidden rounded-full bg-white/10">
            <motion.div className="h-full rounded-full bg-gradient-to-l from-gold-300 to-gold-500" animate={{ width: `${Math.min(100, (cover / PASS) * 100)}%` }} />
          </div>
          <AnimatePresence>
            {hint && (
              <motion.p initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="mt-2 text-center text-xl font-extrabold text-gold-300">
                {hint}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <aside className="flex flex-col gap-4">
          <div className="glass-gold rounded-3xl p-4 text-center">
            <p className="font-extrabold">
              تتبّعك {num(Math.min(round, ROUNDS))} من {num(ROUNDS)}
            </p>
            <div className="mt-2 flex justify-center gap-2 text-3xl">
              {Array.from({ length: ROUNDS }, (_, i) => (
                <motion.span key={i} animate={i < round ? { scale: [0, 1.4, 1], rotate: [0, 20, 0] } : {}} className={i < round ? 'text-gold-400 drop-shadow-[0_0_10px_#ffc928]' : 'text-white/25'}>
                  ★
                </motion.span>
              ))}
            </div>
          </div>

          <button onClick={() => speak(sayChar, lang)} className="glass-gold flex items-center justify-center gap-2 rounded-full py-3 text-xl font-extrabold transition hover:scale-105">
            🔊 اسمع
          </button>
          {!finished && (
            <>
              <button onClick={onDone} className="btn-gold rounded-full py-3 text-xl font-extrabold">
                ✓ خلّصت
              </button>
              <button onClick={clear} className="rounded-full border-2 border-white/30 py-3 text-lg font-bold transition hover:bg-white/10">
                ↺ امسح وحاول تاني
              </button>
            </>
          )}

          <div className="rounded-3xl border-4 border-gold-300 bg-[#fdf3d8] p-3 text-center text-night-900">
            <div className="grid aspect-[4/3] place-items-center rounded-2xl bg-[linear-gradient(180deg,#bfe3ff,#e9f7ff_60%,#b6e39b)]">
              <EmojiGroup emoji={ex.emoji} count={ex.count} size={ex.count > 3 ? 'text-3xl' : 'text-6xl'} />
            </div>
            <p dir={english ? 'ltr' : 'rtl'} className="mt-2 text-2xl font-extrabold">
              {english ? `${char} ${ex.label}` : ex.label}
            </p>
          </div>
        </aside>
      </section>

      {finished && <ActivityDone base={lesson.base} onAgain={again} />}
      <Celebrate show={party} sub={english ? 'Great tracing!' : 'كتابتك حلوة!'} stars={3} />
    </>
  )
}
