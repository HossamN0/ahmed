// تقارير الطفل: وقته، نجومه، وبيحب إيه أكتر — كل الأرقام من child_report
import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { m as motion } from "motion/react";
import ParentShell, { type ParentCtx } from "./ParentShell";
import { Async } from "../../components/QueryState";
import {
  ago,
  duration,
  fill,
  useChildReport,
  type ChildReport,
} from "../../lib/children";
import { mediaUrl } from "../../lib/supabase";
import { ar } from "../../lib/storyFormat";

type B = ParentCtx["b"];

export default function ParentReports() {
  return (
    <ParentShell
      area="any"
      title={(b) => b.reports_title}
      subtitle={(b) => b.reports_subtitle}
    >
      {(c) => <Reports {...c} />}
    </ParentShell>
  );
}

function Reports({ b, s, kids, school }: ParentCtx) {
  const { id } = useParams();
  const base = school ? "/school/reports" : "/parent/reports";
  const [days, setDays] = useState(b.periods[1]?.days ?? 30);
  const child = kids.children.find((k) => k.id === id) ?? kids.children[0];
  const report = useChildReport(child?.id, days);
  if (school && !id) return <Navigate to="/school/reports" replace />;
  if (!child)
    return (
      <Navigate
        to={school ? "/school/students" : "/parent/kids?add=1"}
        replace
      />
    );
  if (id && id !== child.id)
    return <Navigate to={`${base}/${child.id}`} replace />;
  const cls = kids.classes.find((c) => c.id === child.class_id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {school ? (
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/school/students"
              className="rounded-full border-2 border-gold-400/60 px-4 py-1.5 font-extrabold text-gold-200 transition hover:scale-105"
            >
              → {s.back_students}
            </Link>
            <span className="flex items-center gap-2 rounded-full bg-gold-300 py-1 ps-1 pe-4 text-lg font-extrabold text-night-900">
              <span
                className="grid h-9 w-9 place-items-center rounded-full text-xl"
                style={{ background: child.color }}
              >
                {child.avatar}
              </span>
              {child.name}
            </span>
            {cls && (
              <span
                className="rounded-full px-3 py-1 font-bold text-night-900"
                style={{ background: cls.color }}
              >
                {cls.icon} {cls.name}
              </span>
            )}
          </div>
        ) : (
          <nav aria-label="الأطفال" className="flex flex-wrap gap-2">
            {kids.children.map((k) => (
              <Link
                key={k.id}
                to={`${base}/${k.id}`}
                aria-current={k.id === child.id ? "page" : undefined}
                className={`flex items-center gap-2 rounded-full py-1 ps-1 pe-4 text-lg font-extrabold transition ${
                  k.id === child.id
                    ? "bg-gold-300 text-night-900"
                    : "border-2 border-gold-400/60 text-gold-200 hover:scale-105"
                }`}
              >
                <span
                  className="grid h-9 w-9 place-items-center rounded-full text-xl"
                  style={{ background: k.color }}
                >
                  {k.avatar}
                </span>
                {k.name}
              </Link>
            ))}
          </nav>
        )}
        <div
          role="radiogroup"
          aria-label="الفترة"
          className="flex gap-1 rounded-full border border-gold-400/50 p-1"
        >
          {b.periods.map((p) => (
            <button
              key={p.days}
              role="radio"
              aria-checked={days === p.days}
              onClick={() => setDays(p.days)}
              className={`rounded-full px-4 py-1.5 font-bold transition ${days === p.days ? "bg-gold-300 text-night-900" : "text-gold-200 hover:bg-white/5"}`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <Async {...report}>{(r) => <ReportView r={r} b={b} />}</Async>
    </div>
  );
}

function ReportView({ r, b }: { r: ChildReport; b: B }) {
  const t = r.totals;
  const kindSum = r.kinds.reduce((s, k) => s + k.seconds, 0);
  const top = r.kinds[0];
  const empty = t.seconds === 0 && r.favorites.length === 0;
  return (
    <div className="space-y-6">
      {top && kindSum > 0 && (
        <motion.p
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-3 rounded-3xl bg-gradient-to-l from-gold-300/25 to-transparent px-5 py-4 text-xl font-bold text-gold-100"
        >
          <span className="text-3xl">{b.kind_icons[top.kind] ?? "⭐"}</span>
          {fill(b.insight, {
            name: r.child.name,
            kind: b.kinds[top.kind] ?? top.kind,
            pct: `${ar(Math.round((top.seconds / kindSum) * 100))}٪`,
          })}
        </motion.p>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tile label={b.tile_time} value={duration(t.seconds)} icon="⏱️" />
        <Tile
          label={b.tile_days}
          value={`${ar(t.active_days)} / ${ar(r.days)}`}
          icon="📅"
        />
        <Tile label={b.tile_stars} value={ar(t.stars)} icon="⭐" />
        <Tile label={b.tile_lessons} value={ar(t.lessons)} icon="📘" />
      </div>

      <Card title={b.daily_title}>
        <DailyBars daily={r.daily} b={b} />
      </Card>

      {empty ? (
        <p className="glass-gold rounded-3xl p-8 text-center text-lg text-lilac">
          {b.empty}
        </p>
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          <Card title={b.favorites_title}>
            <ol className="space-y-2">
              {r.favorites.map((f, i) => (
                <li
                  key={f.ref}
                  className="flex items-center gap-3 rounded-2xl bg-night-900/50 p-2"
                >
                  <span className="w-6 text-center font-extrabold text-gold-300">
                    {ar(i + 1)}
                  </span>
                  <Thumb image={f.image} icon={b.kind_icons[f.kind]} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-white">
                      {f.title || f.ref}
                    </p>
                    <p className="text-sm text-lilac">
                      {b.kinds[f.kind]} · {ar(f.opens)} {b.opens} ·{" "}
                      {duration(f.seconds)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <Card title={b.kinds_title}>
            <HBars
              rows={r.kinds.map((k) => ({
                key: k.kind,
                label: `${b.kind_icons[k.kind] ?? ""} ${b.kinds[k.kind] ?? k.kind}`,
                value: k.seconds,
              }))}
              total={kindSum}
            />
            {r.categories.length > 0 && (
              <>
                <h3 className="mb-3 mt-6 text-lg font-extrabold text-gold-200">
                  {b.categories_title}
                </h3>
                <HBars
                  rows={r.categories
                    .slice(0, 6)
                    .map((c) => ({
                      key: c.slug,
                      label: c.title,
                      value: c.seconds,
                    }))}
                  total={r.categories.reduce((s, c) => s + c.seconds, 0)}
                />
              </>
            )}
          </Card>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title={b.stars_title}>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {r.stars_by_category.map((c) => (
              <li
                key={c.slug}
                className="flex items-center gap-2 rounded-2xl bg-night-900/50 p-2"
              >
                <img
                  src={mediaUrl(c.image)}
                  alt=""
                  className="h-10 w-10 shrink-0 rounded-full object-cover"
                  loading="lazy"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-white">
                    {c.title}
                  </p>
                  <p className="text-sm text-gold-200">★ {ar(c.stars)}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
        <Card title={b.recent_title}>
          {r.recent.length === 0 ? (
            <p className="text-lilac">{b.never}</p>
          ) : (
            <ul className="space-y-2">
              {r.recent.slice(0, 8).map((x) => (
                <li key={x.ref + x.at} className="flex items-center gap-3">
                  <Thumb image={x.image} icon={b.kind_icons[x.kind]} />
                  <p className="min-w-0 flex-1 truncate font-bold text-white">
                    {x.title || x.ref}
                  </p>
                  <span className="shrink-0 text-sm text-lilac">
                    {ago(x.at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

export function Tile({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: string;
}) {
  return (
    <div className="rounded-3xl bg-gold-100 p-4 text-night-900 shadow-[0_10px_30px_rgb(0_0_0/.3)]">
      <div className="flex items-center justify-between">
        <span className="font-bold text-night-700">{label}</span>
        <span className="text-2xl" aria-hidden>
          {icon}
        </span>
      </div>
      <p className="mt-2 text-3xl font-extrabold">{value}</p>
    </div>
  );
}

export function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="glass-gold rounded-[2rem] p-5">
      <h2 className="mb-4 text-xl font-extrabold text-gold-200">{title}</h2>
      {children}
    </section>
  );
}

export function Thumb({
  image,
  icon,
}: {
  image: string | null;
  icon?: string;
}) {
  const src = mediaUrl(image);
  return src ? (
    <img
      src={src}
      alt=""
      className="h-11 w-11 shrink-0 rounded-xl object-cover"
      loading="lazy"
    />
  ) : (
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold-300/15 text-2xl">
      {icon ?? "⭐"}
    </span>
  );
}

// أعمدة الوقت كل يوم — عمود واحد لكل يوم، والنهارده لونه أفتح، والرقم بيظهر لما تقف عليه
function DailyBars({ daily, b }: { daily: ChildReport["daily"]; b: B }) {
  const [table, setTable] = useState(false);
  const max = Math.max(...daily.map((d) => d.seconds), 60);
  const dayName = (iso: string) =>
    new Date(iso + "T12:00:00").toLocaleDateString("ar-EG", {
      weekday: "short",
    });
  const dayNum = (iso: string) =>
    new Date(iso + "T12:00:00").toLocaleDateString("ar-EG", {
      day: "numeric",
      month: "short",
    });
  if (table)
    return (
      <>
        <table className="w-full text-start">
          <tbody>
            {daily.map((d) => (
              <tr key={d.day} className="border-b border-white/10">
                <td className="py-1.5 text-lilac">{dayNum(d.day)}</td>
                <td className="py-1.5 font-bold text-white">
                  {duration(d.seconds)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          onClick={() => setTable(false)}
          aria-label="رسم"
          className="mt-3 text-sm font-bold text-gold-300 underline"
        >
          📊
        </button>
      </>
    );
  return (
    <>
      <div
        className="relative flex h-48 items-end gap-1.5 border-b border-white/15 pt-6 sm:gap-2"
        dir="ltr"
      >
        {daily.map((d, i) => {
          const h = (d.seconds / max) * 100;
          const today = i === daily.length - 1;
          return (
            <div
              key={d.day}
              className="group relative flex h-full flex-1 flex-col justify-end"
              tabIndex={0}
              aria-label={`${dayNum(d.day)}: ${duration(d.seconds)}`}
            >
              <span className="pointer-events-none absolute -top-1 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-night-900 px-2 py-1 text-xs font-bold text-white opacity-0 shadow-lg ring-1 ring-gold-400/50 transition group-hover:opacity-100 group-focus:opacity-100">
                {dayNum(d.day)} · {duration(d.seconds)}
              </span>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(h, d.seconds ? 3 : 0)}%` }}
                transition={{
                  delay: i * 0.03,
                  type: "spring",
                  stiffness: 120,
                  damping: 18,
                }}
                className={`rounded-t-[4px] ${today ? "bg-gold-300" : "bg-gold-500/70"} group-hover:bg-gold-200`}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 flex gap-1.5 sm:gap-2" dir="ltr">
        {daily.map((d, i) => (
          <span
            key={d.day}
            className={`flex-1 truncate text-center text-[11px] ${i === daily.length - 1 ? "font-extrabold text-gold-200" : "text-lilac"} ${(daily.length - 1 - i) % 3 ? "invisible sm:visible" : ""}`}
          >
            {i === daily.length - 1 ? b.today : dayName(d.day)}
          </span>
        ))}
      </div>
      <button
        onClick={() => setTable(true)}
        className="mt-3 text-sm font-bold text-gold-300 underline"
      >
        {b.table_toggle}
      </button>
    </>
  );
}

// أعمدة أفقية بالاسم والنسبة جنبها (مفيش ألوان كتير — كل الأعمدة نفس اللون والاسم مكتوب)
export function HBars({
  rows,
  total,
}: {
  rows: { key: string; label: string; value: number }[];
  total: number;
}) {
  if (!total) return null;
  return (
    <ul className="space-y-3">
      {rows.map((r, i) => {
        const pct = (r.value / total) * 100;
        return (
          <li key={r.key}>
            <div className="mb-1 flex justify-between gap-2 text-sm">
              <span className="font-bold text-white">{r.label}</span>
              <span className="text-lilac">
                {duration(r.value)} · {ar(Math.round(pct))}٪
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ delay: i * 0.05, duration: 0.6 }}
                className="h-full rounded-full bg-gold-300"
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
