// ملفات الأطفال: مين بيلعب دلوقتي على الجهاز ده، وإضافة/تعديل/مسح طفل
// الطفل المختار بيتبعت مع كل طلب (setChildHeader) فكل نجومه وتقدّمه بيتسجلوا باسمه
import { useSyncExternalStore } from 'react'
import { useQuery, type QueryClient } from '@tanstack/react-query'
import { setChildHeader, supabase } from './supabase'

export type Child = {
  id: string
  name: string
  avatar: string
  color: string
  age: number
  daily_minutes: number | null
  stars: number
  today_seconds: number
  week_seconds: number
  last_seen: string | null
}
export type MyChildren = { limit: number; children: Child[] }

const KEY = 'fanous:child'
type Stored = { user: string; id: string }

function read(): Stored | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Stored | null
    return s && typeof s.user === 'string' && typeof s.id === 'string' ? s : null
  } catch {
    return null
  }
}

let active = read()
setChildHeader(active?.id ?? null)
const listeners = new Set<() => void>()
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

function set(next: Stored | null) {
  active = next
  if (next) localStorage.setItem(KEY, JSON.stringify(next))
  else localStorage.removeItem(KEY)
  setChildHeader(next?.id ?? null)
  listeners.forEach((l) => l())
}

let qc: QueryClient | null = null

// بيتنادى من auth لما الحساب يتغيّر: الطفل المحفوظ لازم يكون تبع نفس الحساب
export function syncChildAccount(client: QueryClient, userId: string | null, isGuest: boolean) {
  qc = client
  if (!userId || isGuest || active?.user !== userId) {
    if (active) set(null)
  }
}

export const useActiveChildId = () => useSyncExternalStore(subscribe, () => active?.id ?? null)

// اختيار طفل: كل بيانات التقدّم بتتحمّل من جديد باسمه
export function chooseChild(userId: string, id: string | null) {
  if ((active?.id ?? null) === id) return
  set(id ? { user: userId, id } : null)
  qc?.resetQueries({ queryKey: ['progress'] })
}

async function fetchChildren(): Promise<MyChildren> {
  const { data, error } = await supabase.rpc('my_children')
  if (error) throw new Error(error.message)
  return data as unknown as MyChildren
}

export const useMyChildren = (userId: string | null | undefined) =>
  useQuery({ queryKey: ['children', userId], queryFn: fetchChildren, enabled: !!userId, staleTime: 30_000 })

const refresh = () => qc?.invalidateQueries({ queryKey: ['children'] })

const childMessages: Record<string, string> = {
  child_limit: 'وصلت للحد الأقصى لعدد الأطفال',
  bad_age: 'العمر لازم يكون من ١ لـ ١٤ سنة',
  login_required: 'لازم تسجّل دخول الأول',
}
const errorText = (e: { message: string; hint?: string }) => childMessages[e.hint ?? ''] ?? (/fetch|network/i.test(e.message) ? 'مفيش اتصال — جرّب تاني' : 'حصلت مشكلة، جرّب تاني')

export type ChildInput = { name: string; age: number; avatar: string; color: string }

export async function addChild(c: ChildInput): Promise<{ id?: string; error?: string }> {
  const { data, error } = await supabase.rpc('add_child', { p_name: c.name.trim(), p_age: c.age, p_avatar: c.avatar, p_color: c.color })
  if (error) return { error: errorText(error) }
  await refresh()
  return { id: (data as { id: string }).id }
}

export async function updateChild(id: string, c: ChildInput) {
  const birth_year = new Date().getFullYear() - c.age
  const { error } = await supabase.from('children').update({ name: c.name.trim(), birth_year, avatar: c.avatar, color: c.color }).eq('id', id)
  if (error) return errorText(error)
  await refresh()
  return null
}

export async function deleteChild(id: string) {
  const { error } = await supabase.from('children').delete().eq('id', id)
  if (error) return errorText(error)
  if (active?.id === id) set(null)
  await refresh()
  return null
}
