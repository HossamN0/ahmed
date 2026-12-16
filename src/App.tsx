import { Route, Routes } from 'react-router-dom'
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

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="learn" element={<LearnPage />} />
        <Route path="learn/:category" element={<CategoryPage />} />
        <Route path="learn/:category/:topic" element={<TopicListPage />} />
        <Route path="learn/:category/:topic/:item" element={<LessonPage />} />
        <Route path="learn/:category/:topic/:item/trace" element={<TracePage />} />
        <Route path="learn/:category/:topic/:item/choose" element={<ChoosePage />} />
        <Route path="learn/:category/:topic/:item/game" element={<GamePage />} />
        <Route path="*" element={<ComingSoon />} />
      </Route>
    </Routes>
  )
}
