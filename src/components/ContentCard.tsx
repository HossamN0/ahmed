import { Link } from 'react-router-dom'
import type { ContentItem } from '../api/types'
import Tilt3D from './fx/Tilt3D'

// variant="lesson": شكل كروت الدروس (العنوان في النص، والمدة بساعة على الشمال)
export default function ContentCard({ item, variant = 'default' }: { item: ContentItem; variant?: 'default' | 'lesson' }) {
  const lesson = variant === 'lesson'
  const card = (
      <article className="glass-gold group h-full cursor-pointer overflow-hidden rounded-3xl transition-shadow hover:shadow-[0_20px_50px_-10px_rgb(255_201_40/.45)]">
        <div className={`relative ${lesson ? 'aspect-[1.68/1]' : 'aspect-[2.4/1]'} overflow-hidden`}>
          <img loading="lazy" decoding="async" src={item.thumbnail} alt={item.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
          <span
            style={{ transform: 'translateZ(50px)' }}
            className="absolute inset-0 m-auto grid h-14 w-14 place-items-center rounded-full border-2 border-gold-300 bg-night-900/60 text-2xl text-gold-200 transition group-hover:scale-125 group-hover:bg-gold-400 group-hover:text-night-900"
          >
            ▶
          </span>
          {lesson ? (
            // مقاسه نسبة من الصورة عشان يغطي أي مدة مرسومة في الصورة المؤقتة
            <span className="absolute bottom-[1.5%] left-[1.5%] flex h-[19%] w-[30%] items-center justify-center gap-1 rounded-full border border-gold-300/60 bg-night-900 text-sm font-bold sm:text-base">
              {item.duration} <span aria-hidden>🕒</span>
            </span>
          ) : (
            <span className="absolute right-2 bottom-2 rounded-full bg-white/90 px-2.5 text-sm font-bold text-night-900">{item.duration}</span>
          )}
        </div>
        <div className={`p-3 ${lesson ? 'text-center' : ''}`} style={{ transform: 'translateZ(30px)' }}>
          <h3 className="text-xl font-extrabold">{item.title}</h3>
          <p className="text-sm text-white/70">{item.tags.join(' • ')}</p>
        </div>
      </article>
  )
  return <Tilt3D className="h-full">{item.to ? <Link to={item.to} className="block h-full">{card}</Link> : card}</Tilt3D>
}
