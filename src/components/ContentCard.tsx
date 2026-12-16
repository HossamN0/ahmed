import type { ContentItem } from '../data/content'
import Tilt3D from './fx/Tilt3D'

export default function ContentCard({ item }: { item: ContentItem }) {
  return (
    <Tilt3D className="h-full">
      <article className="glass-gold group h-full cursor-pointer overflow-hidden rounded-3xl transition-shadow hover:shadow-[0_20px_50px_-10px_rgb(255_201_40/.45)]">
        <div className="relative aspect-[2.4/1] overflow-hidden">
          <img src={item.thumbnail} alt={item.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
          <span
            style={{ transform: 'translateZ(50px)' }}
            className="absolute inset-0 m-auto grid h-14 w-14 place-items-center rounded-full border-2 border-gold-300 bg-night-900/60 text-2xl text-gold-200 transition group-hover:scale-125 group-hover:bg-gold-400 group-hover:text-night-900"
          >
            ▶
          </span>
          <span className="absolute right-2 bottom-2 rounded-full bg-white/90 px-2.5 text-sm font-bold text-night-900">{item.duration}</span>
        </div>
        <div className="p-3" style={{ transform: 'translateZ(30px)' }}>
          <h3 className="text-xl font-extrabold">{item.title}</h3>
          <p className="text-sm text-white/70">{item.tags.join(' • ')}</p>
        </div>
      </article>
    </Tilt3D>
  )
}
