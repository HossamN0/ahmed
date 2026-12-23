import { useState } from 'react'
import { AnimatePresence, m as motion } from 'motion/react'
import type { QuizConfig, QuizQuestion } from '../../api/types'
import Visual, { Money, Shape } from './Visuals'
import { StartButton, TimeBar } from '../games/GameBits'
import { shuffle } from '../../lib/games'
import { pop, speak } from '../../lib/sound'
import { ar } from '../../lib/storyFormat'
import useCountdown from '../../lib/useCountdown'

const FRUITS = ['🍎', '⭐', '🎈', '🐟', '🌸', '🍪']
const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))

// مسائل الجمع والطرح بتتولّد كل مرة (علشان الطفل ما يحفظش الإجابات)
function generate(gen: Extract<QuizConfig, { gen: unknown }>['gen']): QuizQuestion[] {
  return Array.from({ length: gen.count }, (_, i) => {
    const add = gen.kind === 'add' || (gen.kind === 'mixed' && i % 2 === 0)
    const a = add ? rnd(1, gen.max - 1) : rnd(2, gen.max)
    const b = add ? rnd(1, gen.max - a) : rnd(1, a - 1)
    const res = add ? a + b : a - b
    const e = FRUITS[i % FRUITS.length]
    const wrong = shuffle([res - 2, res - 1, res + 1, res + 2].filter((n) => n >= 0 && n !== res)).slice(0, 2)
    const options = shuffle([res, ...wrong])
    return {
      type: 'choice',
      prompt: `${ar(a)} ${add ? '+' : '−'} ${ar(b)} = ؟`,
      say: `${a} ${add ? 'زائد' : 'ناقص'} ${b} يساوي كام؟`,
      visual: { kind: 'emoji', text: gen.seconds ? '' : `${e.repeat(a)} ${add ? '➕' : '➖'} ${e.repeat(b)}` },
      options: options.map(ar),
      answer: options.indexOf(res),
    }
  })
}

// النجوم: من غير غلط ٣، غلطتين ٢، أكتر ١ — وفي الدرس بالوقت بالإجابات الصح
const starsFor = (mistakes: number) => (mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1)

