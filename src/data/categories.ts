// بيانات مؤقتة لصفحات الأقسام — هتتبدل بـ Supabase في مرحلة الباك إند
// كل الصور مؤقتة ومقصوصة من صور التصميم

export type Topic = { slug: string; title: string; image: string }

export type Lesson = {
  id: string
  title: string
  thumbnail: string
  meta: string[] // سطر صغير تحت العنوان (النوع • السن ...)
  duration?: string
  access?: 'free' | 'locked'
  stars?: number // من ٣
  // الصور المؤقتة مرسوم عليها زرار التشغيل والشارات بالفعل،
  // فمش بنرسمها فوقها تاني. لما تتحط صور حقيقية امسح الخاصية دي.
  thumbHasUi?: boolean
}

export type PathStep = { label: string; state: 'done' | 'current' | 'locked' | 'todo' }

export type Category = {
  slug: string
  title: string
  tagline?: { en: string } // سطر إنجليزي ملوّن (صفحة الإنجليزي)
  headline?: string // سطر كبير تحت العنوان
  subtitle: string
  decor: string[] // رموز بتطفو حوالين العنوان
  topicShape: 'pill' | 'circle'
  topics: Topic[]
  lessons: Lesson[]
  lessonsLayout?: 'three' | 'two'
  path?: { title: string; subtitle: string; steps: PathStep[]; stars?: string; reward: 'chest' | 'trophy' }
}

const img = (cat: string, kind: 't' | 'l', n: number) => `/img/learn/${cat}-${kind}${n}.${kind === 't' ? 'png' : 'jpg'}`
const topics = (cat: string, list: [string, string][]) => list.map(([slug, title], i) => ({ slug, title, image: img(cat, 't', i + 1) }))

const lessonPath = (): Category['path'] => ({
  title: 'مسار التعلّم',
  subtitle: 'أكمل الدروس واجمع النجوم',
  stars: '١٢٠ / ١٢٠ نجمة',
  reward: 'chest',
  steps: [
    { label: 'درس ١', state: 'done' },
    { label: 'درس ٢', state: 'done' },
    { label: 'درس ٣', state: 'done' },
    { label: 'درس ٤', state: 'current' },
    { label: 'درس ٥', state: 'locked' },
    { label: 'درس ٦', state: 'locked' },
  ],
})

