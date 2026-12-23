// لوحة المدرسة: أرقام سريعة، الفصول، أنشط الطلاب، وآخر المهام
import { Link } from "react-router-dom";
import { m as motion } from "motion/react";
import ParentShell, { type ParentCtx } from "../parent/ParentShell";
import { Card, Tile } from "../parent/ParentReports";
import Tilt3D from "../../components/fx/Tilt3D";
import { duration, fill } from "../../lib/children";
import { useAssignments } from "../../lib/school";
import { ar } from "../../lib/storyFormat";
import { ClassChip, Progress } from "./ui";

export default function SchoolHome() {
  return (
    <ParentShell
      area="school"
      title={(_, name, s, k) =>
        fill(s.home_title, { org: k.org_name || name || "" })
      }
      subtitle={(_, __, s) => s.home_subtitle}
    >
      {(c) => <Home {...c} />}
    </ParentShell>
  );
}

function Home({ s, kids }: ParentCtx) {
  const asg = useAssignments(true);
  const students = kids.children;
  const activeWeek = students.filter((k) => k.week_seconds > 0).length;
  const stars = students.reduce((n, k) => n + k.stars, 0);
  const top = [...students]
    .sort((a, b) => b.week_seconds - a.week_seconds)
    .filter((k) => k.week_seconds > 0)
    .slice(0, 5);
  const steps = [
    kids.classes.length > 0,
    students.length > 0,
    (asg.data?.length ?? 0) > 0,
  ];
  const links = ["/school/classes", "/school/students", "/school/assignments"];

  return (
    <div className="space-y-6">
      {asg.data && steps.some((d) => !d) && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[2rem] border-2 border-dashed border-gold-400/70 p-5"
        >
          <h2 className="mb-3 text-xl font-extrabold text-gold-200">
            {s.start_title}
          </h2>
          <ol className="grid gap-3 sm:grid-cols-3">
            {s.start_steps.map((t, i) => (
              <li key={t}>
                <Link
                  to={links[i] ?? "/school"}
                  className={`flex items-center gap-3 rounded-2xl p-3 font-extrabold transition hover:scale-[1.02] ${steps[i] ? "bg-green-400/15 text-green-200" : "bg-night-900/60 text-white"}`}
                >
                  <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${steps[i] ? "bg-green-400 text-night-900" : "bg-gold-300 text-night-900"}`}
                  >
                    {steps[i] ? "✓" : ar(i + 1)}
                  </span>
                  {t}
                </Link>
              </li>
            ))}
          </ol>
        </motion.section>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile
          label={s.tile_classes}
          value={ar(kids.classes.length)}
          icon="🏷️"
        />
        <Tile
          label={s.tile_students}
          value={`${ar(students.length)} / ${ar(kids.limit)}`}
          icon="👧"
        />
        <Tile label={s.tile_active} value={ar(activeWeek)} icon="🔥" />
        <Tile label={s.tile_stars} value={ar(stars)} icon="⭐" />
      </div>

      <Card title={s.home_classes}>
        {kids.classes.length === 0 ? (
          <p className="text-lilac">{s.no_classes}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {kids.classes.map((cl, i) => {
              const list = students.filter((k) => k.class_id === cl.id);
              const active = list.filter((k) => k.week_seconds > 0).length;
              return (
                <motion.div
                  key={cl.id}
                  initial={{ opacity: 0, y: 20, rotateX: -20 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ delay: i * 0.06 }}
                >
                  <Tilt3D>
                    <Link
                      to={`/school/students?class=${cl.id}`}
                      className="block overflow-hidden rounded-3xl bg-night-900/70 ring-1 ring-white/10 transition hover:ring-gold-300"
                    >
                      <div
                        className="flex items-center gap-3 p-4"
                        style={{
                          background: `linear-gradient(135deg, ${cl.color}40, transparent)`,
                        }}
                      >
                        <span
                          className="grid h-14 w-14 place-items-center rounded-2xl text-3xl shadow-lg"
                          style={{ background: cl.color }}
                        >
                          {cl.icon}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xl font-extrabold text-white">
                            {cl.name}
                          </p>
                          <p className="truncate text-sm text-lilac">
                            {[cl.teacher, cl.age_label]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        </div>
                      </div>
                      <div className="p-4 pt-2">
                        <Progress
                          value={active}
                          total={list.length}
                          label={`${fill(s.students_count, { n: ar(list.length) })} · ${s.tile_active} ${ar(active)}`}
                        />
                      </div>
                    </Link>
                  </Tilt3D>
                </motion.div>
              );
            })}
          </div>
        )}
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title={s.home_top}>
          {top.length === 0 ? (
            <p className="text-lilac">{s.rep_none}</p>
          ) : (
            <ol className="space-y-2">
              {top.map((k, i) => (
                <li key={k.id}>
                  <Link
                    to={`/school/reports/${k.id}`}
                    className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-white/5"
                  >
                    <span className="w-6 text-center text-lg font-extrabold text-gold-300">
                      {ar(i + 1)}
                    </span>
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-xl"
                      style={{ background: k.color }}
                    >
                      {k.avatar}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-extrabold text-white">
                        {k.name}
                      </span>
                      <ClassChip
                        c={kids.classes.find((c) => c.id === k.class_id)}
                        s={s}
                      />
                    </span>
                    <span className="text-end text-sm">
                      <span className="block font-bold text-white">
                        {duration(k.week_seconds)}
                      </span>
                      <span className="text-gold-300">★ {ar(k.stars)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </Card>

        <Card title={s.home_asg}>
          {!asg.data?.length ? (
            <p className="text-lilac">{s.asg_empty}</p>
          ) : (
            <ul className="space-y-4">
              {asg.data.slice(0, 4).map((a) => (
                <li key={a.id}>
                  <Progress
                    value={a.done.length}
                    total={a.students}
                    label={`${a.title} — ${fill(s.asg_done, { done: ar(a.done.length), total: ar(a.students) })}`}
                  />
                </li>
              ))}
            </ul>
          )}
          <Link
            to="/school/assignments"
            className="mt-4 inline-block font-bold text-gold-300 underline"
          >
            {s.see_all}
          </Link>
        </Card>
      </div>
    </div>
  );
}
