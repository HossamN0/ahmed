import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSiteBlock } from '../../api/queries'
import { Async, PageLoading } from '../../components/QueryState'
import { AuthShell, Field, FormAlert, GoldButton, GoldLink } from '../../components/auth/AuthUI'
import { authMessage, passwordProblem, updatePassword, useAccount } from '../../lib/auth'

// بنقرا الخطأ من الرابط (لو الرابط قديم أو اتستخدم قبل كده) قبل ما Supabase يمسحه
const linkError = new URLSearchParams(window.location.hash.slice(1)).get('error_code')

export default function ResetPasswordPage() {
  const block = useSiteBlock('auth')
  const { account, ready } = useAccount()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  if (!ready) return <PageLoading />

  const passErr = tried ? passwordProblem(password) : null
  const confirmErr = tried && confirm !== password ? 'كلمتين المرور مش زي بعض' : null

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    setError(null)
    if (passwordProblem(password) || confirm !== password) return
    setBusy(true)
    const err = await updatePassword(password)
    setBusy(false)
    if (err) return setError(authMessage(err))
    setDone(true)
    setTimeout(() => navigate('/', { replace: true }), 1800)
  }

  return (
    <Async {...block}>
      {(b) => (
        <AuthShell title={b.reset.title} subtitle={b.reset.subtitle} badges={b.badges}>
          {!account ? (
            <div className="text-center">
              <FormAlert>{linkError ? 'الرابط ده انتهى أو اتستخدم قبل كده' : 'افتح الصفحة دي من الرابط اللي وصلك على الإيميل'}</FormAlert>
              <GoldLink to="/forgot-password">اطلب رابط جديد</GoldLink>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-4">
              {error && <FormAlert>{error}</FormAlert>}
              {done && <FormAlert kind="ok">تمام! كلمة المرور اتغيّرت ✨</FormAlert>}
              <Field label="كلمة المرور الجديدة" icon="🔒" color="from-amber-300 to-orange-600" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} error={passErr} />
              <Field label="تأكيد كلمة المرور" icon="🔐" color="from-teal-300 to-teal-700" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={confirmErr} />
              <GoldButton busy={busy || done}>حفظ كلمة المرور</GoldButton>
            </form>
          )}
        </AuthShell>
      )}
    </Async>
  )
}
