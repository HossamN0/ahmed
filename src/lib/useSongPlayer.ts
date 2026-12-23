// مشغّل الأناشيد: عنصر audio واحد للصفحة كلها
import { useCallback, useEffect, useRef, useState } from 'react'
import type { FunItem, Lyric } from '../api/types'
import { useFunMedia } from '../api/queries'
import { useLessonProgress } from './progress'
import { useTrack } from './track'
import { contentVolume } from './sound'

export function useSongPlayer(items: FunItem[], canPlay: (it: FunItem) => boolean) {
  const audio = useRef<HTMLAudioElement | null>(null)
  const [current, setCurrent] = useState<FunItem | null>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [repeat, setRepeat] = useState(false)
  const [muted, setMuted] = useState(false)
  const media = useFunMedia(current?.id, !!current && canPlay(current))
  const { complete } = useLessonProgress(current ? `fun:songs:${current.slug}` : '')
  useTrack(current && playing ? { kind: 'song', ref: `fun:songs:${current.slug}`, title: current.title, category: 'songs', image: current.image } : null)

  // عنصر الصوت بيتعمل مرة واحدة
  useEffect(() => {
    const a = new Audio()
    a.volume = contentVolume()
    a.preload = 'auto'
    audio.current = a
    const onTime = () => setTime(a.currentTime)
    const onMeta = () => setDuration(a.duration || 0)
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    a.addEventListener('timeupdate', onTime)
    a.addEventListener('loadedmetadata', onMeta)
    a.addEventListener('play', onPlay)
    a.addEventListener('pause', onPause)
    return () => {
      a.pause()
      a.src = ''
      audio.current = null
    }
  }, [])

  // لما الرابط يوصل نبدأ
  const url = media.data?.url
  useEffect(() => {
    const a = audio.current
    if (!a || !url) return
    a.src = url
    setTime(0)
    a.play().catch(() => setPlaying(false))
  }, [url])

  useEffect(() => {
    if (audio.current) audio.current.muted = muted
  }, [muted])

  const playable = items.filter(canPlay)
  const next = useCallback(() => {
    if (!current || !playable.length) return
    const i = playable.findIndex((x) => x.id === current.id)
    setCurrent(playable[(i + 1) % playable.length])
  }, [current, playable])

  // لما الأنشودة تخلص: نجمة + التكرار أو اللي بعدها
  useEffect(() => {
    const a = audio.current
    if (!a) return
    const onEnd = () => {
      complete('listen', 3)
      if (repeat) {
        a.currentTime = 0
        a.play()
      } else next()
    }
    a.addEventListener('ended', onEnd)
    return () => a.removeEventListener('ended', onEnd)
  }, [repeat, next, complete])

  const select = (it: FunItem) => {
    if (current?.id === it.id) return toggle()
    audio.current?.pause()
    setTime(0)
    setDuration(it.seconds)
    setCurrent(it)
  }
  const toggle = () => {
    const a = audio.current
    if (!a || !a.src) return
    if (a.paused) a.play()
    else a.pause()
  }
  const seek = (t: number) => {
    if (audio.current) audio.current.currentTime = t
  }

  const lyrics: Lyric[] = media.data?.lyrics ?? []
  const line = [...lyrics].reverse().find((l) => l.t <= time + 0.15)?.line ?? null

  return {
    current,
    playing,
    loading: !!current && media.isLoading,
    error: media.error,
    time,
    duration: duration || current?.seconds || 0,
    repeat,
    muted,
    line,
    lyrics,
    select,
    toggle,
    next,
    seek,
    setRepeat,
    setMuted,
  }
}
export type SongPlayer = ReturnType<typeof useSongPlayer>
