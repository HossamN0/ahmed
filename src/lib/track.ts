// سجل نشاط الطفل لتقارير ولي الأمر: فتح إيه، وقعد فيه قد إيه (بس والصفحة قدّامه)
import { useEffect } from 'react'
import { ensureSession, supabase } from './supabase'

export type TrackKind = 'lesson' | 'story' | 'vocab' | 'concept' | 'song' | 'cartoon' | 'game' | 'activity' | 'worksheet'
export type TrackInfo = { kind: TrackKind; ref: string; title: string; category: string; image?: string | null }

const BEAT = 30 // كل كام ثانية نبعت الوقت

export async function send(t: TrackInfo, seconds: number, open: boolean) {
  if (!(await ensureSession())) return
  const { error } = await supabase.rpc('track_activity', {
    p_kind: t.kind,
    p_ref: t.ref,
    p_title: t.title,
    p_category: t.category,
    p_image: t.image ?? '',
    p_seconds: Math.round(seconds),
    p_open: open,
  })
  if (error) console.warn('تعذّر تسجيل النشاط:', error.message)
}

// info = null لحد ما بيانات الصفحة توصل
export function useTrack(info: TrackInfo | null) {
  const key = info ? `${info.kind}|${info.ref}|${info.title}` : ''
  useEffect(() => {
    if (!info) return
    const t = info
    let since = document.visibilityState === 'visible' ? Date.now() : 0
    let pending = 0
    void send(t, 0, true)

    const collect = () => {
      if (since) {
        pending += (Date.now() - since) / 1000
        since = Date.now()
      }
    }
    const flush = () => {
      collect()
      const s = Math.min(pending, 120)
      if (s >= 1) void send(t, s, false)
      pending = 0
    }
    const timer = setInterval(flush, BEAT * 1000)
    const onVis = () => {
      if (document.visibilityState === 'visible') since = Date.now()
      else {
        flush()
        since = 0
      }
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVis)
      flush()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
}
