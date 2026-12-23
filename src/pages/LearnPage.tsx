import { m as motion } from 'motion/react'
import CategoryOrb from '../components/CategoryOrb'
import ContentCard from '../components/ContentCard'
import SectionHeader from '../components/SectionHeader'
import HeroTitle from '../components/fx/HeroTitle'
import Mascot from '../components/fx/Mascot'
import Reveal from '../components/fx/Reveal'
import { fadeUp } from '../components/fx/fadeUp'
import useScrollAway from '../components/fx/useScrollAway'
import Marked from '../components/Marked'
import { Async } from '../components/QueryState'
import { useCategories, useContent, useSiteBlock } from '../api/queries'

export default function LearnPage() {
  const hero = useScrollAway<HTMLElement>()
  const block = useSiteBlock('learn')
  const cats = useCategories()
  const featured = useContent('learn_featured')

  return (
    <Async {...block}>
      {(learn) => (
    <>
      {/* الهيرو */}
      <motion.section ref={hero.ref} style={hero.style} className="pt-10 text-center">
        <div dir="ltr" className="flex items-center justify-center gap-2">
          <HeroTitle text={learn.title} className="text-7xl sm:text-9xl" />
          <Mascot className="h-28 sm:h-44" />
        </div>
        <motion.p {...fadeUp(0.5)} className="text-4xl font-extrabold sm:text-6xl">
          <span className="text-gold-300/70">•••</span> <Marked text={learn.tagline} />{' '}
          <span className="text-gold-300/70">•••</span>
        </motion.p>
        <motion.p {...fadeUp(0.7)} className="mt-3 text-lg text-lilac sm:text-xl">
          ••• {learn.subtitle} •••
        </motion.p>
      </motion.section>

      {/* الأقسام */}
      <section className="mt-12 flex flex-wrap justify-center gap-y-8">
        {(cats.data ?? []).map((c, i) => (
          <div key={c.slug} className="w-1/2 px-2 sm:w-1/3 lg:w-1/5">
            <CategoryOrb to={`/learn/${c.slug}`} title={c.title} image={c.image} index={i} />
          </div>
        ))}
      </section>

      {/* دروس مختارة */}
      <section className="mx-auto mt-16 max-w-5xl">
        <SectionHeader title={learn.featured_title} moreTo={learn.featured_more} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(featured.data ?? []).map((item, i) => (
            <Reveal key={item.id} delay={i * 0.12} className="h-full">
              <ContentCard item={item} variant="lesson" />
            </Reveal>
          ))}
        </div>
      </section>
    </>
      )}
    </Async>
  )
}
