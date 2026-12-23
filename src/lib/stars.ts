// ملخص نجوم الطفل لصفحة "نجومي" — بيتحسب في Supabase (my_stars)
import { useQuery } from '@tanstack/react-query'
import { ensureSession, mediaUrl, supabase } from './supabase'

export type Level = { rank: number; title: string; icon: string; min_stars: number }
export type Badge = { slug: string; title: string; description: string; icon: string; goal: number; value: number; earned: boolean }
export type MyStars = {
  stars: number
  lessons: number
  games: number
  cartoons: number
  level: Level | null
  next_level: Level | null
  categories: { slug: string; title: string; image: string; stars: number; lessons: number }[]
  recent: { category: string; topic: string; title: string; image: string }[]
  badges: Badge[]
}

const empty: MyStars = { stars: 0, lessons: 0, games: 0, cartoons: 0, level: null, next_level: null, categories: [], recent: [], badges: [] }

async function fetchMyStars(): Promise<MyStars> {
  if (!(await ensureSession())) return empty
  const { data, error } = await supabase.rpc('my_stars')
  if (error) throw new Error(error.message)
  const d = data as unknown as MyStars
  return {
    ...d,
    categories: d.categories.map((c) => ({ ...c, image: mediaUrl(c.image)! })),
    recent: d.recent.map((r) => ({ ...r, image: mediaUrl(r.image)! })),
  }
}

// تحت مفتاح progress عشان يتحدّث لوحده لما الطفل ياخد نجوم جديدة
export const useMyStars = () => useQuery({ queryKey: ['progress', 'stars'], queryFn: fetchMyStars, staleTime: 30_000 })

// كل المستويات (للشهادات)
export const useLevels = () =>
  useQuery({
    queryKey: ['levels'],
    queryFn: async () => {
      const { data, error } = await supabase.from('levels').select('*').order('min_stars')
      if (error) throw new Error(error.message)
      return data as Level[]
    },
  })
