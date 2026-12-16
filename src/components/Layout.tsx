import { Outlet } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import StarryBackground from './StarryBackground'
import Header from './Header'
import BottomNav from './BottomNav'

export default function Layout() {
  return (
    // reducedMotion="user": لو الجهاز مفعّل "تقليل الحركة" الأنيميشن بيهدى تلقائيًا
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip pb-28">
        <StarryBackground />
        <Header />
        <main className="mx-auto w-[min(100%-1.5rem,72rem)]">
          <Outlet />
        </main>
        <BottomNav />
      </div>
    </MotionConfig>
  )
}
