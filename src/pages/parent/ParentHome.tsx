// الرئيسية بتاعة ولي الأمر: كارت لكل طفل (النهارده، الأسبوع، النجوم، آخر نشاط)
import { Link, useNavigate } from "react-router-dom";
import { m as motion } from "motion/react";
import InstallCard from "../../components/pwa/InstallCard";
import ParentShell, { type ParentCtx } from "./ParentShell";
import {
  ago,
  chooseChild,
  duration,
  fill,
  type Child,
} from "../../lib/children";
import { ar } from "../../lib/storyFormat";

export default function ParentHome() {
  return (
    <ParentShell
      title={(b, name) => fill(b.hello, { name: name ?? "" })}
      subtitle={(b) => b.home_subtitle}
    >
      {(c) => <Home {...c} />}
    </ParentShell>
  );
}

function Home({ b, kids, userId }: ParentCtx) {
  const week = kids.children.reduce((s, k) => s + k.week_seconds, 0);
  return (
    <div className="space-y-6">
      <InstallCard />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {kids.children.map((k, i) => (
          <KidSummary key={k.id} k={k} i={i} b={b} userId={userId} />
        ))}
        {kids.children.length < kids.limit && (
          <Link
            to="/parent/kids?add=1"
            className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-[2rem] border-2 border-dashed border-gold-400/70 p-6 text-gold-200 transition hover:-translate-y-1 hover:border-gold-300"
          >
            <span className="grid h-16 w-16 place-items-center rounded-full border-2 border-dashed border-gold-400/70 text-4xl">
              +
            </span>
            <span className="text-xl font-extrabold">{b.kids_title}</span>
          </Link>
        )}
      </div>
      {kids.children.length > 1 && (
        <div className="glass-gold flex items-center justify-between rounded-3xl px-6 py-4">
          <span className="text-lg font-bold text-gold-200">
            {b.family_week}
          </span>
          <span className="text-2xl font-extrabold text-white">
            {duration(week)}
          </span>
        </div>
      )}
    </div>
  );
}

function KidSummary({
  k,
  i,
  b,
  userId,
}: {
  k: Child;
  i: number;
  b: ParentCtx["b"];
  userId: string;
}) {
  const navigate = useNavigate();
  const todayMin = Math.round(k.today_seconds / 60);
  const pct = k.daily_minutes
    ? Math.min(100, (todayMin / k.daily_minutes) * 100)
    : null;
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.08 }}
      className="glass-gold flex flex-col gap-4 rounded-[2rem] p-5"
    >
      <div className="flex items-center gap-4">
        <span
          className="grid h-16 w-16 shrink-0 place-items-center rounded-full text-4xl ring-4 ring-white/25"
          style={{ background: k.color }}
        >
          {k.avatar}
        </span>
        <div className="min-w-0">
          <h2 className="truncate text-2xl font-extrabold text-white">
            {k.name}
          </h2>
          <p className="text-lilac">{fill(b.age, { n: ar(k.age) })}</p>
        </div>
        <span className="ms-auto rounded-full bg-gold-300/15 px-3 py-1 font-extrabold text-gold-200">
          ★ {ar(k.stars)}
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-center">
        <div className="rounded-2xl bg-night-900/60 p-3">
          <dt className="text-sm text-lilac">{b.today}</dt>
          <dd className="text-xl font-extrabold text-white">
            {duration(k.today_seconds)}
          </dd>
        </div>
        <div className="rounded-2xl bg-night-900/60 p-3">
          <dt className="text-sm text-lilac">{b.week}</dt>
          <dd className="text-xl font-extrabold text-white">
            {duration(k.week_seconds)}
          </dd>
        </div>
      </dl>

      {pct !== null && (
        <div>
          <div className="mb-1 flex justify-between text-sm text-lilac">
            <span>{b.daily_limit}</span>
            <span>
              {ar(todayMin)} / {ar(k.daily_minutes!)} {b.minutes}
            </span>
          </div>
          <div
            className="h-2.5 overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-valuenow={Math.round(pct)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={b.daily_limit}
          >
            <div
              className={`h-full rounded-full ${pct >= 100 ? "bg-rose-400" : "bg-gold-300"}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}

      <p className="text-sm text-lilac">
        {b.last_seen}:{" "}
        <b className="text-gold-100">{ago(k.last_seen) ?? b.never}</b>
      </p>

      <div className="mt-auto flex gap-2">
        <Link
          to={`/parent/reports/${k.id}`}
          className="btn-gold flex-1 rounded-full py-2.5 text-center text-lg font-extrabold transition hover:scale-[1.02]"
        >
          📊 {b.report_btn}
        </Link>
        <button
          onClick={() => {
            chooseChild(userId, k.id);
            navigate("/");
          }}
          className="flex-1 rounded-full border-2 border-gold-400/70 py-2.5 text-lg font-extrabold text-gold-200 transition hover:scale-[1.02]"
        >
          {fill(b.play_as, { name: k.name })}
        </button>
      </div>
    </motion.article>
  );
}
