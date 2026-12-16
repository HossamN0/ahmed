// بيانات مؤقتة لصفحات لستة الأرقام والحروف — هتتبدل بـ Supabase
// التقدّم (اللي خلص / أنت هنا) هيجي من حساب الطفل في مرحلة الباك إند

export type ListItem = {
  slug: string
  char: string // اللي بيترسم على العملة
  name: string // اسمه بالعربي (واحد / ألف / ...)
  say: string // اللي بيتنطق
  example?: { word: string; emoji: string }
  examples: { word: string; emoji: string }[] // 3 أمثلة للدرس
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

type W = [string, string]
// [الحرف، اسمه، 3 أمثلة]
const arabicLetters: [string, string, W[]][] = [
  ['أ', 'ألف', [['أسد', '🦁'], ['أرنب', '🐰'], ['أناناس', '🍍']]],
  ['ب', 'باء', [['بطة', '🦆'], ['بقرة', '🐄'], ['بيت', '🏠']]],
  ['ت', 'تاء', [['تفاحة', '🍎'], ['تمساح', '🐊'], ['تاج', '👑']]],
  ['ث', 'ثاء', [['ثعلب', '🦊'], ['ثوم', '🧄'], ['ثلج', '❄️']]],
  ['ج', 'جيم', [['جمل', '🐫'], ['جزر', '🥕'], ['جبل', '⛰️']]],
  ['ح', 'حاء', [['حصان', '🐴'], ['حوت', '🐋'], ['حليب', '🥛']]],
  ['خ', 'خاء', [['خروف', '🐑'], ['خيار', '🥒'], ['خبز', '🍞']]],
  ['د', 'دال', [['دب', '🐻'], ['دجاجة', '🐔'], ['دلفين', '🐬']]],
  ['ذ', 'ذال', [['ذرة', '🌽'], ['ذئب', '🐺'], ['ذهب', '🪙']]],
  ['ر', 'راء', [['ريشة', '🪶'], ['روبوت', '🤖'], ['رمل', '🏖️']]],
  ['ز', 'زاي', [['زرافة', '🦒'], ['زهرة', '🌼'], ['زيتون', '🫒']]],
  ['س', 'سين', [['سمكة', '🐟'], ['سيارة', '🚗'], ['ساعة', '⌚']]],
  ['ش', 'شين', [['شمس', '☀️'], ['شجرة', '🌳'], ['شمعة', '🕯️']]],
  ['ص', 'صاد', [['صاروخ', '🚀'], ['صقر', '🦅'], ['صندوق', '📦']]],
  ['ض', 'ضاد', [['ضفدع', '🐸'], ['ضوء', '💡'], ['ضرس', '🦷']]],
  ['ط', 'طاء', [['طائرة', '✈️'], ['طاووس', '🦚'], ['طماطم', '🍅']]],
  ['ظ', 'ظاء', [['ظرف', '✉️'], ['ظبي', '🦌'], ['ظل', '⛱️']]],
  ['ع', 'عين', [['عنب', '🍇'], ['عصفور', '🐦'], ['عين', '👁️']]],
  ['غ', 'غين', [['غيمة', '☁️'], ['غزال', '🦌'], ['غراب', '🐦‍⬛']]],
  ['ف', 'فاء', [['فيل', '🐘'], ['فراشة', '🦋'], ['فراولة', '🍓']]],
  ['ق', 'قاف', [['قمر', '🌙'], ['قطة', '🐱'], ['قلم', '✏️']]],
  ['ك', 'كاف', [['كتاب', '📖'], ['كلب', '🐶'], ['كرة', '⚽']]],
  ['ل', 'لام', [['ليمون', '🍋'], ['لعبة', '🧸'], ['لحم', '🥩']]],
  ['م', 'ميم', [['موز', '🍌'], ['مفتاح', '🔑'], ['مظلة', '☂️']]],
  ['ن', 'نون', [['نحلة', '🐝'], ['نمر', '🐯'], ['نجمة', '⭐']]],
  ['هـ', 'هاء', [['هدية', '🎁'], ['هاتف', '📱'], ['هرم', '🔺']]],
  ['و', 'واو', [['وردة', '🌹'], ['وجه', '😊'], ['ولد', '👦']]],
  ['ي', 'ياء', [['يد', '✋'], ['يمامة', '🕊️'], ['يقطين', '🎃']]],
]

const englishWords: W[][] = [
  [['Apple', '🍎'], ['Ant', '🐜'], ['Alligator', '🐊']],
  [['Ball', '⚽'], ['Banana', '🍌'], ['Bear', '🐻']],
  [['Cat', '🐱'], ['Car', '🚗'], ['Cake', '🎂']],
  [['Dog', '🐶'], ['Duck', '🦆'], ['Drum', '🥁']],
  [['Elephant', '🐘'], ['Egg', '🥚'], ['Eagle', '🦅']],
  [['Fish', '🐟'], ['Frog', '🐸'], ['Flower', '🌸']],
  [['Giraffe', '🦒'], ['Grapes', '🍇'], ['Gift', '🎁']],
  [['House', '🏠'], ['Horse', '🐴'], ['Hat', '🎩']],
  [['Ice cream', '🍦'], ['Insect', '🐞'], ['Island', '🏝️']],
  [['Juice', '🧃'], ['Jellyfish', '🪼'], ['Jacket', '🧥']],
  [['Kite', '🪁'], ['Key', '🔑'], ['Kangaroo', '🦘']],
  [['Lion', '🦁'], ['Leaf', '🍃'], ['Lemon', '🍋']],
  [['Monkey', '🐒'], ['Moon', '🌙'], ['Milk', '🥛']],
  [['Nest', '🪺'], ['Nose', '👃'], ['Nut', '🥜']],
  [['Orange', '🍊'], ['Owl', '🦉'], ['Octopus', '🐙']],
  [['Penguin', '🐧'], ['Pizza', '🍕'], ['Pig', '🐷']],
  [['Queen', '👑'], ['Question', '❓'], ['Quiet', '🤫']],
  [['Rabbit', '🐰'], ['Rainbow', '🌈'], ['Robot', '🤖']],
  [['Sun', '☀️'], ['Star', '⭐'], ['Snake', '🐍']],
  [['Tiger', '🐯'], ['Tree', '🌳'], ['Train', '🚂']],
  [['Umbrella', '☂️'], ['Unicorn', '🦄'], ['Up', '⬆️']],
  [['Violin', '🎻'], ['Van', '🚐'], ['Volcano', '🌋']],
  [['Whale', '🐋'], ['Watch', '⌚'], ['Watermelon', '🍉']],
  [['Xylophone', '🎼'], ['X-ray', '🩻'], ['Xmas tree', '🎄']],
  [['Yo-yo', '🪀'], ['Yak', '🐃'], ['Yacht', '🛥️']],
  [['Zebra', '🦓'], ['Zero', '0️⃣'], ['Zipper', '🤐']],
]

const toEx = (ws: W[]) => ws.map(([word, emoji]) => ({ word, emoji }))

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
      examples: [],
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
    items: arabicLetters.map(([char, name, ws], i) => ({
      slug: String(i + 1),
      char,
      name,
      say: `${name}. ${ws[0][0]}`,
      example: toEx(ws)[0],
      examples: toEx(ws),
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
    items: englishWords.map((ws, i) => {
      const char = String.fromCharCode(65 + i)
      return {
        slug: char.toLowerCase(),
        char,
        name: char,
        say: `${char}. ${ws[0][0]}`,
        example: toEx(ws)[0],
        examples: toEx(ws),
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
