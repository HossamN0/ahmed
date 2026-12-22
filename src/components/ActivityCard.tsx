import { Link } from 'react-router-dom'
import Tilt3D from './fx/Tilt3D'
import Art from './Art'
import type { TopicActivity } from '../api/types'
import { pop } from '../lib/sound'

// كارت درس تفاعلي: صورة/رسمة + زرار تشغيل + النجوم
export default function ActivityCard({ a, to, stars, locked, meta }: { a: TopicActivity; to: string; stars: number; locked: boolean; meta?: string }) {
  return (
    <Tilt3D className="h-full">
      <Link
        to={to}
        onClick={() => pop()}
        data-activity={a.slug}
        className="glass-gold group relative flex h-full flex-col overflow-hidden rounded-3xl transition-shadow hover:shadow-[0_0_30px_rgb(255_201_40/.45)]"
      >
        <div className="relative">
          <Art image={a.image} art={a.art} ratio="aspect-[2/1]" index={a.id} className="transition-transform duration-500 group-hover:scale-110" />
          <span className="btn-gold absolute bottom-2 left-1/2 grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full text-xl shadow-[0_0_20px_rgb(255_201_40/.7)] transition-transform group-hover:scale-125">
            {locked ? '🔒' : '▶'}
          </span>
          {a.free && !stars && <span className="absolute top-2 right-2 rounded-full bg-green-500 px-2 text-xs font-bold">مجاني</span>}
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-1 p-3 text-center">
          {meta && <p className="text-sm font-bold text-lilac">{meta}</p>}
          <p className="text-lg font-extrabold sm:text-xl">{a.title}</p>
          <p className="text-lg tracking-widest" aria-label={`${stars} نجوم`}>
            {[1, 2, 3].map((n) => (
              <span key={n} className={n <= stars ? 'text-gold-300 drop-shadow-[0_0_6px_#ffc928]' : 'text-white/25'}>
                ★
              </span>
            ))}
          </p>
        </div>
      </Link>
    </Tilt3D>
  )
}
