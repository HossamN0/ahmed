// نسيت كلمة السر: الخطوات على جنب، الفورم في النص، وملاحظة الأمان وحالة الإرسال على الجنب التاني
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, m as motion } from 'motion/react'
import { useSiteBlock } from '../../api/queries'
import { Async } from '../../components/QueryState'
import Mascot from '../../components/fx/Mascot'
import { authMessage, EMAIL_RE, sendReset } from '../../lib/auth'
import { ar } from '../../lib/storyFormat'

export default function ForgotPasswordPage() {
  const block = useSiteBlock('forgot')
  const [email, setEmail] = useState('')
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const emailErr = tried && !EMAIL_RE.test(email.trim()) ? 'اكتب إيميل صحيح' : null

  const submit = async (e?: FormEvent) => {
    e?.preventDefault()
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
        <div className="pb-8 pt-6">
          <header className="flex flex-wrap items-end justify-between gap-4 border-b border-gold-400/40 pb-4">
            <div>
              <h1 className="text-glow text-3xl font-extrabold text-gold-200 sm:text-4xl">{b.page_title}</h1>
              <p className="mt-1 text-lilac">{b.page_subtitle}</p>
            </div>
            <Link to="/login" className="rounded-full border-2 border-gold-400/70 px-5 py-2 font-extrabold text-gold-200 transition hover:scale-105">
              {b.back_login}
            </Link>
          </header>

          <div className="mt-6 grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)_16rem]">
            {/* الخطوات */}
            <aside className="glass-gold order-2 self-start rounded-[2rem] p-5 lg:order-1">
              <h2 className="mb-4 text-xl font-extrabold text-gold-200">{b.steps_title}</h2>
              <ol className="relative space-y-6">
                {b.steps.map((s, i) => (
                  <li key={i} className="relative flex gap-3">
                    {i < b.steps.length - 1 && <span className="absolute start-[1.2rem] top-11 h-[calc(100%-1rem)] w-0.5 bg-gold-400/50" aria-hidden />}
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold-300 text-lg font-extrabold text-night-900 ring-4 ring-gold-300/25">{ar(i + 1)}</span>
                    <div>
                      <p className="font-extrabold text-white">{s.title}</p>
                      <p className="text-sm text-lilac">{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-6 rounded-2xl border border-gold-400/40 bg-night-900/60 p-3">
                <p className="font-extrabold text-gold-200">{b.no_mail_title}</p>
                <p className="text-sm text-lilac">{b.no_mail_body}</p>
              </div>
            </aside>

            {/* الفورم */}
            <div className="order-1 space-y-4 lg:order-2">
              <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="rounded-[2rem] bg-gold-100 p-6 text-center text-night-900 shadow-[0_20px_60px_rgb(0_0_0/.4)] sm:p-8">
                <Mascot className="mx-auto h-28 w-28" />
                <h2 className="mt-2 text-3xl font-extrabold">{b.title}</h2>
                <p className="mx-auto mt-2 max-w-sm text-night-700">{b.body}</p>
                <form onSubmit={submit} noValidate className="mx-auto mt-6 max-w-md space-y-4 text-start">
                  {error && (
                    <p role="alert" className="rounded-2xl bg-rose-100 px-4 py-2 font-bold text-rose-700">
                      {error}
                    </p>
                  )}
                  <label className="block">
                    <span className="mb-1.5 block font-extrabold">{b.email_label}</span>
                    <input
                      type="email"
                      autoComplete="email"
                      dir="auto"
                      placeholder={b.email_placeholder}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-invalid={!!emailErr}
                      className="w-full rounded-2xl border-2 border-gold-500/60 bg-white px-4 py-3 text-lg outline-none transition focus:border-gold-500 focus:shadow-[0_0_0_4px_rgb(255_201_40/.3)]"
                    />
                    {emailErr && <span className="mt-1 block text-sm font-bold text-rose-600">{emailErr}</span>}
                  </label>
                  <button disabled={busy} className="btn-gold w-full rounded-full py-3.5 text-xl font-extrabold transition hover:scale-[1.02] active:scale-95 disabled:opacity-60">
                    {busy ? '...' : b.send}
                  </button>
                </form>
                <p className="mt-5 text-night-700">{b.remember}</p>
                <Link to="/login" className="mt-1 inline-block border-b-2 border-gold-500 pb-0.5 text-lg font-extrabold">
                  {b.back_login}
                </Link>
                <p className="mt-5 rounded-2xl bg-gold-200/60 px-4 py-2.5 text-sm text-night-700">{b.privacy_note}</p>
              </motion.div>

              <div className="glass-gold flex flex-wrap items-center justify-between gap-3 rounded-3xl px-5 py-4">
                <div>
                  <p className="font-extrabold text-gold-200">{b.no_account_title}</p>
                  <p className="text-sm text-lilac">{b.no_account_body}</p>
                </div>
                <Link to="/register" className="rounded-full border-2 border-gold-400/70 px-5 py-2 font-extrabold text-gold-200 transition hover:scale-105">
                  {b.no_account_cta}
                </Link>
              </div>
            </div>

            {/* الأمان + حالة الإرسال */}
            <aside className="order-3 space-y-4 self-start">
              <div className="glass-gold rounded-[2rem] p-5">
                <h2 className="mb-3 flex items-center gap-2 text-xl font-extrabold text-gold-200">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-gold-300 text-lg">🔒</span>
                  {b.security_title}
                </h2>
                <ul className="space-y-2">
                  {b.security_points.map((p) => (
                    <li key={p} className="flex gap-2 text-sm text-gold-100">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gold-300" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              <AnimatePresence>
                {sent && (
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} role="status" className="rounded-[2rem] border-2 border-green-400/60 bg-green-900/40 p-5">
                    <div className="flex items-center gap-3">
                      <span className="grid h-12 w-12 place-items-center rounded-full bg-green-400 text-2xl text-night-900">✓</span>
                      <p className="text-xl font-extrabold text-white">{b.sent_title}</p>
                    </div>
                    <p className="mt-2 text-sm text-green-100">{b.sent_body}</p>
                    <button onClick={() => submit()} disabled={busy} className="mt-3 w-full rounded-full border-2 border-green-400/70 py-2 font-extrabold text-green-200 transition hover:scale-[1.02]">
                      {b.resend}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </aside>
          </div>
        </div>
      )}
    </Async>
  )
}
