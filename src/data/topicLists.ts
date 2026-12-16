// بيانات مؤقتة لصفحات لستة الأرقام والحروف — هتتبدل بـ Supabase
// التقدّم (اللي خلص / أنت هنا) هيجي من حساب الطفل في مرحلة الباك إند

export type ListItem = {
  slug: string
  char: string // اللي بيترسم على العملة
  name: string // اسمه بالعربي (واحد / ألف / ...)
  say: string // اللي بيتنطق
  example?: { word: string; emoji: string }
  image?: string // صورة الدرس (لو موجودة)
}

export type TopicList = {
  category: string
  topic: string
  title: string
  subtitle: string
  tagline?: { colored: string; rest: string } // "ABC Letters"
  decor: string[]
  kind: 'numbers' | 'letters'
  lang: 'ar-SA' | 'en-US'
  dir: 'rtl' | 'ltr'
  items: ListItem[]
  progress: { done: number[]; current: number }
  featuredTitle: (it: ListItem) => string
  featuredDesc: (it: ListItem) => string
  meta: string
}

const ar = (s: string) => s.replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d])

const numberNames = ['واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة']

const arabicLetters: [string, string, string, string][] = [
  ['أ', 'ألف', 'أرنب', '🐰'], ['ب', 'باء', 'بطة', '🦆'], ['ت', 'تاء', 'تفاحة', '🍎'], ['ث', 'ثاء', 'ثعلب', '🦊'],
  ['ج', 'جيم', 'جمل', '🐫'], ['ح', 'حاء', 'حصان', '🐴'], ['خ', 'خاء', 'خروف', '🐑'], ['د', 'دال', 'دب', '🐻'],
  ['ذ', 'ذال', 'ذرة', '🌽'], ['ر', 'راء', 'ريشة', '🪶'], ['ز', 'زاي', 'زرافة', '🦒'], ['س', 'سين', 'سمكة', '🐟'],
  ['ش', 'شين', 'شمس', '☀️'], ['ص', 'صاد', 'صاروخ', '🚀'], ['ض', 'ضاد', 'ضفدع', '🐸'], ['ط', 'طاء', 'طائرة', '✈️'],
  ['ظ', 'ظاء', 'ظرف', '✉️'], ['ع', 'عين', 'عنب', '🍇'], ['غ', 'غين', 'غيمة', '☁️'], ['ف', 'فاء', 'فيل', '🐘'],
  ['ق', 'قاف', 'قمر', '🌙'], ['ك', 'كاف', 'كتاب', '📖'], ['ل', 'لام', 'ليمون', '🍋'], ['م', 'ميم', 'موز', '🍌'],
  ['ن', 'نون', 'نحلة', '🐝'], ['هـ', 'هاء', 'هدية', '🎁'], ['و', 'واو', 'وردة', '🌹'], ['ي', 'ياء', 'يد', '✋'],
]

const englishWords: [string, string][] = [
  ['Apple', '🍎'], ['Ball', '⚽'], ['Cat', '🐱'], ['Dog', '🐶'], ['Elephant', '🐘'], ['Fish', '🐟'], ['Giraffe', '🦒'],
  ['House', '🏠'], ['Ice cream', '🍦'], ['Juice', '🧃'], ['Kite', '🪁'], ['Lion', '🦁'], ['Monkey', '🐒'], ['Nest', '🪺'],
  ['Orange', '🍊'], ['Penguin', '🐧'], ['Queen', '👑'], ['Rabbit', '🐰'], ['Sun', '☀️'], ['Tiger', '🐯'], ['Umbrella', '☂️'],
  ['Violin', '🎻'], ['Whale', '🐋'], ['Xylophone', '🎼'], ['Yo-yo', '🪀'], ['Zebra', '🦓'],
]

export const topicLists: TopicList[] = [
  {
    category: 'math',
    topic: 'numbers',
    title: 'الأرقام من ١ إلى ١٠',
    subtitle: 'هيا نعدّ معًا',
    decor: ['1', '2', '3', '🎵', '★'],
    kind: 'numbers',
    lang: 'ar-SA',
    dir: 'rtl',
    items: numberNames.map((name, i) => ({
      slug: String(i + 1),
      char: ar(String(i + 1)),
      name,
      say: name,
      example: { word: 'تفاحة', emoji: '🍎' },
      image: i === 0 ? '/img/topics/numbers-featured.jpg' : undefined,
    })),
    progress: { done: [], current: 0 },
    featuredTitle: (it) => `الرقم ${it.char}`,
    featuredDesc: (it) => (it.slug === '1' ? 'تفاحٌ واحدٌ لذيذ' : `${it.name} تفاحات لذيذة`),
    meta: 'تعلّم، اسمع، وعدّ مع فانوس!',
  },
  {
    category: 'arabic',
    topic: 'letters',
    title: 'الحروف الهجائية',
    subtitle: 'اختر حرفك وابدأ اللعب والتعلّم',
    decor: ['أ', 'ب', '✏️', '★', 'ت'],
    kind: 'letters',
    lang: 'ar-SA',
    dir: 'rtl',
    items: arabicLetters.map(([char, name, word, emoji], i) => ({
      slug: String(i + 1),
      char,
      name,
      say: `${name}. ${word}`,
      example: { word, emoji },
      image: i === 0 ? '/img/topics/arabic-featured.jpg' : undefined,
    })),
    progress: { done: [0, 2, 3, 4, 7, 8], current: 1 },
    featuredTitle: (it) => `حرف ${it.name}`,
    featuredDesc: (it) => `تعلّم حرف ${it.name} مع الصوت والصورة والأمثلة`,
    meta: 'درس ١ • ٤ دقائق • من ٤ إلى ٦ سنوات',
  },
  {
    category: 'english',
    topic: 'abc',
    title: 'الحروف الإنجليزية',
    subtitle: '',
    tagline: { colored: 'ABC', rest: ' Letters' },
    decor: ['A', 'b', '★', 'c', '✏️'],
    kind: 'letters',
    lang: 'en-US',
    dir: 'ltr',
    items: englishWords.map(([word, emoji], i) => {
      const char = String.fromCharCode(65 + i)
      return {
        slug: char.toLowerCase(),
        char,
        name: char,
        say: `${char}. ${word}`,
        example: { word, emoji },
        image: i === 0 ? '/img/topics/english-featured.jpg' : undefined,
      }
    }),
    progress: { done: [1, 2, 3, 4, 6, 7, 8], current: 0 },
    featuredTitle: (it) => `حرف ${it.char}`,
    featuredDesc: (it) => `تعلّم حرف ${it.char} مع الصوت والصورة والأمثلة`,
    meta: 'درس ١ • ٤ دقائق • من ٤ إلى ٦ سنوات',
  },
]

export const getTopicList = (category?: string, topic?: string) =>
  topicLists.find((t) => t.category === category && t.topic === topic)
