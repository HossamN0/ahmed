// الدعم والمساعدة: أسئلة شائعة بالبحث، طرق التواصل، نموذج رسالة، ورسايلك السابقة
import { useState, type FormEvent } from "react";
import { AnimatePresence, m as motion } from "motion/react";
import HeroTitle from "../components/fx/HeroTitle";
import Reveal from "../components/fx/Reveal";
import PolicyTabs from "../components/PolicyTabs";
import { Async } from "../components/QueryState";
import { useSiteBlock } from "../api/queries";
import type { SiteBlocks } from "../api/types";
import { EMAIL_RE, useAccount } from "../lib/auth";
import { ago } from "../lib/children";
import { useMyTickets, useSubmitTicket } from "../lib/support";

export default function SupportPage() {
  const block = useSiteBlock("support");
  return (
    <div className="pb-8 pt-6">
      <PolicyTabs />
      <Async {...block}>{(s) => <View s={s} />}</Async>
    </div>
  );
}

const norm = (t: string) =>
  t.replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").toLowerCase();

function View({ s }: { s: SiteBlocks["support"] }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<number | null>(0);
  const faq = s.faq
    .map((f, i) => ({ ...f, i }))
    .filter((f) => !q.trim() || norm(f.q + " " + f.a).includes(norm(q.trim())));
  return (
    <>
      <header className="mt-8 text-center">
        <HeroTitle text={s.hub_title} className="text-4xl sm:text-6xl" />
        <p className="mx-auto mt-3 max-w-2xl text-lg text-lilac">
          {s.hub_subtitle}
        </p>
      </header>

      <div className="mx-auto mt-8 grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section
          className="glass-gold rounded-[2rem] p-5 sm:p-6"
          aria-labelledby="faq-title"
        >
          <h2 id="faq-title" className="text-2xl font-extrabold text-gold-200">
            ❓ {s.faq_title}
          </h2>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={s.faq_search}
            aria-label={s.faq_search}
            className="mt-4 w-full rounded-2xl border-2 border-gold-400/40 bg-night-900/70 px-4 py-2.5 font-bold text-white outline-none placeholder:text-white/40 focus:border-gold-300"
          />
          <ul className="mt-4 space-y-2">
            {faq.length === 0 && (
              <li className="p-3 text-lilac">{s.faq_empty}</li>
            )}
            {faq.map((f) => {
              const on = open === f.i;
              return (
                <li
                  key={f.i}
                  className={`overflow-hidden rounded-2xl transition ${on ? "bg-gold-300/10 ring-2 ring-gold-300/60" : "bg-night-900/50"}`}
                >
                  <button
                    onClick={() => setOpen(on ? null : f.i)}
                    aria-expanded={on}
                    className="flex w-full items-center justify-between gap-3 p-4 text-start text-lg font-extrabold text-white"
                  >
                    {f.q}
                    <motion.span
                      animate={{ rotate: on ? 45 : 0 }}
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold-300 text-xl text-night-900"
                    >
                      +
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.p
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-4 pb-4 leading-8 text-gold-100"
                      >
                        {f.a}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </section>

        <aside className="space-y-4 self-start">
          <Reveal className="glass-gold rounded-[2rem] p-5">
            <h2 className="mb-3 text-xl font-extrabold text-gold-200">
              {s.channels_title}
            </h2>
            <ul className="space-y-2">
              {s.channels
                .filter((c) => c.value)
                .map((c) => (
                  <li key={c.title}>
                    <a
                      href={c.href || undefined}
                      className="flex items-center gap-3 rounded-2xl bg-night-900/60 p-3 transition hover:bg-white/10"
                    >
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold-300 text-xl">
                        {c.icon}
                      </span>
                      <span>
                        <span className="block font-extrabold text-white">
                          {c.title}
                        </span>
                        <span className="block text-sm text-lilac" dir="auto">
                          {c.value}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
            </ul>
            <p className="mt-3 rounded-2xl border border-gold-400/40 p-3 text-sm text-gold-100">
              🕘 {s.hours}
            </p>
          </Reveal>
        </aside>
      </div>

      <div className="mx-auto mt-6 grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <TicketForm s={s} />
        <MyTickets s={s} />
      </div>
    </>
  );
}

function TicketForm({ s }: { s: SiteBlocks["support"] }) {
  const { account, name } = useAccount();
  const real = account && !account.is_anonymous;
  const submit = useSubmitTicket();
  const empty = {
    name: real ? (name ?? "") : "",
    email: real ? (account.email ?? "") : "",
    topic: s.topics[0] ?? "",
    message: "",
  };
  const [f, setF] = useState(empty);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const errs = {
    name: !f.name.trim() ? "اكتب اسمك" : null,
    email: !EMAIL_RE.test(f.email.trim()) ? "اكتب إيميل صحيح" : null,
    message:
      f.message.trim().length < 10 ? "اكتب رسالتك (١٠ حروف على الأقل)" : null,
  };
  const show = (k: keyof typeof errs) => (tried ? errs[k] : null);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) =>
    setF((v) => ({ ...v, [k]: e.target.value }));

  const send = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    setError(null);
    if (Object.values(errs).some(Boolean)) return;
    setBusy(true);
    const err = await submit(f);
    setBusy(false);
    if (err) return setError(err);
    setSent(true);
  };

  const input =
    "w-full rounded-2xl border-2 border-gold-400/50 bg-night-900/70 px-4 py-3 font-bold text-white outline-none placeholder:text-white/35 focus:border-gold-300";
  return (
    <section
      id="support-form"
      className="glass-gold scroll-mt-24 rounded-[2rem] p-5 sm:p-6"
    >
      <h2 className="text-2xl font-extrabold text-gold-200">
        ✉️ {s.form_title}
      </h2>
      {sent ? (
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          role="status"
          className="py-8 text-center"
        >
          <motion.p
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-6xl"
          >
            💌
          </motion.p>
          <p className="mt-3 text-2xl font-extrabold text-white">
            {s.form_sent_title}
          </p>
          <p className="mt-1 text-lilac">{s.form_sent_body}</p>
          <button
            onClick={() => {
              setSent(false);
              setTried(false);
              setF({ ...f, message: "" });
            }}
            className="mt-4 rounded-full border-2 border-gold-400/70 px-6 py-2 font-extrabold text-gold-200"
          >
            {s.form_another}
          </button>
        </motion.div>
      ) : (
        <form onSubmit={send} noValidate className="mt-4 space-y-4">
          {error && (
            <p
              role="alert"
              className="rounded-2xl border border-rose-400/60 bg-rose-500/15 px-4 py-2 font-bold text-rose-200"
            >
              {error}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block font-bold text-gold-200">
                {s.form_name}
              </span>
              <input
                value={f.name}
                onChange={set("name")}
                maxLength={80}
                autoComplete="name"
                aria-invalid={!!show("name")}
                className={input}
              />
              {show("name") && (
                <span className="mt-1 block text-sm font-bold text-rose-300">
                  {show("name")}
                </span>
              )}
            </label>
            <label className="block">
              <span className="mb-1.5 block font-bold text-gold-200">
                {s.form_email}
              </span>
              <input
                type="email"
                dir="auto"
                value={f.email}
                onChange={set("email")}
                maxLength={200}
                autoComplete="email"
                aria-invalid={!!show("email")}
                className={input}
              />
              {show("email") && (
                <span className="mt-1 block text-sm font-bold text-rose-300">
                  {show("email")}
                </span>
              )}
            </label>
          </div>
          <fieldset>
            <legend className="mb-1.5 font-bold text-gold-200">
              {s.form_topic}
            </legend>
            <div className="flex flex-wrap gap-2">
              {s.topics.map((t) => (
                <button
                  type="button"
                  key={t}
                  aria-pressed={f.topic === t}
                  onClick={() => setF((v) => ({ ...v, topic: t }))}
                  className={`rounded-full px-4 py-1.5 font-bold transition ${f.topic === t ? "bg-gold-300 text-night-900" : "border border-gold-400/50 text-gold-200 hover:bg-white/5"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="block">
            <span className="mb-1.5 block font-bold text-gold-200">
              {s.form_message}
            </span>
            <textarea
              value={f.message}
              onChange={set("message")}
              rows={5}
              maxLength={2000}
              placeholder={s.form_message_ph}
              aria-invalid={!!show("message")}
              className={input}
            />
            {show("message") && (
              <span className="mt-1 block text-sm font-bold text-rose-300">
                {show("message")}
              </span>
            )}
          </label>
          <button
            disabled={busy}
            className="btn-gold w-full rounded-full py-3.5 text-xl font-extrabold transition hover:scale-[1.02] active:scale-95 disabled:opacity-60"
          >
            {busy ? "..." : s.form_send}
          </button>
        </form>
      )}
    </section>
  );
}

function MyTickets({ s }: { s: SiteBlocks["support"] }) {
  const { account } = useAccount();
  const real = account && !account.is_anonymous ? account.id : undefined;
  const list = useMyTickets(real);
  if (!real) return <div />;
  return (
    <section className="glass-gold self-start rounded-[2rem] p-5">
      <h2 className="mb-3 text-xl font-extrabold text-gold-200">
        {s.mine_title}
      </h2>
      <Async {...list}>
        {(items) =>
          items.length === 0 ? (
            <p className="text-sm text-lilac">—</p>
          ) : (
            <ul className="space-y-2">
              {items.map((t) => (
                <li key={t.id} className="rounded-2xl bg-night-900/60 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-white">{t.topic}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${t.status === "open" ? "bg-gold-300/20 text-gold-200" : "bg-green-400/20 text-green-200"}`}
                    >
                      {t.status === "open" ? s.status_open : s.status_closed}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-lilac">
                    {t.message}
                  </p>
                  {t.admin_note && (
                    <p className="mt-2 rounded-xl border border-green-400/40 p-2 text-sm text-green-100">
                      <b>{s.reply}:</b> {t.admin_note}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-lilac">{ago(t.created_at)}</p>
                </li>
              ))}
            </ul>
          )
        }
      </Async>
    </section>
  );
}
