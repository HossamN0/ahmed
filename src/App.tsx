import type { ReactNode } from 'react'
import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import LearnPage from './pages/LearnPage'
import CategoryPage from './pages/CategoryPage'
import TopicListPage from './pages/TopicListPage'
import ComingSoon from './pages/ComingSoon'
import LessonPage from './pages/LessonPage'
import TracePage from './pages/activities/TracePage'
import ChoosePage from './pages/activities/ChoosePage'
import GamePage from './pages/activities/GamePage'
import StoriesPage from './pages/StoriesPage'
import StoryPage from './pages/StoryPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'
import PlansPage from './pages/billing/PlansPage'
import CheckoutPage from './pages/billing/CheckoutPage'
import FunHubPage from './pages/fun/FunHubPage'
import SongsPage from './pages/fun/SongsPage'
import CartoonsPage from './pages/fun/CartoonsPage'
import CartoonPage from './pages/fun/CartoonPage'
import { useTopic } from './api/queries'
import { LoadError, PageLoading } from './components/QueryState'

// أقسام القصص ليها شكل صفحات مختلف عن الأرقام والحروف
// شكل الصفحة بيتحدد من الموضوع في قاعدة البيانات (layout)
function ByLayout({ stories, items }: { stories: ReactNode; items: ReactNode }) {
  const { category, topic } = useParams()
  const t = useTopic(category, topic)
  if (t.isLoading) return <PageLoading />
  if (t.error) return <LoadError onRetry={() => t.refetch()} />
  return t.data?.layout === 'stories' ? stories : items
}
const TopicRoute = () => <ByLayout stories={<StoriesPage />} items={<TopicListPage />} />
const ItemRoute = () => <ByLayout stories={<StoryPage />} items={<LessonPage />} />

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="learn" element={<LearnPage />} />
        <Route path="learn/:category" element={<CategoryPage />} />
        <Route path="learn/:category/:topic" element={<TopicRoute />} />
        <Route path="learn/:category/:topic/:item" element={<ItemRoute />} />
        <Route path="learn/:category/:topic/:item/trace" element={<TracePage />} />
        <Route path="learn/:category/:topic/:item/choose" element={<ChoosePage />} />
        <Route path="learn/:category/:topic/:item/game" element={<GamePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
        <Route path="subscribe" element={<PlansPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="fun" element={<FunHubPage />} />
        <Route path="fun/songs" element={<SongsPage />} />
        <Route path="fun/cartoons" element={<CartoonsPage />} />
        <Route path="fun/cartoons/:slug" element={<CartoonPage />} />
        <Route path="games" element={<Navigate to="/fun/games" replace />} />
        <Route path="videos" element={<Navigate to="/fun/cartoons" replace />} />
        <Route path="stories" element={<Navigate to="/learn/islamic-stories/prophets" replace />} />
        <Route path="*" element={<ComingSoon />} />
      </Route>
    </Routes>
  )
}
