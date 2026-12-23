import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import { hush, narrate } from '../lib/sound'

// مدة تقديرية لكل مشهد (لو الراوي مش شغال بنمشي بيها)
const estimate = (text: string) => Math.max(3500, text.length * 85)

// حركة الكاميرا في كل مشهد (زووم وتحريك بطيء)
const CAMERA = [
  { from: { scale: 1.05, x: '0%', y: '0%' }, to: { scale: 1.25, x: '-4%', y: '2%' } },
  { from: { scale: 1.25, x: '4%', y: '-2%' }, to: { scale: 1.08, x: '0%', y: '0%' } },
  { from: { scale: 1.1, x: '-5%', y: '0%' }, to: { scale: 1.2, x: '5%', y: '-2%' } },
  { from: { scale: 1.2, x: '0%', y: '4%' }, to: { scale: 1.05, x: '0%', y: '-1%' } },
]

// مشغّل القصة: صورة بتتحرك + ترجمة + راوي، بدل الفيديو لحد ما الفيديوهات الحقيقية تترفع
// scenes = نص القصة (جاي من قاعدة البيانات، وبيبقى فاضي لو القصة مقفولة)
export default function StoryPlayer({
  story,
  scenes,
  locked,
  loading = false,
  onDone,
  startScene = 0,
  onScene,
  endText = 'انتهت الحكاية ✨ جاوب سؤال الحلقة تحت',
  lockedText = 'القصة دي للمشتركين',
}: {
  story: { imageWide: string; free: boolean }
  scenes: string[]
  locked: boolean
  loading?: boolean
  onDone: () => void
  startScene?: number // نكمّل من المكان اللي وقفنا فيه
  onScene?: (scene: number, total: number) => void // بيتنادى مع كل مشهد بيبدأ
  endText?: string
  lockedText?: string
}) {
  const durations = scenes.map(estimate)
  const total = durations.reduce((a, b) => a + b, 0)
  const before = (i: number) => durations.slice(0, i).reduce((a, b) => a + b, 0)

  const [playing, setPlaying] = useState(false)
  const [scene, setScene] = useState(() => Math.min(startScene, Math.max(0, scenes.length - 1)))
  const [ended, setEnded] = useState(false)
  const [muted, setMuted] = useState(false)
  const [inScene, setInScene] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const token = useRef(0)

  // كل مرة المشهد يتغيّر وهو شغّال: الراوي يقرا، ولما يخلص نروح للي بعده
  useEffect(() => {
    if (!playing) return
    onScene?.(scene, scenes.length)
    const my = ++token.current
    const started = performance.now()
    const next = () => {
      if (token.current !== my) return
      token.current++
      if (scene >= scenes.length - 1) {
        setPlaying(false)
        setEnded(true)
        onDone()
      } else setScene(scene + 1)
    }
    const spoke = !muted && narrate(scenes[scene], () => setTimeout(next, 500))
    // احتياطي: لو الراوي معلّق أو مفيش صوت عربي
    const timer = setTimeout(next, spoke ? durations[scene] * 1.8 : durations[scene])
    let raf = 0
    const tick = () => {
      setInScene(Math.min(durations[scene], performance.now() - started))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, scene, muted])

  // نسكّت الراوي لو الطفل خرج من الصفحة
  useEffect(() => hush, [])

  const play = () => {
    if (locked || loading) return
    if (ended) {
      setScene(0)
      setEnded(false)
    }
    setInScene(0)
    setPlaying(true)
  }
  const pause = () => {
    token.current++
    hush()
    setPlaying(false)
  }
  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (locked) return
    const r = e.currentTarget.getBoundingClientRect()
    const t = ((e.clientX - r.left) / r.width) * total
    let i = 0
    while (i < scenes.length - 1 && before(i + 1) <= t) i++
    token.current++
    hush()
    setEnded(false)
    setInScene(0)
    setScene(i)
  }
  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else box.current?.requestFullscreen?.()
  }

  const elapsed = ended ? total : before(scene) + (playing ? inScene : 0)
  const fmt = (ms: number) => {
    const s = Math.floor(ms / 1000)
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  }
  const cam = CAMERA[scene % CAMERA.length]
  const started = playing || scene > 0 || ended

  return (
    <div ref={box} className="glass-gold relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] border-2 border-gold-400 bg-night-950 p-0 shadow-[0_0_60px_rgb(255_201_40/.35)]">
      <div className="relative aspect-[2.15/1] overflow-hidden">
        {/* الصورة بحركة كاميرا بطيئة — الشارة جوه نفس الطبقة علشان تفضل فوق الشارة المرسومة في الصورة */}
        <motion.div
          key={`${scene}-${playing}`}
          className="absolute inset-0"
          initial={cam.from}
          animate={playing ? cam.to : cam.from}
          transition={{ duration: durations[scene] / 1000 + 1, ease: 'linear' }}
        >
          <img src={story.imageWide} alt="" className="h-full w-full object-cover" />
        </motion.div>
        {/* نور دهبي بيطفو */}
        {[...Array(10)].map((_, i) => (
          <motion.span
            key={i}
            className="absolute h-2 w-2 rounded-full bg-gold-200 shadow-[0_0_10px_#ffe08a]"
            style={{ left: `${8 + i * 9}%`, top: `${20 + ((i * 37) % 50)}%` }}
            animate={{ y: [0, -40, 0], opacity: [0, 1, 0] }}
            transition={{ duration: 3 + (i % 4), repeat: Infinity, delay: i * 0.4 }}
          />
        ))}
        {/* بيغطي الزرار المرسوم في الصورة، وتحته الترجمة */}
        <div className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-night-950 via-night-950/85 to-transparent" />

        <span
          className={`absolute top-3 right-3 rounded-full border px-4 py-1 text-sm font-extrabold sm:text-base ${
            story.free ? 'border-green-300 bg-gradient-to-b from-green-500 to-green-700 shadow-[0_0_14px_rgb(34_197_94/.7)]' : 'border-gold-300/60 bg-night-900/90'
          }`}
        >
          {story.free ? '🎁 مجاني' : '🔒 مقفل'}
        </span>

        {/* الترجمة */}
        <div className="absolute inset-x-4 bottom-3 text-center sm:inset-x-16 sm:bottom-5">
          <AnimatePresence mode="wait">
            {started && !ended && (
              <motion.p
                key={scene}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-sm leading-relaxed font-extrabold drop-shadow-[0_2px_4px_#000] sm:text-2xl"
              >
                {scenes[scene].split(' ').map((w, i) => (
                  <motion.span key={i} initial={{ opacity: 0.25 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.18 }}>
                    {w}{' '}
                  </motion.span>
                ))}
              </motion.p>
            )}
            {ended && (
              <motion.p key="end" initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-glow text-lg font-extrabold sm:text-4xl">
                {endText}
              </motion.p>
            )}
          </AnimatePresence>
          {/* مشاهد */}
          <div dir="rtl" className="mt-2 flex justify-center gap-1.5">
            {scenes.map((_, i) => (
              <span key={i} className={`h-1.5 rounded-full transition-all ${i === scene && started ? 'w-6 bg-gold-400' : i < scene || ended ? 'w-1.5 bg-gold-400' : 'w-1.5 bg-white/30'}`} />
            ))}
          </div>
        </div>

        {/* زرار التشغيل / القفل */}
        <AnimatePresence>
          {loading && (
            <motion.span key="loading" className="absolute inset-0 m-auto mb-[22%] h-16 w-16 rounded-full border-4 border-gold-300 border-t-transparent" animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} />
          )}
          {!playing && !locked && !loading && (
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              whileHover={{ scale: 1.12 }}
              whileTap={{ scale: 0.9 }}
              onClick={play}
              aria-label={ended ? 'شغّل من الأول' : 'شغّل القصة'}
              className="absolute inset-0 m-auto mb-[22%] grid h-20 w-20 place-items-center rounded-full border-4 border-gold-100 bg-[radial-gradient(circle_at_35%_30%,#fff3b0,#ffc928_50%,#e09a00)] text-4xl text-white shadow-[0_0_60px_rgb(255_201_40/.9)] sm:h-28 sm:w-28 sm:text-5xl"
            >
              <motion.span animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 1.4, repeat: Infinity }}>
                {ended ? '↻' : '▶'}
              </motion.span>
            </motion.button>
          )}
        </AnimatePresence>
        {playing && <button onClick={pause} aria-label="إيقاف مؤقت" className="absolute inset-0 h-full w-full" />}

        {locked && (
          <div className="absolute inset-0 grid place-items-center bg-night-950/60 backdrop-blur-[3px]">
            <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="px-4 text-center">
              <motion.div animate={{ rotate: [-8, 8, -8] }} transition={{ duration: 1.6, repeat: Infinity }} className="text-6xl sm:text-7xl">
                🔒
              </motion.div>
              <p className="mt-2 text-xl font-extrabold sm:text-3xl">{lockedText}</p>
              <p className="text-sm text-lilac sm:text-base">اشترك وافتح كل القصص والدروس</p>
              <Link to="/subscribe" className="btn-gold mt-3 inline-block rounded-full px-6 py-2 text-lg font-extrabold">
                ★ اشترك دلوقتي
              </Link>
            </motion.div>
          </div>
        )}
      </div>

      {/* شريط التحكم */}
      <div dir="ltr" className="flex items-center gap-3 bg-night-900/95 px-4 py-2.5">
        <button
          onClick={() => {
            hush()
            setMuted((m) => !m)
          }}
          aria-label="الصوت"
          className="text-xl"
        >
          {muted ? '🔇' : '🔊'}
        </button>
        <button onClick={fullscreen} aria-label="ملء الشاشة" className="text-xl text-gold-200">
          ⛶
        </button>
        <div onClick={seek} className="relative h-2 flex-1 cursor-pointer rounded-full bg-night-700">
          <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-gold-500 to-gold-300" style={{ width: `${(elapsed / total) * 100}%` }} />
          <div
            className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-gold-100 bg-gold-400 shadow-[0_0_12px_#ffc928]"
            style={{ left: `${(elapsed / total) * 100}%` }}
          />
        </div>
        <span className="text-sm tabular-nums">
          {fmt(elapsed)} / {fmt(total)}
        </span>
        <button onClick={playing ? pause : play} disabled={locked} aria-label={playing ? 'إيقاف مؤقت' : 'تشغيل'} className="text-xl text-gold-200 disabled:opacity-40">
          {playing ? '❚❚' : '▶'}
        </button>
      </div>
    </div>
  )
}