export default function Quiz({ config, onDone }: { config: QuizConfig; onDone: (stars: number) => void }) {
  const [questions] = useState(() => ('gen' in config ? generate(config.gen) : config.questions))
  const seconds = 'gen' in config ? config.gen.seconds : undefined
  const [started, setStarted] = useState(!seconds)
  const [i, setI] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [right, setRight] = useState(0)
  const [over, setOver] = useState(false)

  const finish = (stars: number) => {
    setOver(true)
    onDone(stars)
  }
  const left = useCountdown(seconds ?? 0, started && !!seconds && !over, () => finish(right >= questions.length * 0.8 ? 3 : right >= questions.length / 2 ? 2 : 1))

  // wasWrong = غلط قبل ما يوصل للصح (الأغلاط نفسها اتعدّت في miss)
  const next = (wasWrong: number) => {
    setRight((r) => r + (wasWrong ? 0 : 1))
    if (i + 1 >= questions.length) {
      const r = right + (wasWrong ? 0 : 1)
      finish(seconds ? (r >= questions.length * 0.8 ? 3 : r >= questions.length / 2 ? 2 : 1) : starsFor(mistakes))
    } else setI(i + 1)
  }
  const miss = () => setMistakes((m) => m + 1)

  if (!started) return <StartButton onStart={() => setStarted(true)} hint={`حل أكبر عدد في ${ar(seconds!)} ثانية!`} />

  const q = questions[i]
  return (
    <div className="mx-auto max-w-3xl">
      {/* التقدّم */}
      <div className="mb-4 flex items-center gap-3">
        <span className="glass-gold shrink-0 rounded-full px-3 py-1 text-sm font-bold">
          {ar(i + 1)} / {ar(questions.length)}
        </span>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/10">
          <motion.div className="h-full rounded-full bg-gradient-to-l from-gold-200 to-gold-500" animate={{ width: `${((i + (over ? 1 : 0)) / questions.length) * 100}%` }} />
        </div>
        {seconds ? (
          <div className="w-44">
            <TimeBar left={left} total={seconds} />
          </div>
        ) : null}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -60, rotateY: -25 }}
          animate={{ opacity: 1, x: 0, rotateY: 0 }}
          exit={{ opacity: 0, x: 60, rotateY: 25 }}
          transition={{ type: 'spring', stiffness: 120, damping: 16 }}
          style={{ transformPerspective: 1000 }}
        >
          {q.type === 'choice' ? (
            <Choice q={q} onRight={next} onWrong={miss} />
          ) : q.type === 'order' ? (
            <Order q={q} onRight={next} onWrong={miss} />
          ) : (
            <Pay q={q} onRight={next} onWrong={miss} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

type Step<Q> = { q: Q; onRight: (wasWrong: number) => void; onWrong: () => void }

function Prompt({ text, say }: { text: string; say?: string }) {
  return (
    <div className="mb-4 flex items-center justify-center gap-3">
      <h2 className="text-center text-2xl font-extrabold sm:text-3xl">{text}</h2>
      <button onClick={() => speak(say ?? text, 'ar-SA')} aria-label="اسمع السؤال" className="btn-gold grid h-11 w-11 shrink-0 place-items-center rounded-full text-xl">
        🔊
      </button>
    </div>
  )
}

// سؤال اختيار: الغلط بيهتز ويتشال، والصح بيلمع وبعدين السؤال اللي بعده
function Choice({ q, onRight, onWrong }: Step<Extract<QuizQuestion, { type: 'choice' }>>) {
  const [out, setOut] = useState<number[]>([])
  const [ok, setOk] = useState(false)
  const pick = (n: number) => {
    if (ok || out.includes(n)) return
    if (n === q.answer) {
      pop(1.4)
      setOk(true)
      setTimeout(() => onRight(out.length ? 1 : 0), 700)
    } else {
      pop(0.5)
      setOut([...out, n])
      onWrong()
    }
  }
  const visual = q.visual.kind !== 'emoji' || q.visual.text
  return (
    <div>
      <Prompt text={q.prompt} say={q.say} />
      {visual && <div className="glass-gold mx-auto mb-5 grid min-h-40 place-items-center rounded-3xl p-4">{<Visual v={q.visual} />}</div>}
      <div className={`grid gap-3 ${q.options.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : q.options.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {q.options.map((o, n) => {
          const wrong = out.includes(n)
          const right = ok && n === q.answer
          return (
            <motion.button
              key={n}
              data-option={n}
              data-correct={n === q.answer || undefined}
              onClick={() => pick(n)}
              disabled={wrong}
              whileHover={{ scale: 1.05, y: -4 }}
              whileTap={{ scale: 0.92 }}
              animate={wrong ? { x: [0, -10, 10, -6, 6, 0], opacity: 0.35 } : right ? { scale: [1, 1.15, 1.05] } : {}}
              className={`grid min-h-24 place-items-center rounded-3xl border-2 p-3 text-3xl font-extrabold transition-colors sm:text-4xl ${
                right ? 'border-green-300 bg-green-500/30 shadow-[0_0_30px_#4ade80]' : 'border-gold-400/60 bg-night-800/80 hover:border-gold-300'
              }`}
            >
              {o.startsWith('shape:') ? <Shape name={o.slice(6)} className="h-16 w-16 sm:h-20 sm:w-20" /> : o}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

// رتّب: الطفل بيدوس على الحاجات بالترتيب، وكل واحدة صح بتنزل في الصف اللي تحت
function Order({ q, onRight, onWrong }: Step<Extract<QuizQuestion, { type: 'order' }>>) {
  const [items] = useState(() => shuffle(q.items.map((it, k) => ({ ...it, k }))))
  const goal = [...q.items].sort((a, b) => (q.desc ? b.value - a.value : a.value - b.value))
  const [placed, setPlaced] = useState<number[]>([])
  const [miss, setMiss] = useState(0)
  const [shake, setShake] = useState<number | null>(null)
  const tap = (k: number) => {
    if (placed.includes(k)) return
    if (q.items[k].value === goal[placed.length].value) {
      pop(1 + placed.length * 0.15)
      const p = [...placed, k]
      setPlaced(p)
      if (p.length === q.items.length) setTimeout(() => onRight(miss ? 1 : 0), 700)
    } else {
      pop(0.5)
      setMiss((m) => m + 1)
      setShake(k)
      setTimeout(() => setShake(null), 400)
      onWrong()
    }
  }
  const sz = (s?: number) => (s ? { fontSize: `${1.4 + s * 0.6}rem` } : undefined)
  return (
    <div>
      <Prompt text={q.prompt} />
      <div className="flex min-h-32 flex-wrap items-end justify-center gap-2 sm:gap-3">
        {items.map((it) => (
          <motion.button
            key={it.k}
            data-order={it.value}
            onClick={() => tap(it.k)}
            animate={placed.includes(it.k) ? { opacity: 0.15, scale: 0.8 } : shake === it.k ? { x: [0, -10, 10, -6, 0] } : { opacity: 1, scale: 1 }}
            whileHover={{ y: -6 }}
            whileTap={{ scale: 0.9 }}
            className="grid min-h-16 min-w-16 place-items-center rounded-3xl border-2 border-gold-400/60 bg-night-800/80 p-2 text-3xl font-extrabold sm:min-h-20 sm:min-w-20 sm:p-3"
            style={sz(it.size)}
          >
            {it.label}
          </motion.button>
        ))}
      </div>
      {/* المكان اللي بيترتّب فيه */}
      <div className="glass-gold mt-5 flex min-h-28 flex-wrap items-end justify-center gap-2 rounded-3xl p-3 sm:gap-3 sm:p-4">
        {goal.map((_, n) => {
          const it = placed[n] !== undefined ? q.items[placed[n]] : null
          return (
            <div key={n} className="grid min-h-16 min-w-16 place-items-center rounded-2xl border-2 border-dashed sm:min-h-20 sm:min-w-20 border-gold-400/60 p-2">
              {it && (
                <motion.span initial={{ scale: 0, y: -40 }} animate={{ scale: 1, y: 0 }} className="text-3xl font-extrabold" style={sz(it.size)}>
                  {it.label}
                </motion.span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// السوق: ادفع المبلغ بالظبط من الفلوس
function Pay({ q, onRight, onWrong }: Step<Extract<QuizQuestion, { type: 'pay' }>>) {
  const [paid, setPaid] = useState<number[]>([])
  const [miss, setMiss] = useState(0)
  const [over, setOver] = useState(false)
  const sum = paid.reduce((a, b) => a + b, 0)
  const add = (c: number) => {
    if (sum >= q.price) return
    const s = sum + c
    if (s > q.price) {
      pop(0.5)
      setOver(true)
      setMiss((m) => m + 1)
      onWrong()
      setTimeout(() => setOver(false), 600)
      return
    }
    pop(1 + s / q.price / 2)
    setPaid([...paid, c])
    if (s === q.price) setTimeout(() => onRight(miss ? 1 : 0), 800)
  }
  return (
    <div>
      <Prompt text={q.prompt} />
      <div className="glass-gold mx-auto mb-5 flex flex-wrap items-center justify-center gap-6 rounded-3xl p-5">
        <motion.span animate={{ y: [0, -8, 0] }} transition={{ duration: 2, repeat: Infinity }} className="text-7xl">
          {q.item}
        </motion.span>
        <div className="text-center">
          <p className="text-lilac">السعر</p>
          <p className="text-4xl font-extrabold text-gold-300" data-price={q.price}>{ar(q.price)} ج</p>
        </div>
        <div className="text-center">
          <p className="text-lilac">دفعت</p>
          <motion.p animate={over ? { x: [0, -8, 8, 0], color: '#f87171' } : { color: sum === q.price ? '#4ade80' : '#fff' }} className="text-4xl font-extrabold" data-paid={sum}>
            {ar(sum)} ج
          </motion.p>
        </div>
      </div>
      <div className="mb-4 flex min-h-14 flex-wrap justify-center gap-2">
        {paid.map((c, n) => (
          <motion.span key={n} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <Money v={c} small />
          </motion.span>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-4">
        {q.coins.map((c) => (
          <motion.button key={c} data-coin={c} onClick={() => add(c)} whileHover={{ y: -6, scale: 1.05 }} whileTap={{ scale: 0.9 }}>
            <Money v={c} />
          </motion.button>
        ))}
        {paid.length > 0 && sum < q.price && (
          <button onClick={() => (pop(0.8), setPaid(paid.slice(0, -1)))} className="rounded-full border border-white/30 px-4 text-sm">
            ↩ رجّع
          </button>
        )}
      </div>
    </div>
  )
}
