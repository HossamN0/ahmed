// كل قراءة البيانات من Supabase — الصفحات بتستخدم الـ hooks دي بس
import { useQuery } from '@tanstack/react-query'
import { buildLesson } from '../lib/lessonLogic'
import { mediaUrl, supabase } from '../lib/supabase'
import type { Database } from '../lib/database.types'
import type {
  SearchHit,
  ActivityEntry,
  LegalPage,
  Category,
  CategorySummary,
  ConceptTopic,
  VocabTopic,
  QuizConfig,
  ContentItem,
  CountNoun,
  Example,
  LearningPathData,
  ListItem,
  Plan,
  FunCategory,
  FunEpisode,
  FunItemData,
  FunHub,
  FunItem,
  FunSection,
  FunSectionData,
  Lyric,
  SiteBlocks,
  Story,
  StoryLabels,
  StoryTopic,
  Topic,
  TopicList,
} from './types'

type Row<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']

// بيرمي الخطأ علشان react-query يعرضه ويحاول تاني
type Res = { data: unknown; error: { message: string } | null }
function must<R extends Res>(r: R): Extract<R, { error: null }>['data'] {
  if (r.error) throw new Error(r.error.message)
  return r.data as Extract<R, { error: null }>['data']
}

// ───────────── التحويل من صفوف الجداول لأشكال الصفحات ─────────────

const toContent = (r: Row<'content_items'>): ContentItem => ({
  id: r.id,
  title: r.title,
  tags: r.tags,
  duration: r.duration ?? '',
  thumbnail: mediaUrl(r.thumbnail)!,
  to: r.link ?? undefined,
})

const toTopic = (r: Pick<Row<'topics'>, 'slug' | 'title' | 'image' | 'layout'>): Topic => ({
  slug: r.slug,
  title: r.title,
  image: mediaUrl(r.image)!,
  layout: (r.layout as Topic['layout']) ?? null,
})

type PathJson = Omit<LearningPathData, 'rewardImage'> & { reward_image: string }

const toItem = (r: Row<'topic_items'>): ListItem => {
  const examples = (r.examples as Example[]) ?? []
  return {
    slug: r.slug,
    char: r.char,
    name: r.name,
    say: r.say,
    examples,
    example: examples[0],
    image: mediaUrl(r.image),
    featuredTitle: r.featured_title,
    featuredDesc: r.featured_desc,
    lessonTitle: r.lesson_title,
    lessonSubtitle: r.lesson_subtitle,
  }
}

const toStory = (r: Row<'stories'>): Story => ({
  slug: r.slug,
  title: r.title,
  subtitle: r.subtitle ?? undefined,
  group: r.grp ?? undefined,
  image: mediaUrl(r.image)!,
  imageWide: mediaUrl(r.image_wide)!,
  coloringImage: mediaUrl(r.coloring_image),
  ages: [r.age_min, r.age_max],
  minutes: r.minutes,
  free: r.free,
  summary: r.summary,
  value: r.value,
  question: r.question as Story['question'],
  activity: r.activity as Story['activity'],
  compact: r.compact,
})

// ───────────── الاستعلامات ─────────────

const fetchBlock = async <K extends keyof SiteBlocks>(key: K) =>
  must(await supabase.from('site_blocks').select('value').eq('key', key).single()).value as SiteBlocks[K]

const fetchContent = async (section: 'home_latest' | 'learn_featured') =>
  must(await supabase.from('content_items').select('*').eq('section', section).order('sort')).map(toContent)

const fetchCategories = async (): Promise<CategorySummary[]> =>
  must(await supabase.from('categories').select('slug, short_title, orb_image').order('sort')).map((c) => ({
    slug: c.slug,
    title: c.short_title,
    image: mediaUrl(c.orb_image)!,
  }))

