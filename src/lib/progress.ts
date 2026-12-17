// تقدّم الطفل في الدروس — متخزّن في المتصفح دلوقتي، وهيتنقل لـ Supabase في مرحلة الباك إند
import { useCallback, useSyncExternalStore } from 'react'
import type { Activity } from '../data/lessons'

const KEY = 'fanous:progress'
type Store = Record<string, Partial<Record<Activity, number>>> // نشاط → عدد النجوم (١-٣)

const listeners = new Set<() => void>()
let cache: Store | null = null

function read(): Store {
  if (cache) return cache
  try {
    cache = JSON.parse(localStorage.getItem(KEY) || '{}')
  } catch {
    cache = {}
  }
  return cache!
}

function write(next: Store) {
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // التخزين مقفول (وضع خاص مثلًا): نكمّل من غير حفظ
  }
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

// كل التقدّم (لصفحات القوايم اللي محتاجة تعرف كذا درس مرة واحدة)
export const useAllProgress = () => useSyncExternalStore(subscribe, read)

export function useLessonProgress(lessonKey: string) {
  const store = useAllProgress()
  const done = store[lessonKey] ?? {}
  const complete = useCallback(
    (activity: Activity, stars = 3) => {
      const cur = read()
      const prev = cur[lessonKey]?.[activity] ?? 0
      if (stars <= prev) return
      write({ ...cur, [lessonKey]: { ...cur[lessonKey], [activity]: stars } })
    },
    [lessonKey],
  )
  return { done, complete }
}
