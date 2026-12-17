import { useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import LearningPath from '../components/LearningPath'
import LessonCard from '../components/LessonCard'
import SectionHeader from '../components/SectionHeader'
import TopicTile from '../components/TopicTile'
import PageHero from '../components/PageHero'
import Reveal from '../components/fx/Reveal'
import { fadeUp } from '../components/fx/fadeUp'
import { Async } from '../components/QueryState'
import { useCategory } from '../api/queries'
import type { Category } from '../api/types'

const ENGLISH_COLORS = ['#ffd95c', '#ffd95c', '#4cc3ff', '#5be37a', '#ff8ad8', '#c48bff', '#ff9b3d']

export default function CategoryPage() {
  const { category: slug } = useParams()
  const q = useCategory(slug)
  return <Async {...q}>{(cat) => <CategoryView cat={cat} />}</Async>
}

function CategoryView({ cat }: { cat: Category }) {
  const circles = cat.topicShape === 'circle'
  const many = cat.topics.length > 6

  return (
    <>
      <PageHero title={cat.title} decor={cat.decor} subtitle={cat.subtitle}>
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
      </PageHero>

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
