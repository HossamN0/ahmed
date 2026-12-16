import { Outlet } from 'react-router-dom'
import StarryBackground from './StarryBackground'
import Header from './Header'
import BottomNav from './BottomNav'

export default function Layout() {
  return (
    <div className="relative min-h-screen pb-28">
      <StarryBackground />
      <Header />
      <main className="mx-auto w-[min(100%-1.5rem,72rem)]">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