async function fetchCategory(slug: string): Promise<Category | null> {
  const c = must(
    await supabase
      .from('categories')
      .select('*, topics(slug, title, image, layout, sort), lessons(*)')
      .eq('slug', slug)
      .order('sort', { referencedTable: 'topics' })
      .order('sort', { referencedTable: 'lessons' })
      .maybeSingle(),
  )
  if (!c) return null
  const path = c.path as PathJson | null
  return {
    slug: c.slug,
    title: c.title,
    tagline: c.tagline_en ? { en: c.tagline_en } : undefined,
    headline: c.headline ?? undefined,
    subtitle: c.subtitle,
    decor: c.decor,
    topicShape: c.topic_shape as Category['topicShape'],
    lessonsLayout: c.lessons_layout as Category['lessonsLayout'],
    lessonsMore: c.lessons_more ?? undefined,
    topics: c.topics.map(toTopic),
    lessons: c.lessons.map((l) => ({
      id: l.id,
      title: l.title,
      thumbnail: mediaUrl(l.thumbnail)!,
      meta: l.meta,
      duration: l.duration ?? undefined,
      access: (l.access as 'free' | 'locked' | null) ?? undefined,
      thumbHasUi: l.thumb_has_ui,
      to: l.link ?? undefined,
    })),
    path: path ? { ...path, rewardImage: mediaUrl(path.reward_image)! } : undefined,
  }
}

// الموضوع نفسه (علشان نعرف شكل صفحته)
const topicQuery = (category: string, topic: string) =>
  supabase.from('topics').select('*').eq('category_slug', category).eq('slug', topic).maybeSingle()

async function fetchTopic(category: string, topic: string) {
  const t = must(await topicQuery(category, topic))
  return t ? toTopic(t) : null
}

async function fetchTopicList(category: string, topic: string): Promise<TopicList | null> {
  const t = must(await topicQuery(category, topic))
  if (!t || t.layout !== 'items') return null
  const items = must(await supabase.from('topic_items').select('*').eq('topic_id', t.id).order('sort'))
  return {
    category,
    topic,
    title: t.page_title ?? t.title,
    subtitle: t.page_subtitle ?? '',
    tagline: (t.tagline as TopicList['tagline']) ?? undefined,
    decor: t.decor,
    kind: t.item_kind as TopicList['kind'],
    lang: t.lang as TopicList['lang'],
    dir: t.dir as TopicList['dir'],
    meta: t.meta ?? '',
    chooseTitle: t.choose_title ?? '',
    items: items.map(toItem),
  }
}

async function fetchStoryTopic(category: string, topic: string): Promise<StoryTopic | null> {
  const t = must(await topicQuery(category, topic))
  if (!t || t.layout !== 'stories') return null
  const stories = must(await supabase.from('stories').select('*').eq('topic_id', t.id).order('sort'))
  return {
    category,
    topic,
    title: t.page_title ?? t.title,
    subtitle: t.page_subtitle ?? '',
    decor: t.decor,
    searchPlaceholder: t.search_placeholder ?? 'ابحث عن قصة...',
    view: t.story_view === 'journey' ? 'journey' : 'grid',
    filters: (t.story_filters as StoryTopic['filters']) ?? null,
    labels: toLabels(t.story_labels as Partial<StoryLabels> | null),
    stories: stories.map(toStory),
  }
}

// نص القصة: بيرجع null لو القصة مقفولة والمستخدم مش مشترك (الحماية في قاعدة البيانات نفسها)
async function fetchScenes(category: string, topic: string, slug: string) {
  const t = must(await topicQuery(category, topic))
  if (!t) return null
  const st = must(await supabase.from('stories').select('id').eq('topic_id', t.id).eq('slug', slug).maybeSingle())
  if (!st) return null
  const sc = must(await supabase.from('story_scenes').select('scenes').eq('story_id', st.id).maybeSingle())
  return sc?.scenes ?? null
}

// الكلام الافتراضي = كلام قصص الموسوعة
const toLabels = (l: Partial<StoryLabels> | null): StoryLabels => {
  const labels: StoryLabels = {
    value: 'قيمة الحلقة',
    question: 'سؤال الحلقة',
    activity: 'نشاط ورقي',
    next: 'الحلقة التالية',
    done: 'خلّصت كل القصص! ارجع للقايمة ★',
    empty: 'مالقيناش قصة بالاسم ده 🔍',
    showAll: 'اعرض كل القصص',
    solved: 'جاوبت سؤال الحلقة صح',
    ...l,
  }
  if (labels.notice?.image) labels.notice = { ...labels.notice, image: mediaUrl(labels.notice.image)! }
  return labels
}

