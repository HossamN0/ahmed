import { useState, type FormEvent } from 'react'
import { useSiteBlock } from '../../api/queries'
import { Async } from '../../components/QueryState'
import { AuthShell, Field, FormAlert, GoldButton, GoldLink } from '../../components/auth/AuthUI'
import { authMessage, EMAIL_RE, sendReset } from '../../lib/auth'

export default function ForgotPasswordPage() {
  const block = useSiteBlock('auth')
  const [email, setEmail] = useState('')
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const emailErr = tried && !EMAIL_RE.test(email.trim()) ? 'اكتب إيميل صحيح' : null

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    setError(null)
    if (!EMAIL_RE.test(email.trim())) return
    setBusy(true)
    const err = await sendReset(email)
    setBusy(false)
    if (err) return setError(authMessage(err))
    setSent(true)
  }

  return (
    <Async {...block}>
      {(b) => (
        <AuthShell title={b.forgot.title} subtitle={b.forgot.subtitle} badges={b.badges}>
          <form onSubmit={submit} noValidate>
            {error && <FormAlert>{error}</FormAlert>}
            {/* نفس الرسالة سواء الإيميل له حساب أو لأ — علشان محدش يعرف مين مسجّل */}
            {sent && <FormAlert kind="ok">لو الإيميل ده عنده حساب، هيوصله رابط تغيير كلمة المرور خلال دقايق 💌</FormAlert>}
            <Field label="البريد الإلكتروني" icon="✉️" color="from-fuchsia-400 to-violet-700" type="email" autoComplete="email" dir="auto" value={email} onChange={(e) => setEmail(e.target.value)} error={emailErr} />
            <GoldButton busy={busy}>{sent ? 'ابعت تاني' : 'ابعت الرابط'}</GoldButton>
          </form>
          <p className="mt-6 text-center text-lg font-bold">
            افتكرتها؟ <GoldLink to="/login">سجّل الدخول</GoldLink>
          </p>
        </AuthShell>
      )}
    </Async>
  )
}
