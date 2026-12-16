import type { ContentItem } from '../data/content'

export default function ContentCard({ item }: { item: ContentItem }) {
  return (
    <article className="glass-gold group cursor-pointer overflow-hidden rounded-3xl transition hover:-translate-y-1">
      <div className="relative aspect-[2.4/1] overflow-hidden">
        <img src={item.thumbnail} alt={item.title} className="h-full w-full object-cover transition group-hover:scale-105" />
        <span className="absolute inset-0 m-auto grid h-14 w-14 place-items-center rounded-full border-2 border-gold-300 bg-night-900/60 text-2xl text-gold-200">
          ▶
        </span>
        <span className="absolute bottom-2 right-2 rounded-full bg-white/90 px-2.5 text-sm font-bold text-night-900">{item.duration}</span>
      </div>
      <div className="p-3">
        <h3 className="text-xl font-extrabold">{item.title}</h3>
        <p className="text-sm text-white/70">{item.tags.join(' • ')}</p>
      </div>
    </article>
  )
}