export const categories: Category[] = [
  {
    slug: 'math',
    decor: ['1', '2', '3', '+', '×', '−', '÷'],
    title: 'الرياضيات والحساب',
    subtitle: 'عدّ، واجمع، واكتشف عالم الأرقام',
    topicShape: 'pill',
    topics: topics('math', [
      ['numbers', 'الأرقام والعدّ'],
      ['add-subtract', 'الجمع والطرح'],
      ['shapes', 'الأشكال الهندسية'],
      ['compare', 'المقارنة والترتيب'],
      ['measure-time', 'القياس والوقت'],
      ['money', 'النقود والمسائل'],
    ]),
    lessons: [
      { id: 'count-1-10', title: 'عدّ من ١ إلى ١٠', thumbnail: img('math', 'l', 1), meta: [], stars: 2, thumbHasUi: true },
      { id: 'add-apples', title: 'اجمع التفاحات', thumbnail: img('math', 'l', 2), meta: [], stars: 3, thumbHasUi: true },
      { id: 'know-shapes', title: 'تعرّف على الأشكال', thumbnail: img('math', 'l', 3), meta: [], stars: 2, thumbHasUi: true },
    ],
    path: {
      title: 'مسار التعلّم',
      subtitle: 'أكمل الدروس واجمع النجوم',
      reward: 'chest',
      steps: [
        { label: '', state: 'todo' },
        { label: '', state: 'todo' },
        { label: '', state: 'todo' },
        { label: '', state: 'todo' },
      ],
    },
  },
  {
    slug: 'arabic',
    decor: ['أ', 'ب', 'ت', 'ث', '✏️'],
    title: 'اللغة العربية',
    headline: 'حروف وكلمات وقصص',
    subtitle: 'تعلّم الحروف، اقرأ، اكتب، واكتشف جمال لغتنا',
    topicShape: 'pill',
    topics: topics('arabic', [
      ['letters', 'الحروف الهجائية'],
      ['reading', 'القراءة'],
      ['words', 'الكلمات'],
      ['writing', 'الكتابة والخط'],
      ['short-stories', 'القصص القصيرة'],
      ['grammar', 'القواعد البسيطة'],
    ]),
    lessons: [
      { id: 'alef', title: 'حرف الألف', thumbnail: img('arabic', 'l', 1), meta: ['حروف', 'من ٤ إلى ٦ سنوات'], duration: '٠٤:٣٠', access: 'free', thumbHasUi: true },
      { id: 'first-words', title: 'كلماتي الأولى', thumbnail: img('arabic', 'l', 2), meta: ['كلمات', 'من ٤ إلى ٧ سنوات'], duration: '٠٥:٠٠', access: 'free', thumbHasUi: true },
      { id: 'read-story', title: 'أقرأ قصة قصيرة', thumbnail: img('arabic', 'l', 3), meta: ['قصص', 'من ٥ إلى ٨ سنوات'], duration: '٠٦:٤٥', access: 'locked', thumbHasUi: true },
    ],
    path: lessonPath(),
  },
  {
    slug: 'english',
    decor: ['A', 'B', 'C', 'a', 'b'],
    title: 'اللغة الإنجليزية',
    tagline: { en: 'English' },
    subtitle: 'تعلّم الحروف، الكلمات، وتحدث الإنجليزية بثقة',
    topicShape: 'pill',
    topics: topics('english', [
      ['colors-shapes', 'الألوان والأشكال'],
      ['first-words', 'الكلمات الأولى'],
      ['abc', 'الحروف الإنجليزية ABC'],
      ['conversation', 'المحادثة البسيطة'],
      ['family-school', 'العائلة والمدرسة'],
      ['animals', 'الحيوانات'],
    ]),
    lessons: [
      { id: 'letter-a', title: 'حرف A', thumbnail: img('english', 'l', 1), meta: ['حروف', 'من ٤ إلى ٦ سنوات'], duration: '٠٤:٣٠', access: 'free', thumbHasUi: true },
      { id: 'colors', title: 'الألوان', thumbnail: img('english', 'l', 2), meta: ['ألوان', 'من ٤ إلى ٧ سنوات'], duration: '٠٥:٠٠', access: 'free', thumbHasUi: true },
      { id: 'animals', title: 'الحيوانات', thumbnail: img('english', 'l', 3), meta: ['كلمات', 'من ٥ إلى ٨ سنوات'], duration: '٠٦:١٥', access: 'locked', thumbHasUi: true },
    ],
    path: lessonPath(),
  },
  {
    slug: 'science',
    decor: ['🪐', '🔬', '🌱', '💧', '🚀'],
    title: 'العلوم والاكتشاف',
    subtitle: 'هيا نكتشف العالم حولنا',
    topicShape: 'circle',
    topics: topics('science', [
      ['human-body', 'جسم الإنسان'],
      ['animals-plants', 'الحيوانات والنباتات'],
      ['space', 'الفضاء والكواكب'],
      ['water-air', 'الماء والهواء'],
      ['seasons-weather', 'الفصول والطقس'],
      ['experiments', 'تجارب بسيطة'],
    ]),
    lessonsLayout: 'two',
    lessons: [
      { id: 'plant-growth', title: 'كيف ينمو النبات؟', thumbnail: img('science', 'l', 1), meta: ['٦ - ٩ سنوات'], duration: '٨ دقائق', access: 'free', thumbHasUi: true },
      { id: 'moon-trip', title: 'رحلة إلى القمر', thumbnail: img('science', 'l', 2), meta: ['٦ - ٩ سنوات'], duration: '١٠ دقائق', thumbHasUi: true },
      { id: 'water-cycle', title: 'دورة الماء', thumbnail: img('science', 'l', 3), meta: ['٥ - ٨ سنوات'], duration: '٩ دقائق', thumbHasUi: true },
      { id: 'five-senses', title: 'حواسي الخمس', thumbnail: img('science', 'l', 4), meta: ['٤ - ٧ سنوات'], duration: '٧ دقائق', thumbHasUi: true },
    ],
    path: {
      title: 'مسار النجوم',
      subtitle: 'اجمع النجوم وتقدم خطوة بخطوة',
      reward: 'trophy',
      steps: [
        { label: 'بدأنا', state: 'done' },
        { label: 'اكتشفنا', state: 'current' },
        { label: 'نتعلم', state: 'locked' },
        { label: 'نجرب', state: 'todo' },
        { label: 'بطل العلوم', state: 'todo' },
      ],
    },
  },
  {
    slug: 'islamic-stories',
    decor: ['🌙', '⭐', '📖', '🕌', '✨'],
    title: 'موسوعة القصص الإسلامية',
    subtitle: 'اختر بابك وابدأ الحكاية',
    topicShape: 'circle',
    topics: topics('islamic', [
      ['prophets', 'قصص الأنبياء'],
      ['seerah', 'السيرة النبوية'],
      ['companions', 'الصحابة والصحابيات'],
      ['quran-stories', 'قصص القرآن الكريم'],
      ['past-nations', 'الأمم السابقة'],
      ['morals', 'الأخلاق والقيم'],
      ['worship', 'العبادات والدعاء'],
      ['angels', 'الملائكة وعالم الغيب'],
      ['animals-quran', 'الحيوانات في القرآن والسنة'],
      ['battles', 'المعارك والبطولات'],
      ['scholars', 'التابعون والعلماء والقادة'],
    ]),
    lessons: [],
  },
]

export const getCategory = (slug?: string) => categories.find((c) => c.slug === slug)
