import type { ReactNode } from 'react'
import { page } from './lib/prefetch'
import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import { useTopic } from './api/queries'
import { LoadError, PageLoading } from './components/QueryState'

// كل صفحة بتتحمّل لوحدها أول ما الطفل يفتحها (الرئيسية بس جاهزة على طول)
// كده أول فتحة للموقع أخف وأسرع بكتير
const LearnPage = page(() => import('./pages/LearnPage'))
const CategoryPage = page(() => import('./pages/CategoryPage'))
const TopicListPage = page(() => import('./pages/TopicListPage'))
const ComingSoon = page(() => import('./pages/ComingSoon'))
const StarsPage = page(() => import('./pages/StarsPage'))
const RoomPage = page(() => import('./pages/RoomPage'))
const CertificatePage = page(() => import('./pages/CertificatePage'))
const ParentsPage = page(() => import('./pages/ParentsPage'))
const InviteLanding = page(() => import('./pages/InviteLanding'))
const ParentInvite = page(() => import('./pages/parent/ParentInvite'))
const ActivitiesPage = page(() => import('./pages/ActivitiesPage'))
const LegalPage = page(() => import('./pages/LegalPage'))
const SupportPage = page(() => import('./pages/SupportPage'))
const WorksheetsPage = page(() => import('./pages/worksheets/WorksheetsPage'))
const WorksheetPage = page(() => import('./pages/worksheets/WorksheetPage'))
const AccountPage = page(() => import('./pages/AccountPage'))
const KidsPage = page(() => import('./pages/KidsPage'))
const ParentHome = page(() => import('./pages/parent/ParentHome'))
const ParentKids = page(() => import('./pages/parent/ParentKids'))
const ParentSettings = page(() => import('./pages/parent/ParentSettings'))
const ParentReports = page(() => import('./pages/parent/ParentReports'))
const SchoolHome = page(() => import('./pages/school/SchoolHome'))
const SchoolClasses = page(() => import('./pages/school/SchoolClasses'))
const SchoolStudents = page(() => import('./pages/school/SchoolStudents'))
const SchoolAssignments = page(() => import('./pages/school/SchoolAssignments'))
const SchoolReports = page(() => import('./pages/school/SchoolReports'))
const SearchPage = page(() => import('./pages/SearchPage'))
const LessonPage = page(() => import('./pages/LessonPage'))
const TracePage = page(() => import('./pages/activities/TracePage'))
const ChoosePage = page(() => import('./pages/activities/ChoosePage'))
const GamePage = page(() => import('./pages/activities/GamePage'))
const StoriesPage = page(() => import('./pages/StoriesPage'))
const StoryPage = page(() => import('./pages/StoryPage'))
const VocabPage = page(() => import('./pages/VocabPage'))
const ConceptsPage = page(() => import('./pages/ConceptsPage'))
const ConceptActivityPage = page(() => import('./pages/ConceptActivityPage'))
const LoginPage = page(() => import('./pages/auth/LoginPage'))
const RegisterPage = page(() => import('./pages/auth/RegisterPage'))
const ForgotPasswordPage = page(() => import('./pages/auth/ForgotPasswordPage'))
const ResetPasswordPage = page(() => import('./pages/auth/ResetPasswordPage'))
const PlansPage = page(() => import('./pages/billing/PlansPage'))
const CheckoutPage = page(() => import('./pages/billing/CheckoutPage'))
const FunHubPage = page(() => import('./pages/fun/FunHubPage'))
const SongsPage = page(() => import('./pages/fun/SongsPage'))
const CartoonsPage = page(() => import('./pages/fun/CartoonsPage'))
const CartoonPage = page(() => import('./pages/fun/CartoonPage'))
const GamesPage = page(() => import('./pages/fun/GamesPage'))
const FunGamePage = page(() => import('./pages/fun/GamePage'))

// أقسام القصص ليها شكل صفحات مختلف عن الأرقام والحروف
// شكل الصفحة بيتحدد من الموضوع في قاعدة البيانات (layout)
function ByLayout({ stories, items, concepts, vocab }: { stories: ReactNode; items: ReactNode; concepts: ReactNode; vocab: ReactNode }) {
  const { category, topic } = useParams()
  const t = useTopic(category, topic)
  if (t.isLoading) return <PageLoading />
  if (t.error) return <LoadError onRetry={() => t.refetch()} />
  const l = t.data?.layout
  return l === 'stories' ? stories : l === 'concepts' ? concepts : l === 'vocab' ? vocab : items
}
// صفحات الكلمات مالهاش صفحة لكل كلمة: نرجع لصفحة القسم
function UpToTopic() {
  const { category, topic } = useParams()
  return <Navigate to={`/learn/${category}/${topic}`} replace />
}
const TopicRoute = () => <ByLayout stories={<StoriesPage />} items={<TopicListPage />} concepts={<ConceptsPage />} vocab={<VocabPage />} />
const ItemRoute = () => <ByLayout stories={<StoryPage />} items={<LessonPage />} concepts={<ConceptActivityPage />} vocab={<UpToTopic />} />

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
        <Route path="fun/games" element={<GamesPage />} />
        <Route path="fun/games/:slug" element={<FunGamePage />} />
        <Route path="stars" element={<StarsPage />} />
        <Route path="room" element={<RoomPage />} />
        <Route path="certificate/:type/:id" element={<CertificatePage />} />
        <Route path="parents" element={<ParentsPage />} />
        <Route path="i/:code" element={<InviteLanding />} />
        <Route path="parent/invite" element={<ParentInvite />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="account" element={<AccountPage />} />
        <Route path="kids" element={<KidsPage />} />
        <Route path="parent" element={<ParentHome />} />
        <Route path="parent/kids" element={<ParentKids />} />
        <Route path="parent/settings" element={<ParentSettings />} />
        <Route path="parent/reports" element={<ParentReports />} />
        <Route path="parent/reports/:id" element={<ParentReports />} />
        <Route path="school" element={<SchoolHome />} />
        <Route path="school/classes" element={<SchoolClasses />} />
        <Route path="school/students" element={<SchoolStudents />} />
        <Route path="school/assignments" element={<SchoolAssignments />} />
        <Route path="school/reports" element={<SchoolReports />} />
        <Route path="school/reports/:id" element={<ParentReports />} />
        <Route path="school/settings" element={<ParentSettings />} />
        <Route path="activities" element={<ActivitiesPage />} />
        <Route path="terms" element={<LegalPage />} />
        <Route path="privacy" element={<LegalPage />} />
        <Route path="refund" element={<LegalPage />} />
        <Route path="support" element={<SupportPage />} />
        <Route path="worksheets" element={<WorksheetsPage />} />
        <Route path="worksheets/:slug" element={<WorksheetPage />} />
        <Route path="games" element={<Navigate to="/fun/games" replace />} />
        <Route path="videos" element={<Navigate to="/fun/cartoons" replace />} />
        <Route path="stories" element={<Navigate to="/learn/islamic-stories/prophets" replace />} />
        <Route path="*" element={<ComingSoon />} />
      </Route>
    </Routes>
  )
}