// صفحة قسم الشرح: الكروت والدروس (من غير الأسئلة نفسها)
async function fetchConceptTopic(category: string, topic: string): Promise<ConceptTopic | null> {
  const t = must(await topicQuery(category, topic))
  if (!t || t.layout !== 'concepts') return null
  const [concepts, acts] = await Promise.all([
    supabase.from('topic_concepts').select('*').eq('topic_id', t.id).order('sort'),
    supabase.from('topic_activities').select('*').eq('topic_id', t.id).order('sort'),
  ])
  return {
    category,
    topic,
    title: t.page_title ?? t.title,
    subtitle: t.page_subtitle ?? '',
    decor: t.decor,
    rewardImage: mediaUrl(t.reward_image ?? 'learn/reward-chest.webp')!,
    concepts: must(concepts).map((c) => ({ title: c.title, caption: c.caption ?? '', image: mediaUrl(c.image), art: c.art ?? undefined, say: c.say, size: c.size as 'tile' | 'panel' })),
    activities: must(acts).map((a) => ({ id: a.id, slug: a.slug, title: a.title, image: mediaUrl(a.image), art: a.art ?? undefined, free: a.free })),
  }
}

// صفحة الكلمات: كروت أو حوار
type VocabJson = Omit<VocabTopic, 'category' | 'topic' | 'title' | 'subtitle' | 'decor' | 'words' | 'people' | 'groups' | 'lang'> & {
  groups?: VocabTopic['groups']
  a?: { name: string; image: string | null }
  b?: { name: string; image: string | null }
}
async function fetchVocabTopic(category: string, topic: string): Promise<VocabTopic | null> {
  const t = must(await topicQuery(category, topic))
  if (!t || t.layout !== 'vocab') return null
  const words = must(await supabase.from('topic_words').select('*').eq('topic_id', t.id).order('sort'))
  const v = t.vocab as VocabJson
  const person = (p?: { name: string; image: string | null }) => ({ name: p?.name ?? '', image: p?.image ? mediaUrl(p.image)! : '/img/mascot.webp' })
  return {
    category,
    topic,
    title: t.page_title ?? t.title,
    subtitle: t.page_subtitle ?? '',
    decor: t.decor,
    en: v.en ?? undefined,
    lang: t.lang as VocabTopic['lang'],
    mode: v.mode,
    counter: v.counter,
    search: v.search,
    progress: v.progress,
    groups: v.groups ?? [],
    people: v.mode === 'dialog' ? { a: person(v.a), b: person(v.b) } : undefined,
    words: words.map((w) => ({
      slug: w.slug,
      word: w.word,
      meaning: w.meaning,
      image: mediaUrl(w.image),
      emoji: w.emoji ?? undefined,
      group: w.grp ?? undefined,
      say: w.say ?? w.word,
      color: w.color ?? undefined,
      speaker: (w.speaker as 'a' | 'b' | null) ?? undefined,
    })),
  }
}

// أسئلة الدرس: بترجع null لو مقفول والمستخدم مش مشترك (الحماية في قاعدة البيانات)
async function fetchActivityConfig(id: number): Promise<QuizConfig | null> {
  const r = must(await supabase.from('topic_activity_content').select('config').eq('activity_id', id).maybeSingle())
  return (r?.config as QuizConfig) ?? null
}

const fetchNouns = async (): Promise<CountNoun[]> => must(await supabase.from('count_nouns').select('one, two, many, emoji').order('id'))

// ───────────── الـ hooks ─────────────

export const useSiteBlock = <K extends keyof SiteBlocks>(key: K) => useQuery({ queryKey: ['block', key], queryFn: () => fetchBlock(key) })

export const useContent = (section: 'home_latest' | 'learn_featured') => useQuery({ queryKey: ['content', section], queryFn: () => fetchContent(section) })

export const useCategories = () => useQuery({ queryKey: ['categories'], queryFn: fetchCategories })

export const useCategory = (slug = '') => useQuery({ queryKey: ['category', slug], queryFn: () => fetchCategory(slug), enabled: !!slug })

export const useTopic = (category = '', topic = '') =>
  useQuery({ queryKey: ['topic', category, topic], queryFn: () => fetchTopic(category, topic), enabled: !!category && !!topic })

export const useTopicList = (category = '', topic = '') =>
  useQuery({ queryKey: ['topicList', category, topic], queryFn: () => fetchTopicList(category, topic), enabled: !!category && !!topic })

export const useStoryTopic = (category = '', topic = '') =>
  useQuery({ queryKey: ['storyTopic', category, topic], queryFn: () => fetchStoryTopic(category, topic), enabled: !!category && !!topic })

export const useConceptTopic = (category = '', topic = '') =>
  useQuery({ queryKey: ['conceptTopic', category, topic], queryFn: () => fetchConceptTopic(category, topic), enabled: !!category && !!topic })

