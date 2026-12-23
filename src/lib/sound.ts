// أصوات بسيطة من غير ملفات: نطق بصوت المتصفح + "بوب" صغير

let audioCtx: AudioContext | null = null

// إعدادات ولي الأمر: أصوات الأزرار ومستوى صوت المحتوى (٠-١)
const prefs = { clicks: true, volume: 0.8 }
export function setSoundPrefs(p: { clicks: boolean; volume: number }) {
  prefs.clicks = p.clicks
  prefs.volume = Math.min(1, Math.max(0, p.volume / 100))
  document.querySelectorAll('audio, video').forEach((m) => ((m as HTMLMediaElement).volume = prefs.volume))
}
export const contentVolume = () => prefs.volume

// صوت "بوب" لطيف لما الطفل يدوس
export function pop(pitch = 1) {
  if (!prefs.clicks) return
  try {
    audioCtx ??= new AudioContext()
    const t = audioCtx.currentTime
    const osc = audioCtx.createOscillator()
    const gain = audioCtx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(520 * pitch, t)
    osc.frequency.exponentialRampToValueAtTime(1100 * pitch, t + 0.08)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.18, t + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18)
    osc.connect(gain).connect(audioCtx.destination)
    osc.start(t)
    osc.stop(t + 0.2)
  } catch {
    // المتصفح مش بيدعم الصوت: نكمّل من غيره
  }
}

// نطق كلمة (لو الجهاز مفيهوش صوت للغة دي، مش هيحصل حاجة)
export function speak(text: string, lang: 'ar-SA' | 'en-US') {
  if (!('speechSynthesis' in window)) return
  const synth = window.speechSynthesis
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.volume = prefs.volume
  u.lang = lang
  u.rate = 0.85
  u.pitch = 1.25
  const voice = synth.getVoices().find((v) => v.lang.replace('_', '-').startsWith(lang.slice(0, 2)))
  if (voice) u.voice = voice
  synth.speak(u)
}

// قراءة جملة طويلة (للقصص) وبينادي onEnd لما الراوي يخلص — بيرجّع false لو مفيش صوت
export function narrate(text: string, onEnd: () => void) {
  if (!('speechSynthesis' in window)) return false
  const synth = window.speechSynthesis
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.volume = prefs.volume
  u.lang = 'ar-SA'
  u.rate = 0.9
  u.pitch = 1.1
  const voice = synth.getVoices().find((v) => v.lang.replace('_', '-').startsWith('ar'))
  if (voice) u.voice = voice
  u.onend = onEnd
  synth.speak(u)
  return true
}

export function hush() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel()
}

// نطق جملة وبعدين ينادي onEnd (للحوار) — بيرجّع false لو الجهاز مفيهوش صوت
export function speakThen(text: string, lang: 'ar-SA' | 'en-US', onEnd: () => void) {
  if (!('speechSynthesis' in window)) return false
  const synth = window.speechSynthesis
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.volume = prefs.volume
  u.lang = lang
  u.rate = 0.85
  const voice = synth.getVoices().find((v) => v.lang.replace('_', '-').startsWith(lang.slice(0, 2)))
  if (voice) u.voice = voice
  u.onend = onEnd
  u.onerror = onEnd
  synth.speak(u)
  return true
}

// التعرّف على الصوت (لو المتصفح بيدعمه): بيرجّع اللي الطفل قاله، أو null لو مفيش دعم/حصل خطأ
type Recognition = { lang: string; interimResults: boolean; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; start: () => void; abort: () => void }
type RecognitionCtor = new () => Recognition
export const canListen = () => {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}
export function listenOnce(lang: string, onText: (text: string | null) => void) {
  const Ctor = canListen()
  if (!Ctor) {
    onText(null)
    return () => {}
  }
  let done = false
  const finish = (t: string | null) => {
    if (done) return
    done = true
    onText(t)
  }
  try {
    const r = new Ctor()
    r.lang = lang
    r.interimResults = false
    r.onresult = (e) => finish(e.results[0]?.[0]?.transcript ?? null)
    r.onerror = () => finish(null)
    r.onend = () => finish(null)
    r.start()
    return () => r.abort()
  } catch {
    finish(null)
    return () => {}
  }
}

// هل الجملة اللي اتقالت قريبة من المطلوبة؟ (أغلب الكلمات موجودة)
export function closeEnough(said: string, target: string) {
  const words = (s: string) => s.toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/).filter(Boolean)
  const want = words(target)
  const got = new Set(words(said))
  return want.filter((w) => got.has(w)).length >= Math.ceil(want.length * 0.6)
}
