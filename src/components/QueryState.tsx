import type { ReactNode } from 'react'
import { m as motion } from 'motion/react'
import ComingSoon from '../pages/ComingSoon'

// فانوس بيتمرجح لحد ما البيانات توصل
export function PageLoading({ label = 'بنجهّز الصفحة…' }: { label?: string }) {
  return (
    <div role="status" className="grid min-h-[55vh] place-items-center text-center">
      <div>
        <motion.img
          src="/img/mascot.webp"
          alt=""
          className="mascot-img mx-auto h-28"
          animate={{ rotate: [-12, 12, -12], y: [0, -10, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        />
        <p className="mt-3 text-lg font-bold text-gold-200">{label}</p>
        <div className="mt-2 flex justify-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="h-2.5 w-2.5 rounded-full bg-gold-400"
              animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.2, 0.8] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="grid min-h-[55vh] place-items-center text-center">
      <div>
        <img src="/img/mascot.webp" alt="" className="mascot-img mx-auto h-28 opacity-70 grayscale-[40%]" />
        <p className="mt-3 text-2xl font-extrabold">النور قطع شوية! 🕯️</p>
        <p className="mt-1 text-lilac">مقدرناش نجيب البيانات، اتأكد من النت وجرّب تاني</p>
        <button onClick={onRetry} className="btn-gold mt-4 rounded-full px-8 py-2.5 text-lg font-extrabold">
          ↻ جرّب تاني
        </button>
      </div>
    </div>
  )
}

// بيعرض التحميل / الخطأ / "قريبًا" قبل ما يعرض الصفحة
export function Async<T>({
  data,
  isLoading,
  error,
  refetch,
  children,
}: {
  data: T | null | undefined
  isLoading: boolean
  error: unknown
  refetch: () => void
  children: (data: T) => ReactNode
}) {
  if (isLoading) return <PageLoading />
  if (error) return <LoadError onRetry={refetch} />
  if (!data) return <ComingSoon />
  return <>{children(data)}</>
}
