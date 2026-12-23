// لوحة الرقم السري (٤ أرقام) + "نسيت الرقم السري؟" بكلمة مرور الحساب
import { useState } from 'react'
import { m as motion } from 'motion/react'
import type { SiteBlocks } from '../../api/types'
import { checkPin, resetPinWithPassword, type PinResult } from '../../lib/settings'
import { useAccount, verifyPassword } from '../../lib/auth'
import { pop } from '../../lib/sound'

const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫']
const digits = (s: string) => s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))

// hasPin = false: مفيش رقم سري، فبنطلب كلمة مرور الحساب بدل منه
export default function PinPad({ b, hasPin, title, onOk }: { b: SiteBlocks['settings']; hasPin: boolean; title?: string; onOk: () => void }) {
  const { account } = useAccount()
  const [pin, setPin] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [shake, setShake] = useState(0)
  const [busy, setBusy] = useState(false)
  const [usePassword, setUsePassword] = useState(!hasPin)
  const [password, setPassword] = useState('')

  const fail = (r: PinResult) => {
    setMsg(r === 'locked' ? b.pin_locked : b.pin_wrong)
    setShake((n) => n + 1)
    setPin('')
  }
  const press = async (k: string) => {
    if (busy || !k) return
    pop(1.2)
    if (k === '⌫') return setPin((p) => p.slice(0, -1))
    const next = (pin + k).slice(0, 4)
    setPin(next)
    if (next.length === 4) {
      setBusy(true)
      const r = await checkPin(next)
      setBusy(false)
      if (r === 'ok') onOk()
      else fail(r)
    }
  }
  const submitPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!account?.email || !password) return
    setBusy(true)
    // لو فيه رقم سري ونسيه: بنشيله بعد ما نتأكد من كلمة المرور. لو مفيش: كلمة المرور بتكفي
    const r = hasPin ? await resetPinWithPassword(account.email, password) : (await verifyPassword(account.email, password)) ? 'wrong' : 'ok'
    setBusy(false)
    if (r === 'ok') onOk()
    else fail(r)
  }

  return (
    <motion.div key={shake} animate={shake ? { x: [0, -12, 12, -8, 8, 0] } : {}} className="mx-auto w-full max-w-xs text-center">
      <div className="text-5xl">🔐</div>
      <h2 className="mt-2 text-2xl font-extrabold text-gold-200">{title ?? b.pin_enter}</h2>
      {msg && (
        <p role="alert" className="mt-2 font-bold text-rose-300">
          {msg}
        </p>
      )}
      {usePassword ? (
        <form onSubmit={submitPassword} className="mt-5 space-y-3">
          <label className="block text-start">
            <span className="mb-1 block font-bold text-gold-200">{b.password_label}</span>
            <input
              type="password"
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-2xl border-2 border-gold-400/50 bg-night-900/70 px-4 py-3 text-lg text-white outline-none focus:border-gold-300"
            />
          </label>
          <button disabled={busy} className="btn-gold w-full rounded-full py-3 text-lg font-extrabold disabled:opacity-60">
            {busy ? '...' : '✓'}
          </button>
          {hasPin && (
            <button type="button" onClick={() => setUsePassword(false)} className="text-sm font-bold text-gold-300 underline">
              {b.pin_enter}
            </button>
          )}
        </form>
      ) : (
        <>
          <div className="my-5 flex justify-center gap-4" aria-label={b.pin_enter} aria-live="polite">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={`h-5 w-5 rounded-full border-2 border-gold-300 transition ${i < pin.length ? 'scale-110 bg-gold-300' : ''}`} />
            ))}
          </div>
          <input
            className="sr-only"
            inputMode="numeric"
            autoFocus
            aria-label={b.pin_enter}
            value={pin}
            onChange={(e) => {
              const v = digits(e.target.value).replace(/\D/g, '')
              if (v.length > pin.length) void press(v.at(-1)!)
              else setPin(v)
            }}
          />
          <div className="grid grid-cols-3 gap-3" dir="ltr">
            {keys.map((k, i) =>
              k ? (
                <button
                  key={i}
                  type="button"
                  onClick={() => press(k)}
                  aria-label={k === '⌫' ? 'امسح' : k}
                  className="h-16 rounded-2xl bg-night-900/70 text-2xl font-extrabold text-white ring-1 ring-gold-400/40 transition hover:bg-gold-300/20 active:scale-90"
                >
                  {k}
                </button>
              ) : (
                <span key={i} />
              ),
            )}
          </div>
          <button type="button" onClick={() => setUsePassword(true)} className="mt-4 text-sm font-bold text-gold-300 underline">
            {b.pin_forgot}
          </button>
        </>
      )}
    </motion.div>
  )
}
