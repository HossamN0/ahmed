import { Link } from 'react-router-dom'
import { m as motion } from 'motion/react'
import Tilt3D from './fx/Tilt3D'

// دايرة قسم ذهبية 3D: بتطلع وهي بتلف، بتطفو، والصورة بتطلع لبرا لما الماوس يقف عليها
export default function CategoryOrb({ to, title, image, index }: { to: string; title: string; image: string; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 90, rotateY: 180, scale: 0.4 }}
      whileInView={{ opacity: 1, y: 0, rotateY: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ type: 'spring', stiffness: 70, damping: 11, delay: 0.6 + index * 0.12 }}
      style={{ transformPerspective: 900 }}
    >
      <Link to={to} className="group block text-center">
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut', delay: index * 0.45 }}
        >
          <Tilt3D max={20} glare={false} className="mx-auto w-full max-w-[13rem]">
            <div
              style={{ transformStyle: 'preserve-3d' }}
              className="relative aspect-square rounded-full shadow-[0_0_40px_rgb(255_201_40/.45),0_22px_35px_-12px_rgb(0_0_0/.7)] transition-shadow duration-300 group-hover:shadow-[0_0_80px_rgb(255_201_40/.85),0_22px_35px_-12px_rgb(0_0_0/.7)]"
            >
              <div className="absolute inset-0 overflow-hidden rounded-full">
                <img loading="lazy" decoding="async" src={image} alt="" draggable={false} className="h-full w-full scale-[1.06] object-cover" />
              </div>
              {/* لمعة زجاجية */}
              <span className="pointer-events-none absolute top-[6%] left-[18%] h-[26%] w-[42%] -rotate-12 rounded-[50%] bg-gradient-to-b from-white/55 to-white/0" />
              {/* نسخة من الصورة بتطلع لقدام في 3D وقت الـ hover */}
              <img loading="lazy" decoding="async"
                src={image}
                alt=""
                aria-hidden
                draggable={false}
                style={{ transform: 'translateZ(60px)' }}
                className="pointer-events-none absolute inset-0 h-full w-full scale-[1.06] rounded-full object-cover opacity-0 transition duration-300 [mask-image:radial-gradient(circle,#000_45%,transparent_62%)] group-hover:opacity-100"
              />
            </div>
          </Tilt3D>
        </motion.div>

        <div className="glass-gold mx-auto -mt-3 grid min-h-[4.25rem] w-[92%] place-items-center rounded-3xl px-2 py-1.5 text-lg leading-snug font-extrabold transition duration-300 group-hover:-translate-y-1 group-hover:border-gold-300 group-hover:bg-night-700/70 sm:text-xl">
          {title}
        </div>
      </Link>
    </motion.div>
  )
}
