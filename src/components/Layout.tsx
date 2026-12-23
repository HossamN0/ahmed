import { Suspense, useEffect } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import { MotionConfig, m as motion } from 'motion/react'
import StarryBackground from './StarryBackground'
import Header from './Header'
import BottomNav from './BottomNav'
import RefToast from './share/RefToast'
import { OfflineBar } from './pwa/AppChrome'
import { useSeo } from '../lib/seo'
import MagicTrail from './fx/MagicTrail'
import { PageLoading } from './QueryState'
import ChildGate from './kids/ChildGate'
import ScreenGuard from './kids/ScreenGuard'

export default function Layout() {
  const { pathname } = useLocation()
  const outlet = useOutlet()
  useSeo()

  // كل صفحة جديدة تفتح من فوق
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    // reducedMotion="user": لو الجهاز مفعّل "تقليل الحركة" الأنيميشن بيهدى تلقائيًا
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip pb-28">
        <StarryBackground />
        <Header />
        {/* انتقال بين الصفحات: الصفحة الجديدة بتدخل من العمق */}
        <motion.main
          key={pathname}
          initial={{ opacity: 0, scale: 0.96, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="mx-auto w-[min(100%-1.5rem,72rem)]"
        >
          <Suspense fallback={<PageLoading />}>
            <ChildGate>
              <ScreenGuard>{outlet}</ScreenGuard>
            </ChildGate>
          </Suspense>
        </motion.main>
        <BottomNav />
        <RefToast />
        <OfflineBar />
        <MagicTrail />
      </div>
    </MotionConfig>
  )
}
