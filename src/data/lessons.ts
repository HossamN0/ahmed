// منطق الدرس: بيتبني من بيانات لستة الأرقام/الحروف، فبيشتغل لكل رقم وكل حرف
import { getTopicList, type ListItem, type TopicList } from './topicLists'

export type Example = { emoji: string; count: number; label: string; say: string }
export type Choice = Example & { correct: boolean; hint: string }
export type Question = { prompt: string; highlight: string; say: string; choices: Choice[] }

export type Lesson = {
  list: TopicList
  item: ListItem
  index: number
  base: string // رابط الدرس
  title: string
  subtitle: string
  examples: Example[]
  next?: { title: string; to: string }
  chooseTitle: string
  numbers: boolean
}

export const ACTIVITIES = ['watch', 'listen', 'trace', 'choose', 'game'] as const
export type Activity = (typeof ACTIVITIES)[number]

// ── الأرقام: العدّ بالعربي مع تمييز صحيح ──
const COUNT_FEM = ['', '', '', 'ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثماني', 'تسع', 'عشر']
const NOUNS = [
  { one: 'تفاحة واحدة', two: 'تفاحتان', many: 'تفاحات', emoji: '🍎' },
  { one: 'نجمة واحدة', two: 'نجمتان', many: 'نجمات', emoji: '⭐' },
  { one: 'سمكة واحدة', two: 'سمكتان', many: 'سمكات', emoji: '🐟' },
  { one: 'وردة واحدة', two: 'وردتان', many: 'وردات', emoji: '🌸' },
  { one: 'بطة واحدة', two: 'بطتان', many: 'بطات', emoji: '🦆' },
]
const countPhrase = (n: number, noun: (typeof NOUNS)[number]) =>
  n === 1 ? noun.one : n === 2 ? noun.two : `${COUNT_FEM[n]} ${noun.many}`

const ar = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d])

// عشوائي ثابت (نفس الأسئلة كل مرة لنفس الدرس)
function seeded(seed: number) {
  let s = seed % 2147483647 || 1
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}
export function shuffle<T>(arr: T[], rand: () => number = Math.random) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function getLesson(category?: string, topic?: string, slug?: string): Lesson | undefined {
  const list = getTopicList(category, topic)
  if (!list) return
  const index = list.items.findIndex((it) => it.slug === slug)
  if (index < 0) return
  const item = list.items[index]
  const numbers = list.kind === 'numbers'
  const base = `/learn/${list.category}/${list.topic}/${item.slug}`
  const english = list.lang === 'en-US'
  const nextItem = list.items[index + 1]

  let examples: Example[]
  if (numbers) {
    const n = Number(item.slug)
    const nouns = n === 1 ? [NOUNS[0], NOUNS[1], { ...NOUNS[2], one: 'قمر واحد', emoji: '🌙' }] : NOUNS.slice(0, 3)
    examples = nouns.map((noun) => ({ emoji: noun.emoji, count: n, label: countPhrase(n, noun), say: countPhrase(n, noun) }))
  } else {
    examples = item.examples.map((e) => ({ emoji: e.emoji, count: 1, label: e.word, say: e.word }))
  }

  return {
    list,
    item,
    index,
    base,
    numbers,
    examples,
    title: numbers ? `الرقم ${item.char}` : english ? `حرف ${item.char}` : `حرف ${item.name}`,
    subtitle: numbers
      ? `هيا نتعلّم الرقم ${item.char} مع فانوس!`
      : english
        ? `${item.char} ${examples.map((e) => e.label).join(' و ')}`
        : `${item.char} مثل ${examples.map((e) => e.label).join(' و')}`,
    chooseTitle: numbers ? 'عدّ واختر' : 'اختر الصورة الصحيحة',
    next: nextItem
      ? {
          title: numbers ? `الرقم ${nextItem.char}` : english ? `حرف ${nextItem.char}` : `حرف ${nextItem.name}`,
          to: `/learn/${list.category}/${list.topic}/${nextItem.slug}`,
        }
      : undefined,
  }
}

// ٥ أسئلة لنشاط "عدّ واختر" / "اختر الصورة"
export function buildQuestions(lesson: Lesson): Question[] {
  const rand = seeded(lesson.index * 97 + lesson.list.items.length * 13 + 7)
  const qs: Question[] = []
  for (let q = 0; q < 5; q++) {
    if (lesson.numbers) {
      const n = Number(lesson.item.slug)
      const noun = NOUNS[q % NOUNS.length]
      const others = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => x !== n), rand).slice(0, 2)
      const choices = shuffle([n, ...others], rand).map((c) => ({
        emoji: noun.emoji,
        count: c,
        label: countPhrase(c, noun),
        say: countPhrase(c, noun),
        correct: c === n,
        hint: `فيها ${ar(c)}`,
      }))
      const phrase = countPhrase(n, noun)
      qs.push({ prompt: 'أي مجموعة فيها', highlight: phrase, say: `أي مجموعة فيها ${phrase}؟`, choices })
    } else {
      const english = lesson.list.lang === 'en-US'
      const right = lesson.item.examples[q % 3]
      const pool = lesson.list.items.filter((_, i) => i !== lesson.index)
      const wrong = shuffle(pool, rand)
        .slice(0, 2)
        .map((it) => ({ it, ex: it.examples[Math.floor(rand() * 3)] }))
      const mk = (it: ListItem, ex: { word: string; emoji: string }, correct: boolean) => ({
        emoji: ex.emoji,
        count: 1,
        label: ex.word,
        say: ex.word,
        correct,
        hint: english ? `تبدأ بحرف ${it.char}` : `تبدأ بـ ${it.char}`,
      })
      const choices = shuffle([mk(lesson.item, right, true), ...wrong.map((w) => mk(w.it, w.ex, false))], rand)
      qs.push({
        prompt: 'أي صورة تبدأ بحرف',
        highlight: english ? lesson.item.char : lesson.item.name,
        say: english ? `Which picture starts with ${lesson.item.char}?` : `أي صورة تبدأ بحرف ${lesson.item.name}؟`,
        choices,
      })
    }
  }
  return qs
}

// ٦ أزواج للعبة الذاكرة
export function buildPairs(lesson: Lesson) {
  const charCard = { key: 'char', emoji: '', char: lesson.item.char, label: '', count: 1 }
  const exCards = lesson.examples.map((e, i) => ({ key: `ex${i}`, emoji: e.emoji, char: '', label: e.label, count: Math.min(e.count, 4) }))
  const extras = [
    { key: 'lantern', emoji: '🏮', char: '', label: 'فانوس', count: 1 },
    { key: 'rainbow', emoji: '🌈', char: '', label: 'قوس قزح', count: 1 },
  ]
  return [charCard, ...exCards, ...extras]
}
