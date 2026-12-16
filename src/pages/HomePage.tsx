import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ContentCard from '../components/ContentCard'
import { latestContent } from '../data/content'

const quickFilters = [
  { to: '/videos', label: 'فيديوهات تعليمية', icon: '▶️' },
  { to: '/stories', label: 'قصص مصوّرة', icon: '📖' },
  { to: '/games', label: 'ألعاب تفاعلية', icon: '🎮' },
  { to: '/activities', label: 'أغاني وأنشطة', icon: '🎵' },
]

function BigButton({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      dir="ltr"
      className="grid aspect-square w-36 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff3b0_0%,#ffd23a_35%,#f2a900_100%)] shadow-[0_0_45px_rgb(255_201_40/.6),inset_0_-8px_18px_rgb(180_110_0/.45)] transition hover:scale-105 sm:w-56"
    >
      <span className="text-4xl font-extrabold text-gold-100 drop-shadow-[0_4px_0_#c98500] sm:text-6xl">{label}</span>
    </Link>
  )
}

export default function HomePage() {
  const [q, setQ] = useState('')
  const navigate = useNavigate()

  return (
    <>
      {/* الهيرو */}
      <section className="pt-10 text-center">
        <div className="flex items-center justify-center gap-2">
          <h1 className="text-glow text-7xl font-extrabold leading-tight sm:text-9xl">فانوس</h1>
          <img src="/img/mascot.png" alt="فانوس" className="mascot-img animate-float h-28 sm:h-48" />
        </div>
        <p className="mt-2 text-2xl font-extrabold sm:text-4xl">
          حيث يضيء <span className="text-gold-300">التعلّم</span> و<span className="text-gold-300">المتعة</span> كل ليلة
        </p>
        <p className="mt-3 text-base text-lilac sm:text-lg">••• فيديوهات وقصص وألعاب تعليمية ممتعة للأطفال من ٣ إلى ٨ سنوات •••</p>

        <div className="mt-10 flex items-center justify-center gap-6 sm:gap-14">
          <BigButton to="/fun" label="Fun" />
          <BigButton to="/learn" label="Learn" />
        </div>
      </section>

      {/* البحث */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`)
        }}
        className="glass-gold mx-auto mt-16 flex max-w-3xl items-center gap-2 rounded-full p-1.5"
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold-400/60 text-gold-300">🔍</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ابحث عن فيديو، قصة، أو لعبة..."
          className="min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-white/70"
        />
        <button className="btn-gold rounded-full px-6 py-2 text-lg font-extrabold">★ ابحث</button>
      </form>

      {/* اختصارات */}
      <div className="mx-auto mt-5 grid max-w-4xl grid-cols-2 gap-3 md:grid-cols-4">
        {quickFilters.map((f) => (
          <Link key={f.to} to={f.to} className="glass-gold flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-lg font-bold transition hover:border-gold-300">
            <span>{f.icon}</span>
            {f.label}
          </Link>
        ))}
      </div>

      {/* أحدث المحتوى */}
      <section className="mx-auto mt-10 max-w-5xl">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-3xl font-extrabold">
            أحدث المحتوى <span className="text-gold-400">★</span>
          </h2>
          <Link to="/videos" className="text-gold-200 hover:text-gold-300">
            عرض الكل ‹
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {latestContent.map((item) => (
            <ContentCard key={item.id} item={item} />
          ))}
        </div>
      </section>
    </>
  )
}
