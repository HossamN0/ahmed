// بيانات مؤقتة — هتتبدل بـ Supabase في مرحلة الباك إند
export type ContentItem = {
  id: string
  title: string
  tags: string[]
  duration: string
  thumbnail: string
  to?: string // رابط الصفحة لو موجودة
}

export const latestContent: ContentItem[] = [
  { id: 'numbers-story', title: 'حكاية الأرقام الممتعة', tags: ['رياضيات', 'أطفال'], duration: '٠٥:٢٤', thumbnail: '/img/thumb-numbers.jpg' },
  { id: 'space-trip', title: 'رحلة إلى الفضاء', tags: ['علوم', 'استكشاف'], duration: '٠٤:١٠', thumbnail: '/img/thumb-space.jpg' },
  { id: 'letters-colors', title: 'حروف وألوان', tags: ['لغة عربية', 'إبداع'], duration: '٠٦:٣٥', thumbnail: '/img/thumb-letters.jpg' },
]