export const useVocabTopic = (category = '', topic = '') =>
  useQuery({ queryKey: ['vocabTopic', category, topic], queryFn: () => fetchVocabTopic(category, topic), enabled: !!category && !!topic })

export const useActivityConfig = (id: number | undefined, enabled: boolean) =>
  useQuery({ queryKey: ['scenes', 'activity', id], queryFn: () => fetchActivityConfig(id!), enabled: enabled && id !== undefined })

export const useStoryScenes = (category: string, topic: string, slug: string, enabled: boolean) =>
  useQuery({ queryKey: ['scenes', category, topic, slug], queryFn: () => fetchScenes(category, topic, slug), enabled })

export const useCountNouns = () => useQuery({ queryKey: ['nouns'], queryFn: fetchNouns, staleTime: Infinity })

// درس رقم/حرف = لستة الموضوع + أسماء العدّ
export function useLesson(category = '', topic = '', slug = '') {
  const list = useTopicList(category, topic)
  const nouns = useCountNouns()
  const lesson = list.data && nouns.data ? (buildLesson(list.data, slug, nouns.data) ?? null) : undefined
  return {
    data: lesson,
    isLoading: list.isLoading || nouns.isLoading,
    error: list.error ?? nouns.error,
    refetch: () => {
      list.refetch()
      nouns.refetch()
    },
  }
}

const fetchPlans = async (): Promise<Plan[]> =>
  must(await supabase.from('plans').select('*').order('sort')).map((p) => ({
    slug: p.slug,
    title: p.title,
    fullTitle: p.full_title,
    price: p.price,
    currency: p.currency,
    period: p.period as Plan['period'],
    periodLabel: p.period_label,
    icon: p.icon,
    note: p.note,
    equivalent: p.equivalent,
    badge: p.badge,
    tagline: p.tagline,
    highlighted: p.highlighted,
    trialDays: p.trial_days,
  }))

export const usePlans = () => useQuery({ queryKey: ['plans'], queryFn: fetchPlans })

// ---------- Fun ----------
const toFunSection = (r: Row<'fun_sections'>): FunSection => ({
  slug: r.slug,
  title: r.title,
  subtitle: r.subtitle,
  image: mediaUrl(r.image)!,
  searchPlaceholder: r.search_placeholder,
  promo: r.promo as FunSection['promo'],
})
const toFunItem = (r: Row<'fun_items'>): FunItem => ({
  id: r.id,
  section: r.section,
  slug: r.slug,
  category: r.category,
  title: r.title,
  subtitle: r.subtitle,
  artist: r.artist,
  image: mediaUrl(r.image)!,
  seconds: r.seconds,
  ageMin: r.age_min,
  ageMax: r.age_max,
  free: r.free,
  rating: r.rating,
  badge: r.badge,
})

const fetchFunHub = async (): Promise<FunHub> => {
  const [sections, featured] = await Promise.all([
    supabase.from('fun_sections').select('*').order('sort'),
    supabase.from('fun_items').select('*').eq('featured', true).order('sort'),
  ])
  return { sections: must(sections).map(toFunSection), featured: must(featured).map(toFunItem) }
}

const fetchFunSection = async (slug: string): Promise<FunSectionData | null> => {
  const [section, categories, items] = await Promise.all([
    supabase.from('fun_sections').select('*').eq('slug', slug).maybeSingle(),
    supabase.from('fun_categories').select('*').eq('section', slug).order('sort'),
    supabase.from('fun_items').select('*').eq('section', slug).order('sort'),
  ])
  const s = must(section)
  if (!s) return null
  return {
    section: toFunSection(s),
    categories: must(categories).map((c): FunCategory => ({ slug: c.slug, title: c.title, image: mediaUrl(c.image), icon: c.icon })),
    items: must(items).map(toFunItem),
  }
}

// ملف الأنشودة (رابط مؤقت من الباكت الخاص) + الكلمات — بيرجع null لو مقفول
const fetchFunMedia = async (itemId: string) => {
  const row = must(await supabase.from('fun_media').select('path, lyrics').eq('item_id', itemId).maybeSingle())
  if (!row) return null
  const { data, error } = await supabase.storage.from('songs').createSignedUrl(row.path, 60 * 60)
  if (error) throw new Error(error.message)
  return { url: data.signedUrl, lyrics: row.lyrics as Lyric[] }
}

