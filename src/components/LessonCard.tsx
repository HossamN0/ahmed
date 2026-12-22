import { Link } from 'react-router-dom'
import type { Lesson } from '../api/types'
import Tilt3D from './fx/Tilt3D'

function Stars({ n }: { n: number }) {
  return (
    <div className="mt-1 flex justify-center gap-0.5 text-lg" aria-label={`${n} من ٣ نجوم`}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={i < n ? 'text-gold-400 drop-shadow-[0_0_6px_#ffc928]' : 'text-white/25'}>
          ★
        </span>
      ))}
    </div>
  )
}

export default function LessonCard({ lesson, wide = false }: { lesson: Lesson; wide?: boolean }) {
  const ui = !lesson.thumbHasUi
  return (
    <Tilt3D className="h-full" max={wide ? 8 : 12}>
      <article className="glass-gold group relative h-full overflow-hidden rounded-3xl transition-shadow hover:shadow-[0_20px_50px_-10px_rgb(255_201_40/.45)]">
        <div className="relative overflow-hidden">
          <img loading="lazy" decoding="async" src={lesson.thumbnail} alt={lesson.title} className="block w-full transition duration-500 group-hover:scale-105" />
          {/* لمعة بتعدّي على الصورة وقت الـ hover */}
          <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />
          {ui && (
            <>
              <span className="absolute inset-0 m-auto grid h-14 w-14 place-items-center rounded-full border-2 border-gold-300 bg-gold-400 text-2xl text-night-900 transition group-hover:scale-125">▶</span>
              {lesson.access && (
                <span
                  className={`absolute top-2 right-2 rounded-full px-3 py-0.5 text-sm font-bold ${
                    lesson.access === 'free' ? 'bg-green-600' : 'bg-night-900/90'
                  }`}
                >
                  {lesson.access === 'free' ? 'مجاني' : '🔒 مقفل'}
                </span>
              )}
              {lesson.duration && !wide && (
                <span className="absolute bottom-2 left-2 rounded-full bg-night-900/85 px-2.5 text-sm font-bold">🕒 {lesson.duration}</span>
              )}
            </>
          )}
        </div>
        <div className="p-3 text-center" style={{ transform: 'translateZ(30px)' }}>
          <h3 className="text-xl font-extrabold sm:text-2xl">{lesson.title}</h3>
          {wide ? (
            <div className="mt-2 flex justify-center gap-3 text-sm">
              {lesson.meta.map((m) => (
                <span key={m} className="rounded-full border border-gold-400/50 px-3 py-0.5">🧒 {m}</span>
              ))}
              {lesson.duration && <span className="rounded-full border border-gold-400/50 px-3 py-0.5">🕒 {lesson.duration}</span>}
            </div>
          ) : (
            lesson.meta.length > 0 && <p className="text-sm text-white/70">{lesson.meta.join(' • ')}</p>
          )}
          {lesson.stars !== undefined && <Stars n={lesson.stars} />}
        </div>
        {/* الكارت كله بيفتح الدرس */}
        {lesson.to && (
          <Link to={lesson.to} className="absolute inset-0 z-10 rounded-3xl" data-lesson={lesson.id}>
            <span className="sr-only">{lesson.title}</span>
          </Link>
        )}
      </article>
    </Tilt3D>
  )
}
