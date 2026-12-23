// الاتصال بـ Supabase — البيانات بتيجي من .env.local (شوف .env.example)
import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

export const supabaseConfigured = Boolean(url && key)

// "تذكرني": لو مش متعلّمة الجلسة بتتحفظ في sessionStorage وبتتمسح لما التاب يتقفل
const REMEMBER = 'fanous:remember'
export const setRemember = (on: boolean) => localStorage.setItem(REMEMBER, on ? '1' : '0')
const other = (s: Storage) => (s === localStorage ? sessionStorage : localStorage)
const sessionStore = {
  getItem: (k: string) => sessionStorage.getItem(k) ?? localStorage.getItem(k),
  setItem: (k: string, v: string) => {
    const s = localStorage.getItem(REMEMBER) === '0' ? sessionStorage : localStorage
    s.setItem(k, v)
    other(s).removeItem(k)
  },
  removeItem: (k: string) => {
    localStorage.removeItem(k)
    sessionStorage.removeItem(k)
  },
}

// الطفل اللي بيلعب دلوقتي: بيتبعت مع كل طلب، والقاعدة بتتأكد إنه تبع الحساب (current_child)
let childId: string | null = null
export const setChildHeader = (id: string | null) => {
  childId = id
}
const withChild: typeof fetch = (input, init) => {
  if (!childId) return fetch(input, init)
  const headers = new Headers(init?.headers)
  headers.set('x-child-id', childId)
  return fetch(input, { ...init, headers })
}

export const supabase = createClient<Database>(url ?? 'http://localhost', key ?? 'missing-key', {
  auth: { persistSession: true, autoRefreshToken: true, storage: sessionStore },
  global: { fetch: withChild },
  // إعادة المحاولة بتتعمل في react-query بس (علشان رسالة الخطأ متتأخرش)
  db: { retry: false },
})

// صور المحتوى في باكت media
export const mediaUrl = (path?: string | null) => (path ? (/^https?:\/\//.test(path) ? path : `${url}/storage/v1/object/public/media/${path}`) : undefined)

// كل زائر بياخد حساب ضيف تلقائي (علشان تقدّمه يتحفظ)، ولما يسجّل بعدين الحساب بيتربط بيه
let sessionPromise: Promise<string | null> | null = null
export function ensureSession() {
  sessionPromise ??= (async () => {
    const { data } = await supabase.auth.getSession()
    if (data.session) return data.session.user.id
    setRemember(true) // حساب الضيف دايمًا بيفضل محفوظ
    const { data: anon, error } = await supabase.auth.signInAnonymously()
    if (error) {
      console.warn('تعذّر إنشاء حساب ضيف:', error.message)
      sessionPromise = null
      return null
    }
    return anon.user?.id ?? null
  })()
  return sessionPromise
}

// بعد تسجيل الخروج بنبدأ حساب ضيف جديد
export const resetSession = () => {
  sessionPromise = null
}
