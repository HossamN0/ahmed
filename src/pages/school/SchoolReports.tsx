// تقارير الاستوديو: إتمام المهام، دقة الإجابات، الطلاب النشطين كل أسبوع، مقارنة الفصول، وتفاصيل كل طالب
import { useState } from "react";
import { Link } from "react-router-dom";
import { m as motion } from "motion/react";
import ParentShell, { type ParentCtx } from "../parent/ParentShell";
import { Card, HBars, Thumb, Tile } from "../parent/ParentReports";
import type { SiteBlocks } from "../../api/types";
import { Async } from "../../components/QueryState";
import { ago, duration, fill, type MyChildren } from "../../lib/children";
import { useSchoolReport, type SchoolReport } from "../../lib/school";
import { ar } from "../../lib/storyFormat";
import { ClassChip, Progress } from "./ui";

export default function SchoolReports() {
  return (
    <ParentShell
      area="school"
      title={(_, __, s) => s.rep_title}
      subtitle={(_, __, s) => s.rep_subtitle}
    >
      {(c) => <Reports {...c} />}
    </ParentShell>
  );
}

const pct = (n: number | null) => (n == null ? "—" : `${ar(n)}٪`);

function Reports({ b, s, kids }: ParentCtx) {
  const [days, setDays] = useState(b.periods[1]?.days ?? 30);
  const [cls, setCls] = useState<string | null>(null);
  const report = useSchoolReport(true, days, cls);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          value={cls ?? ""}
          onChange={(e) => setCls(e.target.value || null)}
          aria-label={s.col_class}
          className="rounded-full border-2 border-gold-400/60 bg-night-900 px-4 py-2 text-lg font-extrabold text-gold-200"
        >
          <option value="">{s.all_classes}</option>
          {kids.classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon} {c.name}
            </option>
          ))}
        </select>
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
      <Async {...report}>{(r) => <View r={r} b={b} s={s} kids={kids} />}</Async>
    </div>
  );
}

