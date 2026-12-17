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
import { getStoryTopic } from './data/stories'

// أقسام القصص ليها شكل صفحات مختلف عن الأرقام والحروف
function TopicRoute() {
  const { category, topic } = useParams()
  return getStoryTopic(category, topic) ? <StoriesPage /> : <TopicListPage />
}
function ItemRoute() {
  const { category, topic } = useParams()
  return getStoryTopic(category, topic) ? <StoryPage /> : <LessonPage />
}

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
        <Route path="stories" element={<Navigate to="/learn/islamic-stories/prophets" replace />} />
        <Route path="*" element={<ComingSoon />} />
      </Route>
    </Routes>
  )
}
