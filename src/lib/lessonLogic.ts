// منطق الدرس (الأسئلة واللعبة) — البيانات نفسها جاية من Supabase
import type { CountNoun, Example, ListItem, TopicList } from '../api/types'

export type Choice = Example & { say: string; label: string; correct: boolean; hint: string }
export type Question = { prompt: string; highlight: string; say: string; choices: Choice[] }
export type LessonExample = Example & { label: string; say: string }

export type Lesson = {
  list: TopicList
  item: ListItem
  index: number
  base: string
  title: string
  subtitle: string
  examples: LessonExample[]
  next?: { title: string; to: string }
  chooseTitle: string
  numbers: boolean
  nouns: CountNoun[]
}

export const ACTIVITIES = ['watch', 'listen', 'trace', 'choose', 'game'] as const
export type Activity = (typeof ACTIVITIES)[number]

// قواعد العدّ بالعربي (٣-١٠ بالمؤنث لأن الأسماء مؤنثة)
const COUNT_FEM = ['', '', '', 'ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثماني', 'تسع', 'عشر']
export const countPhrase = (n: number, noun: CountNoun) => (n === 1 ? noun.one : n === 2 ? noun.two : `${COUNT_FEM[n]} ${noun.many}`)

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

export function buildLesson(list: TopicList, slug: string | undefined, nouns: CountNoun[]): Lesson | undefined {
  const index = list.items.findIndex((it) => it.slug === slug)
  if (index < 0) return
  const item = list.items[index]
  const nextItem = list.items[index + 1]
  return {
    list,
    item,
    index,
    base: `/learn/${list.category}/${list.topic}/${item.slug}`,
    numbers: list.kind === 'numbers',
    nouns,
    examples: item.examples.map((e) => ({ ...e, label: e.word, say: e.word })),
    title: item.lessonTitle,
    subtitle: item.lessonSubtitle,
    chooseTitle: list.chooseTitle,
    next: nextItem ? { title: nextItem.lessonTitle, to: `/learn/${list.category}/${list.topic}/${nextItem.slug}` } : undefined,
  }
}

// ٥ أسئلة لنشاط "عدّ واختر" / "اختر الصورة"
export function buildQuestions(lesson: Lesson): Question[] {
  const rand = seeded(lesson.index * 97 + lesson.list.items.length * 13 + 7)
  const english = lesson.list.lang === 'en-US'
  const qs: Question[] = []
  for (let q = 0; q < 5; q++) {
    if (lesson.numbers) {
      const n = Number(lesson.item.slug)
      const noun = lesson.nouns[q % lesson.nouns.length]
      const others = shuffle(
        Array.from({ length: lesson.list.items.length }, (_, i) => i + 1).filter((x) => x !== n),
        rand,
      ).slice(0, 2)
      const choices = shuffle([n, ...others], rand).map((c) => ({
        emoji: noun.emoji,
        count: c,
        word: countPhrase(c, noun),
        label: countPhrase(c, noun),
        say: countPhrase(c, noun),
        correct: c === n,
        hint: `فيها ${ar(c)}`,
      }))
      const phrase = countPhrase(n, noun)
      qs.push({ prompt: 'أي مجموعة فيها', highlight: phrase, say: `أي مجموعة فيها ${phrase}؟`, choices })
    } else {
      const right = lesson.item.examples[q % lesson.item.examples.length]
      const pool = lesson.list.items.filter((_, i) => i !== lesson.index)
      const wrong = shuffle(pool, rand)
        .slice(0, 2)
        .map((it) => ({ it, ex: it.examples[Math.floor(rand() * it.examples.length)] }))
      const mk = (it: ListItem, ex: Example, correct: boolean) => ({
        ...ex,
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
