import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'motion/react'
import ContentCard from '../components/ContentCard'
import Orb3D from '../components/fx/Orb3D'
import Mascot from '../components/fx/Mascot'
import Reveal from '../components/fx/Reveal'
import Tilt3D from '../components/fx/Tilt3D'
import { latestContent } from '../data/content'

const quickFilters = [
  { to: '/videos', label: 'فيديوهات تعليمية', icon: '▶️' },
  { to: '/stories', label: 'قصص مصوّرة', icon: '📖' },
  { to: '/games', label: 'ألعاب تفاعلية', icon: '🎮' },
  { to: '/activities', label: 'أغاني وأنشطة', icon: '🎵' },
]

// كلمة "فانوس" بتنزل حرف حرف (الحروف العربية متصلة، فبنحرّك الكلمة كلها بـ 3D flip)
function HeroTitle() {
  return (
    <motion.h1
      initial={{ opacity: 0, rotateX: -90, y: -40 }}
      animate={{ opacity: 1, rotateX: 0, y: 0 }}
      transition={{ type: 'spring', stiffness: 80, damping: 10, delay: 0.15 }}
      style={{ transformPerspective: 800 }}
      className="text-glow-3d text-7xl leading-tight font-extrabold sm:text-9xl"
    >
      فانوس
    </motion.h1>
  )
}

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 30, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 0.7, delay },
})

export default function HomePage() {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const heroRef = useRef<HTMLElement>(null)

  // الهيرو بيبعد لورا (يصغر ويختفي ويميل) وإنت بتنزل
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 220])
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.82])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0])
  const heroRotX = useTransform(scrollYProgress, [0, 1], [0, 18])

  return (
    <>
      {/* الهيرو */}
      <motion.section
        ref={heroRef}
        style={{ y: heroY, scale: heroScale, opacity: heroOpacity, rotateX: heroRotX, transformPerspective: 1200 }}
        className="pt-10 text-center"
      >
        <div className="flex items-center justify-center gap-2">
          <HeroTitle />
          <Mascot className="h-28 sm:h-48" />
        </div>
        <motion.p {...fadeUp(0.6)} className="mt-2 text-2xl font-extrabold sm:text-4xl">
          حيث يضيء <span className="text-gold-300">التعلّم</span> و<span className="text-gold-300">المتعة</span> كل ليلة
        </motion.p>
        <motion.p {...fadeUp(0.8)} className="mt-3 text-base text-lilac sm:text-lg">
          ••• فيديوهات وقصص وألعاب تعليمية ممتعة للأطفال من ٣ إلى ٨ سنوات •••
        </motion.p>

        <div className="mt-12 flex items-center justify-center gap-8 sm:gap-16">
          <Orb3D to="/fun" label="Fun" delay={1} />
          <Orb3D to="/learn" label="Learn" delay={1.15} />
        </div>

        {/* سهم بيشاور تحت */}
        <motion.div
          animate={{ y: [0, 10, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          className="mt-8 text-2xl text-gold-300"
        >
          ⌄
        </motion.div>
      </motion.section>

      {/* البحث */}
      <Reveal className="mt-10">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`)
          }}
          className="glass-gold mx-auto flex max-w-3xl items-center gap-2 rounded-full p-1.5 transition focus-within:shadow-[0_0_40px_rgb(255_201_40/.5)]"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold-400/60 text-gold-300">🔍</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ابحث عن فيديو، قصة، أو لعبة..."
            className="min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-white/70"
          />
          <motion.button whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.92 }} className="btn-gold rounded-full px-6 py-2 text-lg font-extrabold">
            ★ ابحث
          </motion.button>
        </form>
      </Reveal>

      {/* اختصارات */}
      <div className="mx-auto mt-5 grid max-w-4xl grid-cols-2 gap-3 md:grid-cols-4">
        {quickFilters.map((f, i) => (
          <Reveal key={f.to} delay={i * 0.08}>
            <Tilt3D max={18}>
              <Link to={f.to} className="glass-gold group flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-lg font-bold transition hover:border-gold-300 hover:bg-night-700/60">
                <span className="text-2xl transition group-hover:scale-125 group-hover:-rotate-12">{f.icon}</span>
                {f.label}
              </Link>
            </Tilt3D>
          </Reveal>
        ))}
      </div>

      {/* أحدث المحتوى */}
      <section className="mx-auto mt-14 max-w-5xl">
        <Reveal>
          <div className="mb-4 flex items-end justify-between">
            <h2 className="text-3xl font-extrabold">
              أحدث المحتوى{' '}
              <motion.span
                className="inline-block text-gold-400"
                animate={{ rotate: 360, scale: [1, 1.3, 1] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                ★
              </motion.span>
            </h2>
            <Link to="/videos" className="text-gold-200 transition hover:-translate-x-1 hover:text-gold-300">
              عرض الكل ‹
            </Link>
          </div>
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {latestContent.map((item, i) => (
            <Reveal key={item.id} delay={i * 0.12} className="h-full">
              <ContentCard item={item} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  )
}
