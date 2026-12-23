// صفحة لأولياء الأمور: ليه فانوس، الطفل هيتعلّم إيه، الأسعار، والأسئلة
import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, m as motion } from "motion/react";
import CategoryOrb from "../components/CategoryOrb";
import Mascot from "../components/fx/Mascot";
import Reveal from "../components/fx/Reveal";
import Tilt3D from "../components/fx/Tilt3D";
import { fadeUp } from "../components/fx/fadeUp";
import FanousAvatar from "../components/rewards/FanousAvatar";
import SectionHeader from "../components/SectionHeader";
import InstallCard from "../components/pwa/InstallCard";
import ShareButtons from "../components/share/ShareButtons";
import { Async } from "../components/QueryState";
import { useCategories, usePlans, useSiteBlock } from "../api/queries";
import type { SiteBlocks } from "../api/types";
import { useAccount } from "../lib/auth";
import { fill } from "../lib/children";
import { usePendingRef, useReferralInfo } from "../lib/referral";

const ar = (n: number) => n.toLocaleString("ar-EG");

export default function ParentsPage() {
  const block = useSiteBlock("parents");
  return <Async {...block}>{(b) => <Landing b={b} />}</Async>;
}

function Landing({ b }: { b: SiteBlocks["parents"] }) {
  const { account } = useAccount();
  const plans = usePlans().data ?? [];
  const cats = useCategories().data ?? [];
  const ref = usePendingRef();
  const gift = useReferralInfo(ref ?? undefined).data;
  const inv = useSiteBlock("invite").data;
  const trial = Math.max(0, ...plans.map((p) => p.trialDays));
  const start = account ? "/subscribe" : "/register?next=%2Fsubscribe";

  return (
    <div className="pb-10" data-parents>
      {gift?.valid && inv && (
        <motion.div
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mx-auto mt-4 max-w-xl rounded-full bg-gradient-to-l from-gold-300 to-amber-500 px-5 py-2 text-center font-extrabold text-night-950"
          data-gift
        >
          {fill(inv.banner, { days: ar(gift.friend_days) })}
        </motion.div>
      )}

      {/* الهيرو */}
      <section className="relative grid items-center gap-8 pt-10 lg:grid-cols-[1.2fr_1fr]">
        <div className="text-center lg:text-right">
          <motion.span
            {...fadeUp(0.1)}
            className="inline-block rounded-full bg-white/10 px-4 py-1 font-extrabold text-gold-200"
          >
            {b.kicker}
          </motion.span>
          <motion.h1
            {...fadeUp(0.25)}
            className="text-3d mt-4 text-5xl font-extrabold leading-tight text-gold-200 sm:text-6xl"
          >
            {b.title}
          </motion.h1>
          <motion.p
            {...fadeUp(0.4)}
            className="mt-4 text-lg leading-relaxed text-lilac sm:text-xl"
          >
            {b.subtitle}
          </motion.p>
          <motion.div
            {...fadeUp(0.55)}
            className="mt-7 lg:[&>div]:items-start lg:[&>div>div]:justify-start"
          >
            <Cta b={b} start={start} trial={trial} />
          </motion.div>
        </div>
        <HeroArt />
      </section>

      {/* ثقة */}
      <ul className="mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4">
        {b.trust.map((t, i) => (
          <Reveal key={t.text} delay={i * 0.06}>
            <li className="glass-gold flex h-full flex-col items-center gap-1 rounded-3xl p-4 text-center">
              <span className="text-3xl">{t.icon}</span>
              <span className="font-extrabold">{t.text}</span>
            </li>
          </Reveal>
        ))}
      </ul>

      {/* ليه فانوس */}
      <section className="mt-16">
        <SectionHeader title={b.why_title} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {b.why.map((w, i) => (
            <Reveal key={w.title} delay={i * 0.07}>
              <Tilt3D max={10} className="h-full">
                <article className="glass-gold h-full rounded-[2rem] p-6">
                  <motion.div
                    whileHover={{ rotate: [0, -12, 12, 0], scale: 1.2 }}
                    className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-gold-300/30 to-amber-600/20 text-4xl"
                  >
                    {w.icon}
                  </motion.div>
                  <h3 className="mt-3 text-2xl font-extrabold text-gold-200">
                    {w.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-lilac">{w.body}</p>
                </article>
              </Tilt3D>
            </Reveal>
          ))}
        </div>
      </section>

      {/* الأقسام */}
      {cats.length > 0 && (
        <section className="mt-16">
          <SectionHeader title={b.learn_title} />
          <p className="-mt-3 mb-6 text-center text-lilac">{b.learn_sub}</p>
          <div className="-mx-2 flex flex-wrap justify-center">
            {cats.map((c, i) => (
              <div key={c.slug} className="w-1/2 px-2 sm:w-1/3 lg:w-1/5">
                <CategoryOrb
                  to={`/learn/${c.slug}`}
                  title={c.title}
                  image={c.image}
                  index={i}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* الخطوات */}
      <section className="mt-16">
        <SectionHeader title={b.steps_title} />
        <ol className="relative grid gap-4 md:grid-cols-3">
          <div
            aria-hidden
            className="absolute inset-x-[16%] top-10 hidden h-1 rounded-full bg-gradient-to-l from-gold-300/0 via-gold-300/60 to-gold-300/0 md:block"
          />
          {b.steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.15}>
              <li className="relative text-center">
                <motion.div
                  initial={{ rotateY: 180, scale: 0.5 }}
                  whileInView={{ rotateY: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{
                    type: "spring",
                    stiffness: 80,
                    delay: i * 0.15,
                  }}
                  className="btn-gold relative mx-auto grid h-20 w-20 place-items-center rounded-full text-4xl"
                >
                  {s.icon}
                  <span className="absolute -top-1 -right-1 grid h-8 w-8 place-items-center rounded-full bg-night-900 text-lg font-extrabold text-gold-200 ring-2 ring-gold-300">
                    {ar(i + 1)}
                  </span>
                </motion.div>
                <h3 className="mt-3 text-2xl font-extrabold">{s.title}</h3>
                <p className="text-lilac">{s.body}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* متابعة ولي الأمر */}
      <section className="mt-16 grid items-center gap-8 lg:grid-cols-2">
        <Reveal>
          <h2 className="text-3d text-4xl font-extrabold text-gold-200">
            {b.parent_title}
          </h2>
          <ul className="mt-5 space-y-3">
            {b.parent_points.map((p) => (
              <li key={p} className="flex items-center gap-3 text-lg font-bold">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-500/25 text-emerald-200">
                  ✓
                </span>
                {p}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.15}>
          <DemoReport b={b} />
        </Reveal>
      </section>

      {/* الأسعار */}
      {plans.length > 0 && (
        <section className="mt-16">
          <SectionHeader title={b.plans_title} />
          <div className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2">
            {plans.map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.1}>
                <div
                  className={`glass-gold relative h-full rounded-[2rem] p-6 text-center ${p.highlighted ? "ring-2 ring-gold-300" : ""}`}
                >
                  {p.badge && (
                    <span className="btn-gold absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-4 py-0.5 text-sm font-extrabold">
                      {p.badge}
                    </span>
                  )}
                  <div className="text-4xl">{p.icon}</div>
                  <h3 className="mt-1 text-2xl font-extrabold">
                    {p.fullTitle}
                  </h3>
                  <p className="mt-2 text-5xl font-extrabold text-gold-200">
                    {ar(p.price)}{" "}
                    <span className="text-xl text-lilac">
                      {p.currency} / {p.periodLabel}
                    </span>
                  </p>
                  {p.equivalent && (
                    <p className="mt-1 text-sm font-bold text-emerald-200">
                      {p.equivalent}
                    </p>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-4 text-center">
            <Link
              to="/subscribe"
              className="font-extrabold text-gold-200 underline"
            >
              {b.plans_more}
            </Link>
          </p>
        </section>
      )}

      {/* الأسئلة */}
      <section className="mx-auto mt-16 max-w-3xl">
        <SectionHeader title={b.faq_title} />
        <div className="space-y-3">
          {b.faq.map((f, i) => (
            <Faq key={f.q} q={f.q} a={f.a} i={i} />
          ))}
        </div>
      </section>

      {/* الختام */}
      <Reveal>
        <section className="glass-gold relative mx-auto mt-16 max-w-4xl overflow-hidden rounded-[2.5rem] px-6 py-10 text-center">
          <Mascot className="mx-auto h-28" />
          <h2 className="text-3d mt-2 text-4xl font-extrabold text-gold-200">
            {b.final_title}
          </h2>
          <p className="mt-2 text-lg text-lilac">{b.final_body}</p>
          <div className="mt-6">
            <Cta b={b} start={start} trial={trial} big />
          </div>
        </section>
      </Reveal>

      <InstallCard className="mx-auto mt-12 max-w-3xl" />

      <section className="mt-12 text-center">
        <p className="mb-3 text-xl font-extrabold text-gold-200">
          {b.share_title}
        </p>
        <ShareButtons text={b.share_text} path="/parents" />
      </section>
    </div>
  );
}

function Cta({
  b,
  start,
  trial,
  big = false,
}: {
  b: SiteBlocks["parents"];
  start: string;
  trial: number;
  big?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <motion.span
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.95 }}
          className="inline-block"
        >
          <Link
            to={start}
            className={`btn-gold inline-block rounded-full font-extrabold shadow-[0_0_40px_rgb(255_201_40/.5)] ${big ? "px-10 py-4 text-2xl" : "px-8 py-3 text-xl"}`}
          >
            {b.cta} ★
          </Link>
        </motion.span>
        <Link
          to="/"
          className="rounded-full border border-gold-400/50 px-6 py-3 text-lg font-extrabold text-gold-200 transition hover:bg-white/5"
        >
          {b.cta2}
        </Link>
      </div>
      {trial > 0 && (
        <p className="text-sm font-bold text-lilac">
          {fill(b.cta_sub, { days: ar(trial) })}
        </p>
      )}
    </div>
  );
}

// فانوس وحواليه حاجات بتلف (3D)
function HeroArt() {
  const orbit = ["🔤", "🔢", "📖", "🎵", "🎨", "⭐"];
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.6, rotateY: -40 }}
      animate={{ opacity: 1, scale: 1, rotateY: 0 }}
      transition={{ type: "spring", stiffness: 60, delay: 0.2 }}
      className="relative mx-auto aspect-square w-full max-w-sm"
      style={{ transformPerspective: 900 }}
    >
      <div className="absolute inset-[12%] rounded-full bg-gold-300/20 blur-3xl" />
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0"
      >
        {orbit.map((e, i) => {
          const a = (i / orbit.length) * Math.PI * 2;
          return (
            <motion.span
              key={e}
              animate={{ rotate: -360 }}
              transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
              className="glass-gold absolute grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl text-3xl"
              style={{
                left: `${50 + 44 * Math.cos(a)}%`,
                top: `${50 + 44 * Math.sin(a)}%`,
              }}
            >
              {e}
            </motion.span>
          );
        })}
      </motion.div>
      <FanousAvatar wave className="absolute inset-[22%]" />
    </motion.div>
  );
}

// شكل تقرير ولي الأمر (مثال، مش بيانات حقيقية)
function DemoReport({ b }: { b: SiteBlocks["parents"] }) {
  const days = [20, 35, 15, 40, 25, 30, 22];
  return (
    <Tilt3D max={8}>
      <div className="glass-gold rounded-[2rem] p-5" aria-label={b.demo_label}>
        <div className="mb-3 flex items-center justify-between">
          <span className="rounded-full bg-white/10 px-3 py-0.5 text-xs font-bold text-lilac">
            {b.demo_label}
          </span>
          <span className="flex items-center gap-2 font-extrabold">
            {b.demo_name}{" "}
            <span className="grid h-10 w-10 place-items-center rounded-full bg-gold-300 text-2xl">
              🦊
            </span>
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/5 p-3 text-center">
            <div className="text-sm text-lilac">{b.demo_today}</div>
            <div className="text-3xl font-extrabold text-gold-200">٢٢ د</div>
          </div>
          <div className="rounded-2xl bg-white/5 p-3 text-center">
            <div className="text-sm text-lilac">{b.demo_week}</div>
            <div className="text-3xl font-extrabold text-gold-200">٣ س</div>
          </div>
        </div>
        <div className="mt-4 flex h-28 items-end gap-2" aria-hidden>
          {days.map((d, i) => (
            <motion.div
              key={i}
              initial={{ height: 0 }}
              whileInView={{ height: `${(d / 40) * 100}%` }}
              viewport={{ once: true }}
              transition={{
                delay: 0.2 + i * 0.08,
                type: "spring",
                stiffness: 70,
              }}
              className="flex-1 rounded-t-md bg-gradient-to-t from-amber-500 to-gold-300"
            />
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between rounded-2xl bg-white/5 px-4 py-2">
          <span className="text-sm text-lilac">{b.demo_fav}</span>
          <span className="font-extrabold">{b.demo_fav_value}</span>
        </div>
      </div>
    </Tilt3D>
  );
}

function Faq({ q, a, i }: { q: string; a: string; i: number }) {
  const [open, setOpen] = useState(i === 0);
  return (
    <Reveal delay={i * 0.05}>
      <div className="glass-gold overflow-hidden rounded-3xl">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-3 p-4 text-right text-lg font-extrabold"
        >
          {q}
          <motion.span
            animate={{ rotate: open ? 45 : 0 }}
            className="text-2xl text-gold-300"
          >
            +
          </motion.span>
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.p
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="px-4 pb-4 leading-relaxed text-lilac"
            >
              {a}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </Reveal>
  );
}
