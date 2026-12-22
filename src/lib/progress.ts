// تقدّم الطفل — متخزّن في Supabase (جدول progress) على حساب الطفل (ضيف لحد ما يسجّل)
import { useCallback } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Activity } from './lessonLogic'
import { ensureSession, supabase } from './supabase'

type Act = Activity | 'play' | 'say' // play = الألعاب، say = قالها بصوته
type Store = Record<string, Partial<Record<Act, number>>> // play = الألعاب // درس → نشاط → نجوم (١-٣)

async function fetchProgress(): Promise<Store> {
  if (!(await ensureSession())) return {}
  const { data, error } = await supabase.from('progress').select('lesson_key, activity, stars')
  if (error) throw new Error(error.message)
  const store: Store = {}
  for (const r of data) (store[r.lesson_key] ??= {})[r.activity as Act] = r.stars
  return store
}

// مفتاح التقدّم بتاع كل درس تفاعلي في أقسام الشرح
export const activityKey = (category: string, topic: string, slug: string) => `/learn/${category}/${topic}/${slug}`

export const useAllProgress = () => useQuery({ queryKey: ['progress'], queryFn: fetchProgress, staleTime: 60_000 }).data ?? {}

export function useLessonProgress(lessonKey: string) {
  const store = useAllProgress()
  const qc = useQueryClient()
  const save = useMutation({
    mutationFn: async ({ activity, stars }: { activity: Act; stars: number }) => {
      if (!(await ensureSession())) throw new Error('مفيش حساب')
      const { error } = await supabase.rpc('save_progress', { p_lesson_key: lessonKey, p_activity: activity, p_stars: stars })
      if (error) throw new Error(error.message)
    },
    // بنحدّث الشاشة على طول، ولو الحفظ فشل بنرجّع اللي كان
    onMutate: async ({ activity, stars }) => {
      await qc.cancelQueries({ queryKey: ['progress'] })
      const prev = qc.getQueryData<Store>(['progress'])
      qc.setQueryData<Store>(['progress'], (s = {}) => {
        const old = s[lessonKey]?.[activity] ?? 0
        return stars > old ? { ...s, [lessonKey]: { ...s[lessonKey], [activity]: stars } } : s
      })
      return { prev }
    },
    onError: (err, _v, ctx) => {
      console.warn('تعذّر حفظ التقدّم:', err)
      if (ctx?.prev) qc.setQueryData(['progress'], ctx.prev)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['progress', 'stars'] }),
  })
  const { mutate } = save
  const complete = useCallback(
    (activity: Act, stars = 3) => {
      const prev = qc.getQueryData<Store>(['progress'])?.[lessonKey]?.[activity] ?? 0
      if (lessonKey && stars > prev) mutate({ activity, stars })
    },
    [lessonKey, mutate, qc],
  )
  return { done: store[lessonKey] ?? {}, complete }
}