function View({
  r,
  b,
  s,
  kids,
}: {
  r: SchoolReport;
  b: ParentCtx["b"];
  s: SiteBlocks["school"];
  kids: MyChildren;
}) {
  const t = r.totals;
  const kindTotal = r.kinds.reduce((n, k) => n + k.seconds, 0);
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label={s.rep_completion} value={pct(t.completion)} icon="✅" />
        <Tile label={s.rep_accuracy} value={pct(t.accuracy)} icon="🎯" />
        <Tile
          label={s.rep_active}
          value={`${ar(t.active)} / ${ar(t.students)}`}
          icon="🔥"
        />
        <Tile label={s.rep_time} value={duration(t.seconds)} icon="⏱️" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card title={s.rep_weekly}>
          <WeeklyBars weekly={r.weekly} students={t.students} b={b} s={s} />
        </Card>
        <Card title={s.rep_kinds}>
          {kindTotal ? (
            <HBars
              rows={r.kinds.map((k) => ({
                key: k.kind,
                label: `${b.kind_icons[k.kind] ?? ""} ${b.kinds[k.kind] ?? k.kind}`,
                value: k.seconds,
              }))}
              total={kindTotal}
            />
          ) : (
            <p className="text-lilac">{s.rep_none}</p>
          )}
        </Card>
      </div>

      {r.classes.length > 0 && (
        <Card title={s.rep_classes}>
          <ul className="space-y-4">
            {r.classes.map((c, i) => (
              <li
                key={c.id}
                className="grid items-center gap-3 sm:grid-cols-[12rem_minmax(0,1fr)_auto]"
              >
                <span className="flex items-center gap-2 font-extrabold text-white">
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-lg"
                    style={{ background: c.color }}
                  >
                    {c.icon}
                  </span>
                  <span className="truncate">{c.name}</span>
                </span>
                <div>
                  <div
                    className="h-4 overflow-hidden rounded-full bg-white/10"
                    role="progressbar"
                    aria-label={`${c.name}: ${s.rep_active}`}
                    aria-valuenow={c.active}
                    aria-valuemax={c.students}
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${c.students ? (c.active / c.students) * 100 : 0}%`,
                      }}
                      transition={{ delay: i * 0.05, duration: 0.6 }}
                      className="h-full rounded-full bg-gold-300"
                    />
                  </div>
                  <p className="mt-1 text-sm text-lilac">
                    {s.rep_active}: {ar(c.active)} / {ar(c.students)}
                  </p>
                </div>
                <span className="text-sm text-white">
                  ⏱️ {duration(c.seconds)} ·{" "}
                  <span className="text-gold-300">★ {ar(c.stars)}</span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title={s.rep_top}>
          {r.top.length === 0 ? (
            <p className="text-lilac">{s.rep_none}</p>
          ) : (
            <ol className="space-y-2">
              {r.top.map((a) => (
                <li
                  key={a.ref}
                  className="flex items-center gap-3 rounded-2xl p-1.5"
                >
                  <Thumb image={a.image} icon={b.kind_icons[a.kind]} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-extrabold text-white">
                      {a.title}
                    </span>
                    <span className="text-sm text-lilac">
                      {b.kinds[a.kind] ?? a.kind}
                    </span>
                  </span>
                  <span className="text-end text-sm">
                    <span className="block font-bold text-gold-200">
                      {fill(s.rep_students_n, { n: ar(a.students) })}
                    </span>
                    <span className="text-lilac">{duration(a.seconds)}</span>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </Card>
        <Card title={s.rep_assignments}>
          {r.assignments.length === 0 ? (
            <p className="text-lilac">{s.asg_empty}</p>
          ) : (
            <ul className="space-y-4">
              {r.assignments.map((a) => (
                <li key={a.id}>
                  <Progress
                    value={a.done}
                    total={a.target}
                    label={`${a.title} — ${fill(s.asg_done, { done: ar(a.done), total: ar(a.target) })}`}
                  />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <StudentsTable r={r} b={b} s={s} kids={kids} />
    </div>
  );
}

function WeeklyBars({
  weekly,
  students,
  b,
  s,
}: {
  weekly: SchoolReport["weekly"];
  students: number;
  b: ParentCtx["b"];
  s: SiteBlocks["school"];
}) {
  const [table, setTable] = useState(false);
  const max = Math.max(students, ...weekly.map((w) => w.active), 1);
  const label = (d: string) =>
    new Date(d + "T12:00:00").toLocaleDateString("ar-EG", {
      day: "numeric",
      month: "short",
    });
  if (table)
    return (
      <>
        <table className="w-full text-start">
          <thead>
            <tr className="text-sm text-lilac">
              <th className="py-1 text-start">
                {fill(s.rep_week_of, { date: "" })}
              </th>
              <th className="py-1 text-start">{s.rep_active}</th>
              <th className="py-1 text-start">{s.col_time}</th>
            </tr>
          </thead>
          <tbody>
            {weekly.map((w) => (
              <tr key={w.from} className="border-b border-white/10">
                <td className="py-1.5 text-lilac">{label(w.from)}</td>
                <td className="py-1.5 font-bold text-white">{ar(w.active)}</td>
                <td className="py-1.5 text-white">{duration(w.seconds)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          onClick={() => setTable(false)}
          className="mt-3 text-sm font-bold text-gold-300 underline"
        >
          {s.rep_chart}
        </button>
      </>
    );
  return (
    <>
      <div
        className="relative flex h-52 items-end gap-2 border-b border-white/15 pt-6 sm:gap-3"
        dir="ltr"
      >
        {weekly.map((w, i) => {
          const last = i === weekly.length - 1;
          return (
            <div
              key={w.from}
              className="group relative flex h-full flex-1 flex-col justify-end"
              tabIndex={0}
              aria-label={`${fill(s.rep_week_of, { date: label(w.from) })}: ${ar(w.active)}`}
            >
              <span
                className="pointer-events-none absolute -top-1 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-night-900 px-2 py-1 text-xs font-bold text-white opacity-0 shadow-lg ring-1 ring-gold-400/50 transition group-hover:opacity-100 group-focus:opacity-100"
                dir="rtl"
              >
                {fill(s.rep_week_of, { date: label(w.from) })} · {ar(w.active)}{" "}
                · {duration(w.seconds)}
              </span>
              {w.active > 0 && (
                <span className="mb-1 text-center text-xs font-bold text-gold-100">
                  {ar(w.active)}
                </span>
              )}
              <motion.div
                initial={{ height: 0 }}
                animate={{
                  height: `${Math.max((w.active / max) * 100, w.active ? 3 : 0)}%`,
                }}
                transition={{
                  delay: i * 0.05,
                  type: "spring",
                  stiffness: 120,
                  damping: 18,
                }}
                className={`rounded-t-[4px] ${last ? "bg-gold-300" : "bg-gold-500/70"} group-hover:bg-gold-200`}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 flex gap-2 sm:gap-3" dir="ltr">
        {weekly.map((w, i) => (
          <span
            key={w.from}
            className={`flex-1 truncate text-center text-[11px] ${i === weekly.length - 1 ? "font-extrabold text-gold-200" : "text-lilac"} ${(weekly.length - 1 - i) % 2 ? "invisible sm:visible" : ""}`}
          >
            {label(w.from)}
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

type SortKey = "name" | "seconds" | "stars" | "accuracy" | "last_seen";

function StudentsTable({
  r,
  b,
  s,
  kids,
}: {
  r: SchoolReport;
  b: ParentCtx["b"];
  s: SiteBlocks["school"];
  kids: MyChildren;
}) {
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({
    key: "seconds",
    desc: true,
  });
  const cls = (id: string | null) => kids.classes.find((c) => c.id === id);
  const rows = [...r.students].sort((x, y) => {
    const a = x[sort.key] ?? "";
    const c = y[sort.key] ?? "";
    const v =
      typeof a === "number" && typeof c === "number"
        ? a - c
        : String(a).localeCompare(String(c), "ar");
    return sort.desc ? -v : v;
  });
  const head = (key: SortKey | null, label: string) => (
    <th
      scope="col"
      className="px-3 py-2 text-start font-bold"
      aria-sort={
        key && sort.key === key
          ? sort.desc
            ? "descending"
            : "ascending"
          : undefined
      }
    >
      {key ? (
        <button
          onClick={() =>
            setSort((p) => ({
              key,
              desc: p.key === key ? !p.desc : key !== "name",
            }))
          }
          className="hover:text-gold-200"
        >
          {label} {sort.key === key ? (sort.desc ? "▼" : "▲") : ""}
        </button>
      ) : (
        label
      )}
    </th>
  );
  const csv = () => {
    const lines = [
      [
        s.col_student,
        s.col_class,
        s.col_time,
        s.col_stars,
        s.col_accuracy,
        s.col_favorite,
        s.col_last,
      ].join(","),
    ];
    for (const x of rows) {
      lines.push(
        [
          x.name,
          cls(x.class_id)?.name ?? s.no_class,
          Math.round(x.seconds / 60),
          x.stars,
          x.accuracy ?? "",
          x.favorite ? (b.kinds[x.favorite] ?? x.favorite) : "",
          x.last_seen?.slice(0, 10) ?? "",
        ]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(","),
      );
    }
    const url = URL.createObjectURL(
      new Blob(["\ufeff" + lines.join("\n")], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const a = Object.assign(document.createElement("a"), {
      href: url,
      download: `fanous-report-${r.days}d.csv`,
    });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="glass-gold rounded-[2rem] p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-extrabold text-gold-200">
          {s.rep_students}
        </h2>
        <button
          onClick={csv}
          className="rounded-full border-2 border-gold-400/60 px-4 py-1.5 font-extrabold text-gold-200 transition hover:scale-105"
        >
          ⬇ {s.rep_export}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[48rem] text-start">
          <thead>
            <tr className="text-sm text-lilac">
              {head("name", s.col_student)}
              {head(null, s.col_class)}
              {head("seconds", s.col_time)}
              {head("stars", s.col_stars)}
              {head("accuracy", s.col_accuracy)}
              {head(null, s.col_favorite)}
              {head("last_seen", s.col_last)}
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => (
              <tr
                key={x.id}
                className="border-t border-white/10 hover:bg-white/5"
              >
                <th scope="row" className="px-3 py-2 text-start">
                  <Link
                    to={`/school/reports/${x.id}`}
                    className="flex items-center gap-2"
                  >
                    <span
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-lg"
                      style={{ background: x.color }}
                    >
                      {x.avatar}
                    </span>
                    <span className="font-extrabold text-white hover:underline">
                      {x.name}
                    </span>
                  </Link>
                </th>
                <td className="px-3 py-2">
                  <ClassChip c={cls(x.class_id)} s={s} />
                </td>
                <td className="px-3 py-2 text-white">{duration(x.seconds)}</td>
                <td className="px-3 py-2 font-bold text-gold-300">
                  ★ {ar(x.stars)}
                </td>
                <td className="px-3 py-2 text-white">{pct(x.accuracy)}</td>
                <td className="px-3 py-2 text-white">
                  {x.favorite
                    ? `${b.kind_icons[x.favorite] ?? ""} ${b.kinds[x.favorite] ?? x.favorite}`
                    : "—"}
                </td>
                <td className="px-3 py-2 text-sm text-lilac">
                  {x.last_seen ? ago(x.last_seen) : s.never}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
