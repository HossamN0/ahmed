// الفصول: إضافة وتعديل ومسح، وكل فصل بعدد طلابه ونشاطهم
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, m as motion } from "motion/react";
import ParentShell, { type ParentCtx } from "../parent/ParentShell";
import type { SiteBlocks } from "../../api/types";
import Tilt3D from "../../components/fx/Tilt3D";
import { duration, fill, type SchoolClass } from "../../lib/children";
import {
  addClass,
  deleteClass,
  updateClass,
  type ClassInput,
} from "../../lib/school";
import { ar } from "../../lib/storyFormat";
import { Dialog } from "./ui";

export default function SchoolClasses() {
  return (
    <ParentShell
      area="school"
      title={(_, __, s) => s.classes_title}
      subtitle={(_, __, s) => s.classes_subtitle}
    >
      {(c) => <Classes {...c} />}
    </ParentShell>
  );
}

function Classes({ s, kids }: ParentCtx) {
  const [editing, setEditing] = useState<SchoolClass | "new" | null>(null);
  const [removing, setRemoving] = useState<SchoolClass | null>(null);
  const canAdd = kids.classes.length < 10;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="rounded-full bg-gold-300/15 px-4 py-1.5 font-bold text-gold-200">
          {fill(s.class_limit, { n: ar(kids.classes.length) })}
        </span>
        {canAdd && (
          <button
            onClick={() => setEditing("new")}
            className="btn-gold rounded-full px-6 py-2.5 text-lg font-extrabold transition hover:scale-105"
          >
            + {s.add_class}
          </button>
        )}
      </div>

      {kids.classes.length === 0 && (
        <p className="glass-gold rounded-3xl p-6 text-center text-lg text-lilac">
          {s.no_classes}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {kids.classes.map((cl, i) => {
          const list = kids.children.filter((k) => k.class_id === cl.id);
          const week = list.reduce((n, k) => n + k.week_seconds, 0);
          const stars = list.reduce((n, k) => n + k.stars, 0);
          return (
            <motion.div
              key={cl.id}
              initial={{ opacity: 0, y: 30, rotateY: -25 }}
              animate={{ opacity: 1, y: 0, rotateY: 0 }}
              transition={{ delay: i * 0.07, type: "spring", stiffness: 120 }}
            >
              <Tilt3D>
                <article className="glass-gold overflow-hidden rounded-[2rem]">
                  <div
                    className="relative p-5"
                    style={{
                      background: `linear-gradient(160deg, ${cl.color}55, transparent 70%)`,
                    }}
                  >
                    <span
                      className="grid h-16 w-16 place-items-center rounded-2xl text-4xl shadow-[0_10px_30px_rgb(0_0_0/.35)]"
                      style={{ background: cl.color }}
                    >
                      {cl.icon}
                    </span>
                    <h2 className="mt-3 truncate text-2xl font-extrabold text-white">
                      {cl.name}
                    </h2>
                    <p className="truncate text-lilac">
                      {[cl.teacher, cl.age_label].filter(Boolean).join(" · ") ||
                        "—"}
                    </p>
                  </div>
                  <dl className="grid grid-cols-3 gap-2 px-5 text-center">
                    <div className="rounded-2xl bg-night-900/60 p-2">
                      <dt className="text-xs text-lilac">{s.tile_students}</dt>
                      <dd className="text-xl font-extrabold text-white">
                        {ar(list.length)}
                      </dd>
                    </div>
                    <div className="rounded-2xl bg-night-900/60 p-2">
                      <dt className="text-xs text-lilac">{s.col_week}</dt>
                      <dd className="text-sm font-extrabold text-white">
                        {duration(week)}
                      </dd>
                    </div>
                    <div className="rounded-2xl bg-night-900/60 p-2">
                      <dt className="text-xs text-lilac">{s.col_stars}</dt>
                      <dd className="text-xl font-extrabold text-gold-300">
                        {ar(stars)}
                      </dd>
                    </div>
                  </dl>
                  <div className="flex flex-wrap gap-2 p-5">
                    <Link
                      to={`/school/students?class=${cl.id}`}
                      className="btn-gold flex-1 rounded-full py-2 text-center font-extrabold"
                    >
                      {s.view_students}
                    </Link>
                    <button
                      onClick={() => setEditing(cl)}
                      className="rounded-full border-2 border-gold-400/70 px-4 py-2 font-extrabold text-gold-200 transition hover:scale-105"
                    >
                      {s.edit}
                    </button>
                    <button
                      onClick={() => setRemoving(cl)}
                      aria-label={`${s.delete_class} ${cl.name}`}
                      className="rounded-full border-2 border-rose-400/60 px-3 py-2 font-extrabold text-rose-200 transition hover:scale-105"
                    >
                      🗑
                    </button>
                  </div>
                </article>
              </Tilt3D>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {editing && (
          <Dialog
            label={editing === "new" ? s.add_class : s.edit_class}
            onClose={() => setEditing(null)}
          >
            <ClassForm
              s={s}
              initial={editing === "new" ? undefined : editing}
              onDone={() => setEditing(null)}
            />
          </Dialog>
        )}
        {removing && (
          <Dialog label={s.delete_class} onClose={() => setRemoving(null)}>
            <RemoveClass s={s} c={removing} onDone={() => setRemoving(null)} />
          </Dialog>
        )}
      </AnimatePresence>
    </div>
  );
}

function ClassForm({
  s,
  initial,
  onDone,
}: {
  s: SiteBlocks["school"];
  initial?: SchoolClass;
  onDone: () => void;
}) {
  const [c, setC] = useState<ClassInput>(
    initial ?? {
      name: "",
      age_label: "",
      teacher: "",
      icon: s.class_icons[0] ?? "🌟",
      color: s.class_colors[0] ?? "#FFC928",
    },
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const nameErr = !c.name.trim() ? s.class_name : null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (nameErr) return;
    setBusy(true);
    const err = initial ? await updateClass(initial.id, c) : await addClass(c);
    setBusy(false);
    if (err) return setError(err);
    onDone();
  };
  const field = (
    key: "name" | "age_label" | "teacher",
    label: string,
    ph: string,
    max: number,
  ) => (
    <label className="block">
      <span className="mb-1.5 block font-bold text-gold-200">{label}</span>
      <input
        value={c[key]}
        maxLength={max}
        placeholder={ph}
        autoFocus={key === "name"}
        aria-invalid={key === "name" && tried && !!nameErr}
        onChange={(e) => setC((v) => ({ ...v, [key]: e.target.value }))}
        className="w-full rounded-2xl border-2 border-gold-400/50 bg-night-900/70 px-4 py-3 text-lg font-bold text-white outline-none placeholder:text-white/30 focus:border-gold-300"
      />
    </label>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="flex items-center gap-4">
        <motion.span
          key={c.icon + c.color}
          initial={{ scale: 0.6, rotate: -15 }}
          animate={{ scale: 1, rotate: 0 }}
          className="grid h-16 w-16 place-items-center rounded-2xl text-4xl"
          style={{ background: c.color }}
        >
          {c.icon}
        </motion.span>
        <h2 className="text-2xl font-extrabold text-gold-200">
          {initial ? s.edit_class : s.add_class}
        </h2>
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-rose-400/60 bg-rose-500/15 px-4 py-2 font-bold text-rose-200"
        >
          {error}
        </p>
      )}
      {field("name", s.class_name, s.class_name_ph, 40)}
      <div className="grid gap-4 sm:grid-cols-2">
        {field("teacher", s.class_teacher, s.class_teacher_ph, 40)}
        {field("age_label", s.class_age, s.class_age_ph, 30)}
      </div>
      <fieldset>
        <legend className="mb-2 font-bold text-gold-200">{s.class_icon}</legend>
        <div className="grid grid-cols-6 gap-2">
          {s.class_icons.map((ic) => (
            <button
              type="button"
              key={ic}
              aria-label={ic}
              aria-pressed={c.icon === ic}
              onClick={() => setC((v) => ({ ...v, icon: ic }))}
              className={`grid aspect-square place-items-center rounded-2xl text-2xl transition hover:scale-110 ${c.icon === ic ? "bg-gold-300/25 ring-2 ring-gold-300" : "bg-night-900/60"}`}
            >
              {ic}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-bold text-gold-200">
          {s.class_color}
        </legend>
        <div className="flex flex-wrap gap-3">
          {s.class_colors.map((col) => (
            <button
              type="button"
              key={col}
              aria-label={col}
              aria-pressed={c.color === col}
              onClick={() => setC((v) => ({ ...v, color: col }))}
              className={`h-10 w-10 rounded-full transition hover:scale-110 ${c.color === col ? "ring-4 ring-white" : "ring-2 ring-white/20"}`}
              style={{ background: col }}
            />
          ))}
        </div>
      </fieldset>
      <div className="flex gap-3 pt-1">
        <button
          disabled={busy}
          className="btn-gold flex-1 rounded-full py-3 text-xl font-extrabold disabled:opacity-60"
        >
          {busy ? "..." : initial ? s.edit_class : s.add_class}
        </button>
        <button
          type="button"
          onClick={onDone}
          className="rounded-full border-2 border-gold-400/70 px-6 py-3 text-lg font-extrabold text-gold-200"
        >
          ✕
        </button>
      </div>
    </form>
  );
}

function RemoveClass({
  s,
  c,
  onDone,
}: {
  s: SiteBlocks["school"];
  c: SchoolClass;
  onDone: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="space-y-4 text-center">
      <p className="text-5xl">{c.icon}</p>
      <p className="text-lg font-bold text-white">
        {fill(s.delete_class_confirm, { name: c.name })}
      </p>
      {error && (
        <p role="alert" className="font-bold text-rose-300">
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <button
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            const e = await deleteClass(c.id);
            setBusy(false);
            if (e) setError(e);
            else onDone();
          }}
          className="flex-1 rounded-full bg-rose-500 py-3 text-lg font-extrabold text-white disabled:opacity-60"
        >
          {s.delete_class}
        </button>
        <button
          onClick={onDone}
          className="rounded-full border-2 border-gold-400/70 px-6 py-3 font-extrabold text-gold-200"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
