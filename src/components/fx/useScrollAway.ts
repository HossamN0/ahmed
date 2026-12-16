import { useRef } from 'react'
import { useScroll, useTransform } from 'motion/react'

// الجزء اللي فوق بيبعد لورا (يصغر ويختفي ويميل) وإنت بتنزل
export default function useScrollAway<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const style = {
    y: useTransform(scrollYProgress, [0, 1], [0, 220]),
    scale: useTransform(scrollYProgress, [0, 1], [1, 0.82]),
    opacity: useTransform(scrollYProgress, [0, 0.85], [1, 0]),
    rotateX: useTransform(scrollYProgress, [0, 1], [0, 18]),
    transformPerspective: 1200,
  }
  return { ref, style }
}
