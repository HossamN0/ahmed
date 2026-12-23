// فورم إضافة/تعديل طفل: الاسم، العمر (+/-)، الشكل، واللون
import { useState, type FormEvent } from "react";
import { m as motion } from "motion/react";
import type { SiteBlocks } from "../../api/types";
import type { ChildInput, SchoolClass } from "../../lib/children";
import { ar } from "../../lib/storyFormat";

type Props = {
  b: SiteBlocks["kids"];
  title: string;
  initial?: ChildInput;
  onSave: (c: ChildInput) => Promise<string | null>;
  onCancel?: () => void;
  // للحضانات: اختيار الفصل
  classes?: SchoolClass[];
  classLabel?: string;
  noClass?: string;
};

export default function ChildForm({
  b,
  title,
  initial,
  onSave,
  onCancel,
  classes,
  classLabel,
  noClass,
}: Props) {
  const [c, setC] = useState<ChildInput>(
    initial ?? {
      name: "",
      age: 5,
      avatar: b.avatars[0] ?? "🦁",
      color: b.colors[0] ?? "#5EE0A0",
    },
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nameErr = !c.name.trim()
    ? "اكتب اسم الطفل"
    : c.name.trim().length > 30
      ? "الاسم طويل أوي"
      : null;
  const [tried, setTried] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (nameErr) return;
    setBusy(true);
    setError(await onSave(c));
    setBusy(false);
  };

  const age = (d: number) =>
    setC((s) => ({ ...s, age: Math.min(14, Math.max(1, s.age + d)) }));

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="flex items-center gap-4">
        <motion.span
          key={c.avatar + c.color}
          initial={{ scale: 0.6, rotate: -15 }}
          animate={{ scale: 1, rotate: 0 }}
          className="grid h-20 w-20 shrink-0 place-items-center rounded-full text-5xl shadow-[0_0_30px_rgb(255_201_40/.35)] ring-4 ring-gold-300/70"
          style={{ background: c.color }}
        >
          {c.avatar}
        </motion.span>
        <h2 className="text-2xl font-extrabold text-gold-200">{title}</h2>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-rose-400/60 bg-rose-500/15 px-4 py-2 font-bold text-rose-200"
        >
          {error}
        </p>
      )}

      <label className="block">
        <span className="mb-1.5 block font-bold text-gold-200">
          {b.name_label}
        </span>
        <input
          value={c.name}
          maxLength={30}
          autoFocus
          onChange={(e) => setC((s) => ({ ...s, name: e.target.value }))}
          aria-invalid={tried && !!nameErr}
          className="w-full rounded-2xl border-2 border-gold-400/50 bg-night-900/70 px-4 py-3 text-lg font-bold text-white outline-none transition focus:border-gold-300 focus:shadow-[0_0_20px_rgb(255_201_40/.35)]"
        />
        {tried && nameErr && (
          <span className="mt-1 block text-sm font-bold text-rose-300">
            {nameErr}
          </span>
        )}
      </label>

      {classes && classes.length > 0 && (
        <label className="block">
          <span className="mb-1.5 block font-bold text-gold-200">
            {classLabel}
          </span>
          <select
            value={c.class_id ?? ""}
            onChange={(e) =>
              setC((s) => ({ ...s, class_id: e.target.value || null }))
            }
            className="w-full rounded-2xl border-2 border-gold-400/50 bg-night-900/70 px-4 py-3 text-lg font-bold text-white outline-none focus:border-gold-300"
          >
            <option value="">{noClass}</option>
            {classes.map((k) => (
              <option key={k.id} value={k.id}>
                {k.icon} {k.name}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="flex items-center justify-between gap-3">
        <span className="font-bold text-gold-200">{b.age_label}</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => age(-1)}
            aria-label="أصغر"
            className="grid h-11 w-11 place-items-center rounded-full border-2 border-gold-400/70 text-2xl font-extrabold text-gold-200 transition hover:scale-110 active:scale-90"
          >
            −
          </button>
          <span
            className="w-10 text-center text-3xl font-extrabold text-white"
            aria-live="polite"
          >
            {ar(c.age)}
          </span>
          <button
            type="button"
            onClick={() => age(1)}
            aria-label="أكبر"
            className="btn-gold grid h-11 w-11 place-items-center rounded-full text-2xl font-extrabold transition hover:scale-110 active:scale-90"
          >
            +
          </button>
        </div>
      </div>

      <fieldset>
        <legend className="mb-2 font-bold text-gold-200">
          {b.avatar_label}
        </legend>
        <div className="grid grid-cols-6 gap-2">
          {b.avatars.map((a) => (
            <button
              type="button"
              key={a}
              onClick={() => setC((s) => ({ ...s, avatar: a }))}
              aria-pressed={c.avatar === a}
              aria-label={a}
              className={`grid aspect-square place-items-center rounded-2xl text-3xl transition hover:scale-110 ${
                c.avatar === a
                  ? "bg-gold-300/25 ring-2 ring-gold-300"
                  : "bg-night-900/60"
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 font-bold text-gold-200">
          {b.color_label}
        </legend>
        <div className="flex flex-wrap gap-3">
          {b.colors.map((col) => (
            <button
              type="button"
              key={col}
              onClick={() => setC((s) => ({ ...s, color: col }))}
              aria-pressed={c.color === col}
              aria-label={col}
              className={`h-10 w-10 rounded-full transition hover:scale-110 ${c.color === col ? "ring-4 ring-white" : "ring-2 ring-white/20"}`}
              style={{ background: col }}
            />
          ))}
        </div>
      </fieldset>

      <div className="flex gap-3 pt-1">
        <button
          disabled={busy}
          className="btn-gold flex-1 rounded-full py-3 text-xl font-extrabold transition hover:scale-[1.02] active:scale-95 disabled:opacity-60"
        >
          {busy ? "..." : b.save}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border-2 border-gold-400/70 px-6 py-3 text-lg font-extrabold text-gold-200 transition hover:scale-105"
          >
            {b.cancel}
          </button>
        )}
      </div>
    </form>
  );
}
