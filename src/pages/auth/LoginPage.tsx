import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useSiteBlock } from '../../api/queries'
import { Async } from '../../components/QueryState'
import { AuthShell, Check, Field, FormAlert, GoldButton, GoldLink, SocialButtons } from '../../components/auth/AuthUI'
import { authMessage, EMAIL_RE, login, safeNext, useAccount, withNext } from '../../lib/auth'

export default function LoginPage() {
  const block = useSiteBlock('auth')
  const { account } = useAccount()
  const navigate = useNavigate()
  const next = safeNext(useLocation().search)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tried, setTried] = useState(false)

  if (account && !busy) return <Navigate to={next} replace />

  const emailErr = tried && !EMAIL_RE.test(email.trim()) ? 'اكتب إيميل صحيح' : null
  const passErr = tried && !password ? 'اكتب كلمة المرور' : null

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    setError(null)
    if (!EMAIL_RE.test(email.trim()) || !password) return
    setBusy(true)
    const err = await login(email, password, remember)
    setBusy(false)
    if (err) return setError(authMessage(err))
    navigate(next, { replace: true })
  }

  return (
    <Async {...block}>
      {(b) => (
        <AuthShell title={b.login.title} subtitle={b.login.subtitle} badges={b.badges}>
          <form onSubmit={submit} noValidate>
            {error && <FormAlert>{error}</FormAlert>}
            <Field label="البريد الإلكتروني" icon="✉️" color="from-fuchsia-400 to-violet-700" type="email" autoComplete="email" dir="auto" value={email} onChange={(e) => setEmail(e.target.value)} error={emailErr} />
            <Field className="mt-5" label="كلمة المرور" icon="🔒" color="from-amber-300 to-orange-600" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={passErr} />
            <div className="mt-5 flex items-center justify-between gap-3 px-2">
              <Check checked={remember} onChange={setRemember}>تذكرني</Check>
              <GoldLink to="/forgot-password">نسيت كلمة المرور؟</GoldLink>
            </div>
            <GoldButton busy={busy}>تسجيل الدخول</GoldButton>
          </form>
          <SocialButtons onError={setError} next={next} />
          <p className="mt-6 text-center text-lg font-bold">
            جديد على فانوس؟ <GoldLink to={withNext('/register', next)}>أنشئ حسابك</GoldLink>
          </p>
        </AuthShell>
      )}
    </Async>
  )
}

