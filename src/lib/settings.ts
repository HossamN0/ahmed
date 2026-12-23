// إعدادات ولي الأمر + الرقم السري + فتح منطقة ولي الأمر مؤقتًا + الدقايق الزيادة
import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from './supabase'
import { setSoundPrefs } from './sound'

export type Settings = {
  bedtime_on: boolean
  bedtime: string // "20:00:00"
  wake_time: string
  hide_games_school: boolean
  click_sounds: boolean
  volume: number
  weekly_report: boolean
  renew_alert: boolean
  time_alert: boolean
  pin_for_parent: boolean
  pin_for_payment: boolean
  has_pin: boolean
}

export function useSettings(userId: string | null | undefined) {
  const q = useQuery({
    queryKey: ['settings', userId],
    enabled: !!userId,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('my_settings')
      if (error) throw new Error(error.message)
      return data as unknown as Settings
    },
  })
  // الأصوات بتتطبق على الجهاز أول ما الإعدادات توصل
  const s = q.data
  useEffect(() => {
    if (s) setSoundPrefs({ clicks: s.click_sounds, volume: s.volume })
  }, [s])
  return q
}

export function useSaveSettings() {
  const qc = useQueryClient()
  return async (p: Partial<Settings>) => {
    const { has_pin: _ignore, ...rest } = p
    void _ignore
    const { error } = await supabase.rpc('save_settings', { p: rest })
    if (error) return 'حصلت مشكلة، جرّب تاني'
    await qc.invalidateQueries({ queryKey: ['settings'] })
    return null
  }
}

export type PinResult = 'ok' | 'wrong' | 'locked' | 'no_pin' | 'bad_pin' | 'reauth' | 'error'

export async function checkPin(pin: string): Promise<PinResult> {
  const { data, error } = await supabase.rpc('check_pin', { p_pin: pin })
  return error ? 'error' : (data as PinResult)
}

export async function setPin(oldPin: string | null, newPin: string | null): Promise<PinResult> {
  const { data, error } = await supabase.rpc('set_pin', { p_old: oldPin ?? '', p_new: newPin as string })
  return error ? 'error' : (data as PinResult)
}

// نسيت الرقم السري: بنتأكد من كلمة مرور الحساب (بتعمل جلسة جديدة) وبعدين بنشيله
export async function resetPinWithPassword(email: string, password: string): Promise<PinResult> {
  const { error: e1 } = await supabase.auth.signInWithPassword({ email, password })
  if (e1) return 'wrong'
  const { data, error } = await supabase.rpc('reset_pin_with_password')
  return error ? 'error' : (data as PinResult)
}

// منطقة ولي الأمر بتفضل مفتوحة ١٥ دقيقة بعد الرقم السري (في التاب ده بس)
const UNLOCK = 'fanous:parent-unlock'
export const isUnlocked = () => Number(sessionStorage.getItem(UNLOCK) ?? 0) > Date.now()
export const unlockParent = () => sessionStorage.setItem(UNLOCK, String(Date.now() + 15 * 60_000))
export const lockParent = () => sessionStorage.removeItem(UNLOCK)

// الدقايق اللي ولي الأمر زوّدها النهارده لطفل
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' })
const extraKey = (child: string) => `fanous:extra:${child}:${today()}`
export const extraMinutes = (child: string) => Number(localStorage.getItem(extraKey(child)) ?? 0)
export const addExtraMinutes = (child: string, m: number) => localStorage.setItem(extraKey(child), String(extraMinutes(child) + m))

// الوقت دلوقتي بتوقيت مصر بالدقايق من نص الليل، ويوم الأسبوع (٠ = الحد)
export function cairoNow() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' }).formatToParts(new Date())
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  return { minutes: Number(get('hour')) * 60 + Number(get('minute')), weekday: days.indexOf(get('weekday')) }
}
export const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + (m || 0)
}
// جوه فترة النوم؟ (ممكن تعدّي نص الليل: ٨ بالليل لـ ٦ الصبح)
export function inBedtime(s: Pick<Settings, 'bedtime_on' | 'bedtime' | 'wake_time'>, now = cairoNow().minutes) {
  if (!s.bedtime_on) return false
  const a = toMinutes(s.bedtime), b = toMinutes(s.wake_time)
  return a <= b ? now >= a && now < b : now >= a || now < b
}
export const isSchoolDay = (weekday = cairoNow().weekday) => weekday >= 0 && weekday <= 4
