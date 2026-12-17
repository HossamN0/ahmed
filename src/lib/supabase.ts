// الاتصال بـ Supabase — البيانات بتيجي من .env.local (شوف .env.example)
import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

export const supabaseConfigured = Boolean(url && key)

export const supabase = createClient<Database>(url ?? 'http://localhost', key ?? 'missing-key', {
  auth: { persistSession: true, autoRefreshToken: true },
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
