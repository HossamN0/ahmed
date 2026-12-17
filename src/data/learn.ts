// بيانات مؤقتة — هتتبدل بـ Supabase في مرحلة الباك إند
import type { ContentItem } from './content'

export type LearnCategory = {
  slug: string
  title: string
  image: string
}

// الترتيب زي التصميم (من اليمين للشمال)
export const learnCategories: LearnCategory[] = [
  { slug: 'islamic-stories', title: 'موسوعة القصص الإسلامية', image: '/img/learn/cat-islamic.png' },
  { slug: 'arabic', title: 'اللغة العربية', image: '/img/learn/cat-arabic.png' },
  { slug: 'english', title: 'اللغة الإنجليزية', image: '/img/learn/cat-english.png' },
  { slug: 'math', title: 'الرياضيات', image: '/img/learn/cat-math.png' },
  { slug: 'science', title: 'العلوم والاكتشاف', image: '/img/learn/cat-science.png' },
]

export const featuredLessons: ContentItem[] = [
  { id: 'prophet-ishaq', title: 'قصة إسحاق عليه السلام', tags: ['قصص الأنبياء', '٤٥ دقيقة'], duration: '٠٨:٤٥', thumbnail: '/img/learn/lesson-ishaq.jpg', to: '/learn/islamic-stories/prophets/ishaq' },
  { id: 'arabic-letters', title: 'حروف العربية', tags: ['لغة عربية', 'للمبتدئين'], duration: '٠٦:٢٠', thumbnail: '/img/learn/lesson-arabic-letters.jpg', to: '/learn/arabic/letters' },
  { id: 'fun-numbers', title: 'أرقام ممتعة', tags: ['رياضيات', 'أطفال'], duration: '٠٥:٣٠', thumbnail: '/img/learn/lesson-numbers.jpg', to: '/learn/math/numbers' },
]
