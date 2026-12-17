import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import { useSiteBlock } from '../../api/queries'
import { Async } from '../../components/QueryState'
import { AuthShell, Check, Field, FormAlert, GoldButton, GoldLink, SocialButtons } from '../../components/auth/AuthUI'
import { authMessage, EMAIL_RE, normalizePhone, passwordProblem, PHONE_RE, register, safeNext, useAccount, withNext } from '../../lib/auth'

const empty = { parentName: '', email: '', phone: '', password: '', confirm: '' }

export default function RegisterPage() {
  const block = useSiteBlock('auth')
  const { account } = useAccount()
  const next = safeNext(useLocation().search)
  const [f, setF] = useState(empty)
  const [agree, setAgree] = useState(false)
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)

  if (account && !sentTo) return <Navigate to={next} replace />

  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }))
  const phone = normalizePhone(f.phone)
  const errs = {
    parentName: !f.parentName.trim() ? 'اكتب اسم ولي الأمر' : f.parentName.trim().length > 80 ? 'الاسم طويل أوي' : null,
    email: !EMAIL_RE.test(f.email.trim()) ? 'اكتب إيميل صحيح' : null,
    phone: phone && !PHONE_RE.test(phone) ? 'رقم الجوال مش صحيح' : null,
    password: passwordProblem(f.password),
    confirm: f.confirm !== f.password ? 'كلمتين المرور مش زي بعض' : null,
    agree: !agree ? 'لازم توافق على الشروط علشان تكمل' : null,
  }
  const show = (k: keyof typeof errs) => (tried ? errs[k] : null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    setError(null)
    if (Object.values(errs).some(Boolean)) return
    setBusy(true)
    const { error: err, needsConfirm } = await register({ parentName: f.parentName, email: f.email, phone, password: f.password, next })
    setBusy(false)
    if (err) return setError(authMessage(err))
    if (needsConfirm) setSentTo(f.email.trim())
  }

  return (
    <Async {...block}>
      {(b) => (
        <AuthShell title={b.register.title} subtitle={b.register.subtitle} badges={b.badges}>
          {sentTo ? (
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} role="status" className="py-4 text-center">
              <motion.div animate={{ y: [0, -10, 0], rotate: [-8, 8, -8] }} transition={{ duration: 2, repeat: Infinity }} className="text-7xl">
                💌
              </motion.div>
              <h2 className="text-glow mt-3 text-3xl font-extrabold">بعتنا لك رسالة!</h2>
              <p className="mt-2 text-lg text-gold-100">
                افتح الإيميل اللي وصل على <b dir="ltr">{sentTo}</b> ودوس على زرار التأكيد علشان حسابك يشتغل.
              </p>
              <p className="mt-2 text-sm text-lilac">مش لاقيها؟ بُص في الـ Spam.</p>
            </motion.div>
          ) : (
            <>
              <form onSubmit={submit} noValidate className="space-y-4">
                {error && <FormAlert>{error}</FormAlert>}
                <Field label="اسم ولي الأمر" icon="👤" color="from-sky-400 to-blue-700" autoComplete="name" maxLength={80} value={f.parentName} onChange={set('parentName')} error={show('parentName')} />
                <Field label="البريد الإلكتروني" icon="✉️" color="from-fuchsia-400 to-violet-700" type="email" autoComplete="email" dir="auto" value={f.email} onChange={set('email')} error={show('email')} />
                <Field label="رقم الجوال (اختياري)" icon="📱" color="from-green-400 to-emerald-700" type="tel" inputMode="tel" autoComplete="tel" dir="auto" value={f.phone} onChange={set('phone')} error={show('phone')} />
                <Field label="كلمة المرور" icon="🔒" color="from-amber-300 to-orange-600" type="password" autoComplete="new-password" value={f.password} onChange={set('password')} error={show('password')} />
                <Field label="تأكيد كلمة المرور" icon="🔐" color="from-teal-300 to-teal-700" type="password" autoComplete="new-password" value={f.confirm} onChange={set('confirm')} error={show('confirm')} />
                <GoldButton busy={busy}>إنشاء الحساب</GoldButton>
              </form>
              <SocialButtons onError={setError} next={next} />
              <div className="mt-5 flex justify-center">
                <Check checked={agree} onChange={setAgree}>
                  أوافق على <GoldLink to="/terms">الشروط</GoldLink> و<GoldLink to="/privacy">سياسة الخصوصية</GoldLink>
                </Check>
              </div>
              {show('agree') && <p className="mt-1 text-center text-sm font-bold text-rose-300">{show('agree')}</p>}
            </>
          )}
          <p className="mt-6 text-center text-lg font-bold">
            لديك حساب بالفعل؟ <GoldLink to={withNext('/login', next)}>سجّل الدخول</GoldLink>
          </p>
        </AuthShell>
      )}
    </Async>
  )
}
