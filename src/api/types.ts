// أشكال البيانات اللي الصفحات بتستخدمها (بتتبني من جداول Supabase في api/queries.ts)

export type ContentItem = {
  id: string
  title: string
  tags: string[]
  duration: string
  thumbnail: string
  to?: string
}

export type Topic = { slug: string; title: string; image: string; layout: 'items' | 'stories' | null }

export type Lesson = {
  id: string
  title: string
  thumbnail: string
  meta: string[]
  duration?: string
  access?: 'free' | 'locked'
  stars?: number
  thumbHasUi?: boolean
  to?: string
}

export type PathStep = { label: string; state: 'done' | 'current' | 'locked' | 'todo' }
export type LearningPathData = { title: string; subtitle: string; steps: PathStep[]; stars?: string; rewardImage: string }

export type CategorySummary = { slug: string; title: string; image: string }

export type Category = {
  slug: string
  title: string
  tagline?: { en: string }
  headline?: string
  subtitle: string
  decor: string[]
  topicShape: 'pill' | 'circle'
  topics: Topic[]
  lessons: Lesson[]
  lessonsLayout: 'three' | 'two'
  path?: LearningPathData
}

export type Example = { word: string; emoji: string; count: number }

export type ListItem = {
  slug: string
  char: string
  name: string
  say: string
  example?: Example
  examples: Example[]
  image?: string
  featuredTitle: string
  featuredDesc: string
  lessonTitle: string
  lessonSubtitle: string
}

export type TopicList = {
  category: string
  topic: string
  title: string
  subtitle: string
  tagline?: { colored: string; rest: string }
  decor: string[]
  kind: 'numbers' | 'letters'
  lang: 'ar-SA' | 'en-US'
  dir: 'rtl' | 'ltr'
  items: ListItem[]
  meta: string
  chooseTitle: string
}

export type CountNoun = { one: string; two: string; many: string; emoji: string }

export type Story = {
  slug: string
  title: string
  subtitle?: string // رضي الله عنه
  group?: string // للفلتر المخصّص (الصحابة / الصحابيات)
  image: string
  imageWide: string
  coloringImage?: string
  ages: [number, number]
  minutes: number
  free: boolean
  summary: string
  value: string
  question: { q: string; options: string[]; answer: number }
  activity: { title: string; lines: string[] }
}

export type StoryFilter = { id: string; label: string; icon: string }
export type StoryTopic = {
  category: string
  topic: string
  title: string
  subtitle: string
  decor: string[]
  searchPlaceholder: string
  view: 'grid' | 'journey' // journey = كروت على طريق مرقّم (السيرة والصحابة)
  filters: StoryFilter[] | null // null = فلتر السن
  stories: Story[]
}

export type SiteBlocks = {
  home: {
    title: string
    tagline: string
    subtitle: string
    search_placeholder: string
    latest_title: string
    quick_links: { to: string; label: string; icon: string }[]
  }
  learn: { title: string; tagline: string; subtitle: string; featured_title: string }
  fun: { title: string; tagline: string; subtitle: string; featured_title: string; see_all: string }
  subscribe: {
    plans: { title: string; subtitle: string }
    checkout: { title: string; subtitle: string }
    features: { label: string; icon: string }[]
    methods: { key: string; label: string; desc: string; icon: string }[]
    cta: string
    cancel_note: string
    secure_note: string
    charge_note: string
  }
  auth: Record<'login' | 'register' | 'forgot' | 'reset', { title: string; subtitle: string }> & {
    badges: { icon: string; label: string; color: string }[]
  }
}

export type Plan = {
  slug: string
  title: string
  fullTitle: string
  price: number
  currency: string
  period: 'month' | 'year'
  periodLabel: string
  icon: string
  note: string | null
  equivalent: string | null
  badge: string | null
  tagline: string | null
  highlighted: boolean
  trialDays: number
}

export type FunSection = {
  slug: string
  title: string
  subtitle: string
  image: string
  searchPlaceholder: string | null
  promo: { title: string; subtitle: string } | null
}
export type FunCategory = { slug: string; title: string; image?: string; icon: string | null }
export type FunItem = {
  id: string
  section: string
  slug: string
  category: string
  title: string
  subtitle: string | null
  artist: string | null
  image: string
  seconds: number
  ageMin: number
  ageMax: number
  free: boolean
  rating: number | null
  badge: string | null
}
export type FunHub = { sections: FunSection[]; featured: FunItem[] }
export type FunSectionData = { section: FunSection; categories: FunCategory[]; items: FunItem[] }
export type Lyric = { t: number; line: string }
export type FunEpisode = { number: number; title: string }
export type FunItemData = { item: FunItem; section: FunSection; episodes: FunEpisode[]; related: FunItem[] }
