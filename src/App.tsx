import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import LearnPage from './pages/LearnPage'
import CategoryPage from './pages/CategoryPage'
import TopicListPage from './pages/TopicListPage'
import ComingSoon from './pages/ComingSoon'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="learn" element={<LearnPage />} />
        <Route path="learn/:category" element={<CategoryPage />} />
        <Route path="learn/:category/:topic" element={<TopicListPage />} />
        <Route path="*" element={<ComingSoon />} />
      </Route>
    </Routes>
  )
}
