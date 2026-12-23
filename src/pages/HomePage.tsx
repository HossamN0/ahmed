import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { m as motion } from 'motion/react'
import ContentCard from '../components/ContentCard'
import Orb3D from '../components/fx/Orb3D'
import HeroTitle from '../components/fx/HeroTitle'
import Mascot from '../components/fx/Mascot'
import Reveal from '../components/fx/Reveal'
import Tilt3D from '../components/fx/Tilt3D'
import useScrollAway from '../components/fx/useScrollAway'
import { fadeUp } from '../components/fx/fadeUp'
import SectionHeader from '../components/SectionHeader'
import Marked from '../components/Marked'
import { Async } from '../components/QueryState'
import { useContent, useSiteBlock } from '../api/queries'

export default function HomePage() {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const hero = useScrollAway<HTMLElement>()
  const block = useSiteBlock('home')
  const latest = useContent('home_latest')

  return (
    <Async {...block}>
      {(home) => (
    <>
      {/* الهيرو */}
      <motion.section
        ref={hero.ref}
        style={hero.style}
        className="pt-10 text-center"
      >
        <div className="flex items-center justify-center gap-2">
          <HeroTitle text={home.title} className="text-7xl sm:text-9xl" />
          <Mascot className="h-28 sm:h-48" />
        </div>
        <motion.p {...fadeUp(0.6)} className="mt-2 text-2xl font-extrabold sm:text-4xl">
          <Marked text={home.tagline} />
        </motion.p>
        <motion.p {...fadeUp(0.8)} className="mt-3 text-base text-lilac sm:text-lg">
          ••• {home.subtitle} •••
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
            placeholder={home.search_placeholder}
            className="min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-white/70"
          />
          <motion.button whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.92 }} className="btn-gold rounded-full px-6 py-2 text-lg font-extrabold">
            ★ ابحث
          </motion.button>
        </form>
      </Reveal>

      {/* اختصارات */}
      <div className="mx-auto mt-5 grid max-w-4xl grid-cols-2 gap-3 md:grid-cols-4">
        {home.quick_links.map((f, i) => (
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
        <SectionHeader title={home.latest_title} moreTo="/videos" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(latest.data ?? []).map((item, i) => (
            <Reveal key={item.id} delay={i * 0.12} className="h-full">
              <ContentCard item={item} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
      )}
    </Async>
  )
}
