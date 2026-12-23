import { Link } from 'react-router-dom'
import { m as motion } from 'motion/react'

// الأزرار اللي بتظهر بعد ما النشاط يخلص
export default function ActivityDone({ base, onAgain }: { base: string; onAgain: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="mt-6 flex flex-wrap justify-center gap-4">
      <motion.button whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.92 }} onClick={onAgain} className="glass-gold rounded-full px-6 py-3 text-xl font-extrabold">
        ↻ العب من جديد
      </motion.button>
      <motion.div whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.92 }}>
        <Link to={base} className="btn-gold block rounded-full px-8 py-3 text-xl font-extrabold">
          ارجع للدرس ←
        </Link>
      </motion.div>
    </motion.div>
  )
}