export const useFunHub = () => useQuery({ queryKey: ['funHub'], queryFn: fetchFunHub })
export const useFunSection = (slug = '') => useQuery({ queryKey: ['funSection', slug], queryFn: () => fetchFunSection(slug), enabled: !!slug })
export const useFunMedia = (itemId: string | undefined, enabled: boolean) =>
  useQuery({ queryKey: ['scenes', 'fun', itemId], queryFn: () => fetchFunMedia(itemId!), enabled: !!itemId && enabled, staleTime: 50 * 60_000 })

// صفحة عنصر واحد (مسلسل كرتون): الحلقات + حاجات شبهه
const fetchFunItem = async (section: string, slug: string): Promise<FunItemData | null> => {
  const [sec, items] = await Promise.all([
    supabase.from('fun_sections').select('*').eq('slug', section).maybeSingle(),
    supabase.from('fun_items').select('*').eq('section', section).order('sort'),
  ])
  const s = must(sec)
  const all = must(items).map(toFunItem)
  const item = all.find((x) => x.slug === slug)
  if (!s || !item) return null
  const eps = must(await supabase.from('fun_episodes').select('number, title').eq('item_id', item.id).order('number'))
  return { item, section: toFunSection(s), episodes: eps as FunEpisode[], related: all.filter((x) => x.id !== item.id).slice(0, 3) }
}

// مشاهد الحلقة — null لو مقفولة
const fetchEpisodeScenes = async (itemId: string, n: number) =>
  must(await supabase.from('fun_episode_scenes').select('scenes').eq('item_id', itemId).eq('number', n).maybeSingle())?.scenes ?? null

export const useFunItem = (section: string, slug = '') => useQuery({ queryKey: ['funItem', section, slug], queryFn: () => fetchFunItem(section, slug), enabled: !!slug })
export const useEpisodeScenes = (itemId: string | undefined, n: number, enabled: boolean) =>
  useQuery({ queryKey: ['scenes', 'episode', itemId, n], queryFn: () => fetchEpisodeScenes(itemId!, n), enabled: !!itemId && enabled })

// صفحة الأنشطة: كل الدروس التفاعلية بترتيب الأقسام
async function fetchAllActivities(): Promise<ActivityEntry[]> {
  const rows = must(
    await supabase
      .from('topic_activities')
      .select('id, slug, title, image, art, free, sort, topics!inner(slug, title, sort, category_slug, categories!inner(short_title, sort))'),
  )
  return rows
    .map((a) => ({
      id: a.id,
      slug: a.slug,
      title: a.title,
      image: mediaUrl(a.image),
      art: a.art ?? undefined,
      free: a.free,
      category: a.topics.category_slug,
      categoryTitle: a.topics.categories.short_title,
      topic: a.topics.slug,
      topicTitle: a.topics.title,
      order: [a.topics.categories.sort, a.topics.sort, a.sort] as const,
    }))
    .sort((x, y) => x.order[0] - y.order[0] || x.order[1] - y.order[1] || x.order[2] - y.order[2])
    .map(({ order: _o, ...e }) => e)
}
export const useAllActivities = () => useQuery({ queryKey: ['activities'], queryFn: fetchAllActivities })

async function fetchLegal(slug: LegalPage['slug']): Promise<LegalPage | null> {
  const p = must(await supabase.from('legal_pages').select('*').eq('slug', slug).maybeSingle())
  return p && { slug, title: p.title, intro: p.intro, updatedOn: p.updated_on, sections: p.sections as LegalPage['sections'] }
}
export const useLegal = (slug: LegalPage['slug']) => useQuery({ queryKey: ['legal', slug], queryFn: () => fetchLegal(slug) })

// البحث في كل المحتوى (بيتحسب في Supabase)
async function fetchSearch(q: string): Promise<SearchHit[]> {
  const rows = must(await supabase.rpc('search_content', { q }))
  return rows.map((r) => ({
    kind: r.kind as SearchHit['kind'],
    title: r.title,
    subtitle: r.subtitle ?? '',
    image: mediaUrl(r.image),
    emoji: r.emoji ?? undefined,
    link: r.link,
    free: r.free,
  }))
}
export const useSearch = (q: string) =>
  useQuery({ queryKey: ['search', q], queryFn: () => fetchSearch(q), enabled: q.trim().length >= 2, staleTime: 60_000, placeholderData: (prev) => prev })
