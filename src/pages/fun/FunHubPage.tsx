import { useNavigate } from 'react-router-dom'
import { m as motion } from 'motion/react'
import PageHero from '../../components/PageHero'
import CategoryOrb from '../../components/CategoryOrb'
import SectionHeader from '../../components/SectionHeader'
import Marked from '../../components/Marked'
import FunCard from '../../components/fun/FunCard'
import { fadeUp } from '../../components/fx/fadeUp'
import { Async } from '../../components/QueryState'
import { useFunHub, useSiteBlock } from '../../api/queries'
import type { FunHub, SiteBlocks } from '../../api/types'
import { funItemLink } from '../../lib/storyFormat'
import { canWatch, useSubscription } from '../../lib/access'

const decor = ['★', '☾', '✦', '♪', '★']

export default function FunHubPage() {
  const block = useSiteBlock('fun')
  const hub = useFunHub()
  const data = block.data && hub.data ? { block: block.data, hub: hub.data } : undefined
  return (
    <Async data={data} isLoading={block.isLoading || hub.isLoading} error={block.error ?? hub.error} refetch={() => (block.refetch(), hub.refetch())}>
      {(d) => <FunHubView {...d} />}
    </Async>
  )
}

function FunHubView({ block, hub }: { block: SiteBlocks['fun']; hub: FunHub }) {
  const navigate = useNavigate()
  const { subscribed } = useSubscription()
  const sectionTitle = (slug: string) => hub.sections.find((s) => s.slug === slug)?.title
  return (
    <div className="pb-6">
      <PageHero title={block.title} decor={decor} subtitle={block.subtitle}>
        <motion.p {...fadeUp(0.5)} className="mt-1 text-4xl font-extrabold sm:text-6xl">
          <Marked text={block.tagline} />
        </motion.p>
      </PageHero>

      <div className="mx-auto mt-10 grid max-w-3xl grid-cols-3 gap-3 sm:gap-8">
        {hub.sections.map((s, i) => (
          <CategoryOrb key={s.slug} to={`/fun/${s.slug}`} title={s.title} image={s.image} index={i} />
        ))}
      </div>

      {hub.featured.length > 0 && (
        <section className="mt-14">
          <SectionHeader title={block.featured_title} moreTo={`/fun/${hub.sections[0]?.slug}`} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {hub.featured.map((it, i) => (
              <FunCard
                key={it.id}
                item={it}
                index={i}
                locked={!canWatch(it, subscribed)}
                onClick={() => navigate(funItemLink(it))}
                meta={
                  <span className="text-base text-lilac">
                    {sectionTitle(it.section)} • {it.badge ?? (it.free ? 'مجاني' : 'للمشتركين')}
                  </span>
                }
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
