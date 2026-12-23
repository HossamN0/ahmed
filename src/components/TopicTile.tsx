import { Link } from 'react-router-dom'
import { m as motion } from 'motion/react'
import Tilt3D from './fx/Tilt3D'

// مربع موضوع جوه القسم: شكل كبسولة ذهبية (pill) أو دايرة (circle)
export default function TopicTile({
  to,
  title,
  image,
  shape,
  index,
  deepLabel = false,
}: {
  to: string
  title: string
  image: string
  shape: 'pill' | 'circle'
  index: number
  // الدواير الكبيرة: الاسم بيغطي جزء أكبر من تحت الدايرة (زي التصميم)
  deepLabel?: boolean
}) {
  const pill = shape === 'pill'
  return (
    <motion.div
      initial={{ opacity: 0, y: 70, rotateX: -60, scale: 0.6 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ type: 'spring', stiffness: 80, damping: 11, delay: 0.3 + index * 0.08 }}
      style={{ transformPerspective: 900 }}
    >
      <Link to={to} className="group block text-center">
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut', delay: (index % 4) * 0.5 }}
        >
          <Tilt3D max={pill ? 12 : 20} glare={false} className={pill ? '' : 'mx-auto w-full max-w-[15rem]'}>
            <div
              style={{ transformStyle: 'preserve-3d' }}
              className={`relative overflow-hidden shadow-[0_0_35px_rgb(255_201_40/.4),0_20px_30px_-12px_rgb(0_0_0/.7)] transition duration-300 group-hover:shadow-[0_0_70px_rgb(255_201_40/.85),0_20px_30px_-12px_rgb(0_0_0/.7)] ${
                pill ? 'aspect-[2.25/1] rounded-[45%/50%]' : 'aspect-square rounded-full'
              }`}
            >
              <img loading="lazy" decoding="async"
                src={image}
                alt=""
                draggable={false}
                className={`h-full w-full object-cover transition duration-500 group-hover:scale-110 ${pill ? 'scale-[1.04]' : 'scale-[1.06]'}`}
              />
              <span className="pointer-events-none absolute top-[6%] left-[16%] h-[24%] w-[40%] -rotate-6 rounded-[50%] bg-gradient-to-b from-white/50 to-white/0" />
            </div>
          </Tilt3D>
        </motion.div>
        <div
          className={`glass-gold relative mx-auto grid w-[90%] place-items-center rounded-full bg-night-900/90 px-2 py-1.5 leading-snug font-extrabold transition duration-300 group-hover:-translate-y-1 group-hover:border-gold-300 group-hover:text-gold-200 ${
            pill ? '-mt-5 text-lg sm:text-2xl' : `${deepLabel ? '-mt-[18%]' : '-mt-[12%]'} min-h-[3.25rem] rounded-3xl text-base sm:text-lg`
          }`}
        >
          {title}
        </div>
      </Link>
    </motion.div>
  )
}
