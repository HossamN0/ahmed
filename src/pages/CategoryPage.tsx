import { useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import LearningPath from '../components/LearningPath'
import LessonCard from '../components/LessonCard'
import SectionHeader from '../components/SectionHeader'
import TopicTile from '../components/TopicTile'
import HeroTitle from '../components/fx/HeroTitle'
import Mascot from '../components/fx/Mascot'
import Reveal from '../components/fx/Reveal'
import { fadeUp } from '../components/fx/fadeUp'
import useScrollAway from '../components/fx/useScrollAway'
import { getCategory } from '../data/categories'
import ComingSoon from './ComingSoon'

const decorColors = ['text-sky-400', 'text-rose-400', 'text-green-400', 'text-gold-300', 'text-teal-300', 'text-red-400', 'text-violet-300']
// أماكن الرموز حوالين العنوان (نسبة من عرض/طول الجزء اللي فوق)
const decorSpots = [
  { top: '16%', left: '12%' },
  { top: '12%', left: '80%' },
  { top: '55%', left: '6%' },
  { top: '60%', left: '90%' },
  { top: '78%', left: '22%' },
  { top: '30%', left: '94%' },
  { top: '82%', left: '72%' },
]

const ENGLISH_COLORS = ['#ffd95c', '#ffd95c', '#4cc3ff', '#5be37a', '#ff8ad8', '#c48bff', '#ff9b3d']

export default function CategoryPage() {
  const { category: slug } = useParams()
  const cat = getCategory(slug)
  const hero = useScrollAway<HTMLElement>()
  if (!cat) return <ComingSoon />

  const circles = cat.topicShape === 'circle'
  const many = cat.topics.length > 6

  return (
    <>
      {/* الهيرو */}
      <motion.section ref={hero.ref} style={hero.style} className="relative pt-10 text-center">
        {cat.decor.map((d, i) => (
          <motion.span
            key={i}
            aria-hidden
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1, y: [0, -16, 0], rotate: [0, i % 2 ? 12 : -12, 0] }}
            transition={{
              opacity: { delay: 0.8 + i * 0.1 },
              scale: { type: 'spring', delay: 0.8 + i * 0.1 },
              y: { duration: 3 + i * 0.4, repeat: Infinity, ease: 'easeInOut' },
              rotate: { duration: 4 + i * 0.3, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={decorSpots[i % decorSpots.length]}
            className={`pointer-events-none absolute text-3xl font-extrabold drop-shadow-[0_4px_0_rgb(0_0_0/.35)] sm:text-5xl ${decorColors[i % decorColors.length]}`}
          >
            {d}
          </motion.span>
        ))}

        <div className="flex items-center justify-center gap-2">
          <HeroTitle text={cat.title} className="max-w-[14ch] text-5xl sm:text-7xl lg:text-8xl" />
          <Mascot className="h-24 shrink-0 sm:h-40" />
        </div>

        {cat.tagline && (
          <motion.p {...fadeUp(0.5)} dir="ltr" className="mt-1 text-4xl font-extrabold sm:text-6xl">
            <span className="text-gold-100">Let’s Learn </span>
            {cat.tagline.en.split('').map((ch, i) => (
              <motion.span
                key={i}
                className="inline-block"
                style={{ color: ENGLISH_COLORS[i % ENGLISH_COLORS.length] }}
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.1, repeatDelay: 1.5 }}
              >
                {ch}
              </motion.span>
            ))}
          </motion.p>
        )}
        {cat.headline && (
          <motion.p {...fadeUp(0.5)} className="mt-1 text-3xl font-extrabold sm:text-5xl">
            <span className="text-gold-300/70">••• </span>
            {cat.headline}
            <span className="text-gold-300/70"> •••</span>
          </motion.p>
        )}
        <motion.p {...fadeUp(0.7)} className="mt-3 text-lg text-lilac sm:text-xl">
          ••• {cat.subtitle} •••
        </motion.p>
      </motion.section>

      {/* المواضيع */}
      <section className={`mx-auto mt-10 flex flex-wrap justify-center gap-y-6 ${circles ? '' : 'max-w-5xl'}`}>
        {cat.topics.map((t, i) => (
          <div
            key={t.slug}
            className={`px-2 ${
              circles ? (many ? 'w-1/2 sm:w-1/3 lg:w-1/4' : 'w-1/2 sm:w-1/3 lg:w-1/6') : 'w-1/2 lg:w-1/3'
            }`}
          >
            <TopicTile to={`/learn/${cat.slug}/${t.slug}`} title={t.title} image={t.image} shape={cat.topicShape} index={i} deepLabel={many} />
          </div>
        ))}
      </section>

      {/* دروس مختارة */}
      {cat.lessons.length > 0 && (
        <section className="mx-auto mt-14 max-w-5xl">
          <SectionHeader title="دروس مختارة لك" moreTo={`/learn/${cat.slug}/lessons`} />
          <div className={`grid gap-5 sm:grid-cols-2 ${cat.lessonsLayout === 'two' ? '' : 'lg:grid-cols-3'}`}>
            {cat.lessons.map((l, i) => (
              <Reveal key={l.id} delay={i * 0.1} className="h-full">
                <LessonCard lesson={l} wide={cat.lessonsLayout === 'two'} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {cat.path && <LearningPath path={cat.path} />}
    </>
  )
}
