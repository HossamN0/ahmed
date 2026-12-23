// إعدادات ولي الأمر ووقت الشاشة
import { useState, type ReactNode } from "react";
import { m as motion } from "motion/react";
import { useQueryClient } from "@tanstack/react-query";
import ParentShell, { type ParentCtx } from "./ParentShell";
import { useSiteBlock } from "../../api/queries";
import type { SiteBlocks } from "../../api/types";
import { fill } from "../../lib/children";
import {
  setPin,
  unlockParent,
  useSaveSettings,
  useSettings,
  type Settings,
} from "../../lib/settings";
import { supabase } from "../../lib/supabase";
import { ar } from "../../lib/storyFormat";
import { PageLoading } from "../../components/QueryState";

export default function ParentSettings() {
  const sb = useSiteBlock("settings").data;
  if (!sb) return <PageLoading />;
  return (
    <ParentShell area="any" title={() => sb.title} subtitle={() => sb.subtitle}>
      {(c) => <SettingsView c={c} sb={sb} />}
    </ParentShell>
  );
}

function SettingsView({ c, sb }: { c: ParentCtx; sb: SiteBlocks["settings"] }) {
  const settings = useSettings(c.userId);
  if (!settings.data) return <PageLoading />;
  return <Form c={c} sb={sb} initial={settings.data} />;
}

function Form({
  c,
  sb,
  initial,
}: {
  c: ParentCtx;
  sb: SiteBlocks["settings"];
  initial: Settings;
}) {
  const qc = useQueryClient();
  const save = useSaveSettings();
  const startLimits = () =>
    Object.fromEntries(
      c.kids.children.map((k) => [k.id, k.daily_minutes]),
    ) as Record<string, number | null>;
  const [s, setS] = useState(initial);
  const [limits, setLimits] = useState(startLimits);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => {
    setS((x) => ({ ...x, [k]: v }));
    setMsg(null);
  };

  const submit = async () => {
    setBusy(true);
    const err = await save(s);
    const changed = c.kids.children.filter(
      (k) => k.daily_minutes !== limits[k.id],
    );
    const errs = await Promise.all(
      changed.map((k) =>
        supabase
          .from("children")
          .update({ daily_minutes: limits[k.id] })
          .eq("id", k.id),
      ),
    );
    await qc.invalidateQueries({ queryKey: ["children"] });
    setBusy(false);
    setMsg(
      err || errs.some((r) => r.error)
        ? { ok: false, text: err ?? "حصلت مشكلة، جرّب تاني" }
        : { ok: true, text: sb.saved },
    );
  };
  const reset = () => {
    setS(initial);
    setLimits(startLimits());
    setMsg(null);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-2">
        <Card icon="⏰" title={sb.screen_title}>
          <div className="space-y-5">
            {c.kids.children.map((k) => {
              const on = limits[k.id] !== null;
              const v = limits[k.id] ?? 60;
              return (
                <div
                  key={k.id}
                  className="border-b border-white/10 pb-4 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="grid h-12 w-12 place-items-center rounded-full text-2xl"
                      style={{ background: k.color }}
                    >
                      {k.avatar}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-lg font-extrabold text-white">
                        {k.name}
                      </p>
                      <p className="text-sm text-lilac">
                        {on ? fill(sb.per_day, { n: ar(v) }) : sb.no_limit}
                      </p>
                    </div>
                    <Toggle
                      label={`${sb.limit_on} — ${k.name}`}
                      on={on}
                      onChange={(x) =>
                        setLimits((l) => ({ ...l, [k.id]: x ? 60 : null }))
                      }
                      text={sb.limit_on}
                    />
                  </div>
                  {on && (
                    <div className="mt-3">
                      <input
                        type="range"
                        min={15}
                        max={180}
                        step={5}
                        value={v}
                        aria-label={`${sb.screen_title} — ${k.name}`}
                        aria-valuetext={fill(sb.per_day, { n: ar(v) })}
                        onChange={(e) =>
                          setLimits((l) => ({
                            ...l,
                            [k.id]: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[var(--color-gold-300)]"
                      />
                      <div className="flex justify-between text-xs text-lilac">
                        <span>{sb.min_label}</span>
                        <span>{sb.max_label}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            <Row label={sb.bedtime_on}>
              <Toggle
                label={sb.bedtime_on}
                on={s.bedtime_on}
                onChange={(x) => set("bedtime_on", x)}
              />
            </Row>
            {s.bedtime_on && (
              <div className="grid grid-cols-2 gap-3">
                <TimeField
                  label={sb.bedtime}
                  value={s.bedtime}
                  onChange={(v) => set("bedtime", v)}
                />
                <TimeField
                  label={sb.wake_time}
                  value={s.wake_time}
                  onChange={(v) => set("wake_time", v)}
                />
              </div>
            )}
          </div>
        </Card>

        <Card icon="🔔" title={sb.sound_title}>
          <Row label={sb.weekly_report}>
            <Toggle
              label={sb.weekly_report}
              on={s.weekly_report}
              onChange={(x) => set("weekly_report", x)}
            />
          </Row>
          <Row label={sb.renew_alert}>
            <Toggle
              label={sb.renew_alert}
              on={s.renew_alert}
              onChange={(x) => set("renew_alert", x)}
            />
          </Row>
          <Row label={sb.time_alert}>
            <Toggle
              label={sb.time_alert}
              on={s.time_alert}
              onChange={(x) => set("time_alert", x)}
            />
          </Row>
          <Row label={sb.click_sounds}>
            <Toggle
              label={sb.click_sounds}
              on={s.click_sounds}
              onChange={(x) => set("click_sounds", x)}
            />
          </Row>
          <Row label={sb.volume}>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={s.volume}
              aria-label={sb.volume}
              onChange={(e) => set("volume", Number(e.target.value))}
              className="w-40 accent-[var(--color-gold-300)]"
            />
          </Row>
        </Card>

        <Card icon="🛡️" title={sb.content_title}>
          <Row label={sb.hide_games_school}>
            <Toggle
              label={sb.hide_games_school}
              on={s.hide_games_school}
              onChange={(x) => set("hide_games_school", x)}
            />
          </Row>
        </Card>

        <Card icon="🔒" title={sb.pin_title}>
          <PinSection sb={sb} hasPin={initial.has_pin} />
          <Row label={sb.pin_for_parent}>
            <Toggle
              label={sb.pin_for_parent}
              on={s.pin_for_parent}
              onChange={(x) => set("pin_for_parent", x)}
            />
          </Row>
          <Row label={sb.pin_for_payment}>
            <Toggle
              label={sb.pin_for_payment}
              on={s.pin_for_payment}
              onChange={(x) => set("pin_for_payment", x)}
            />
          </Row>
        </Card>
      </div>

      <div className="glass-gold flex flex-wrap items-center gap-3 rounded-full bg-night-900/90 p-2 ps-6">
        <span
          className={`flex-1 text-sm font-bold ${msg ? (msg.ok ? "text-green-300" : "text-rose-300") : "text-lilac"}`}
          role="status"
        >
          {msg?.text ?? sb.apply_note}
        </span>
        <button
          onClick={reset}
          className="rounded-full border-2 border-gold-400/70 px-5 py-2.5 font-extrabold text-gold-200 transition hover:scale-105"
        >
          {sb.cancel}
        </button>
        <button
          onClick={submit}
          disabled={busy}
          className="btn-gold rounded-full px-8 py-2.5 text-lg font-extrabold transition hover:scale-105 disabled:opacity-60"
        >
          {busy ? "..." : sb.save}
        </button>
      </div>
    </div>
  );
}

// تعيين/تغيير/شيل الرقم السري
function PinSection({
  sb,
  hasPin,
}: {
  sb: SiteBlocks["settings"];
  hasPin: boolean;
}) {
  const qc = useQueryClient();
  const [mode, setMode] = useState<"idle" | "verify" | "new">("idle");
  const [remove, setRemove] = useState(false);
  const [oldPin, setOldPin] = useState("");
  const [a, setA] = useState("");
  const [bPin, setB] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const done = async (text: string) => {
    unlockParent(); // ولي الأمر لسه مأكد الرقم: مانقفلش عليه الصفحة
    await qc.invalidateQueries({ queryKey: ["settings"] });
    setMode("idle");
    setA("");
    setB("");
    setMsg({ ok: true, text });
  };
  const apply = async (old: string, next: string | null) => {
    const r = await setPin(old, next);
    if (r === "ok") return done(next ? sb.pin_saved : sb.pin_remove + " ✓");
    setMsg({
      ok: false,
      text:
        r === "locked"
          ? sb.pin_locked
          : r === "wrong"
            ? sb.pin_wrong
            : "حصلت مشكلة، جرّب تاني",
    });
    setMode("idle");
  };

  if (mode === "verify")
    return (
      <div className="mb-4 rounded-3xl bg-night-900/60 p-4">
        <PinPadInline
          sb={sb}
          title={sb.pin_old}
          onPin={(p) => {
            setOldPin(p);
            if (remove) void apply(p, null);
            else setMode("new");
          }}
        />
      </div>
    );
  if (mode === "new") {
    const valid = /^\d{4}$/.test(a) && a === bPin;
    return (
      <form
        className="mb-4 space-y-3 rounded-3xl bg-night-900/60 p-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (a !== bPin) return setMsg({ ok: false, text: sb.pin_mismatch });
          if (valid) void apply(oldPin, a);
        }}
      >
        <PinInput label={sb.pin_new} value={a} onChange={setA} />
        <PinInput label={sb.pin_confirm} value={bPin} onChange={setB} />
        {msg && !msg.ok && (
          <p className="font-bold text-rose-300">{msg.text}</p>
        )}
        <div className="flex gap-2">
          <button
            disabled={!/^\d{4}$/.test(a) || bPin.length < 4}
            className="btn-gold flex-1 rounded-full py-2.5 font-extrabold disabled:opacity-50"
          >
            {oldPin ? sb.pin_change : sb.pin_set}
          </button>
          <button
            type="button"
            onClick={() => setMode("idle")}
            className="rounded-full border-2 border-gold-400/70 px-5 font-extrabold text-gold-200"
          >
            {sb.cancel}
          </button>
        </div>
      </form>
    );
  }
  return (
    <div className="mb-4">
      <p className="mb-2 font-bold text-white">{sb.pin_label}</p>
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex gap-2" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`h-4 w-4 rounded-full border-2 border-gold-300 ${hasPin ? "bg-gold-300" : ""}`}
            />
          ))}
        </span>
        <button
          onClick={() => {
            setRemove(false);
            setMsg(null);
            setMode(hasPin ? "verify" : "new");
          }}
          className="rounded-full border-2 border-gold-400/70 px-5 py-2 font-extrabold text-gold-200 transition hover:scale-105"
        >
          {hasPin ? sb.pin_change : sb.pin_set}
        </button>
        {hasPin && (
          <button
            onClick={() => {
              setRemove(true);
              setMsg(null);
              setMode("verify");
            }}
            className="text-sm font-bold text-rose-300 underline"
          >
            {sb.pin_remove}
          </button>
        )}
      </div>
      {msg && (
        <p
          role="status"
          className={`mt-2 font-bold ${msg.ok ? "text-green-300" : "text-rose-300"}`}
        >
          {msg.text}
        </p>
      )}
    </div>
  );
}

// الرقم القديم: بنستخدم نفس اللوحة بس من غير ما نتأكد هنا (set_pin بيتأكد)
function PinPadInline({
  sb,
  title,
  onPin,
}: {
  sb: SiteBlocks["settings"];
  title: string;
  onPin: (p: string) => void;
}) {
  const [v, setV] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (/^\d{4}$/.test(v)) onPin(v);
      }}
      className="space-y-3"
    >
      <PinInput label={title} value={v} onChange={setV} />
      <button
        disabled={!/^\d{4}$/.test(v)}
        className="btn-gold w-full rounded-full py-2.5 font-extrabold disabled:opacity-50"
      >
        ✓
      </button>
      <p className="sr-only">{sb.pin_enter}</p>
    </form>
  );
}

function PinInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block font-bold text-gold-200">{label}</span>
      <input
        type="password"
        inputMode="numeric"
        autoComplete="off"
        maxLength={4}
        value={value}
        onChange={(e) =>
          onChange(
            e.target.value
              .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
              .replace(/\D/g, "")
              .slice(0, 4),
          )
        }
        className="w-40 rounded-2xl border-2 border-gold-400/50 bg-night-900/70 px-4 py-2.5 text-center text-2xl tracking-[0.6em] text-white outline-none focus:border-gold-300"
        dir="ltr"
      />
    </label>
  );
}

function Card({
  icon,
  title,
  children,
}: {
  icon: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-gold rounded-[2rem] p-5"
    >
      <h2 className="mb-4 flex items-center gap-3 text-xl font-extrabold text-gold-200">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-gold-300 text-xl">
          {icon}
        </span>
        {title}
      </h2>
      {children}
    </motion.section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/10 py-3 last:border-0">
      <span className="font-bold text-white">{label}</span>
      {children}
    </div>
  );
}

function Toggle({
  on,
  onChange,
  label,
  text,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  label: string;
  text?: string;
}) {
  return (
    <span className="flex shrink-0 items-center gap-2">
      {text && <span className="text-sm text-lilac">{text}</span>}
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
        className={`relative h-8 w-14 rounded-full transition ${on ? "bg-gold-300" : "bg-white/20"}`}
      >
        <motion.span
          layout
          className={`absolute top-1 h-6 w-6 rounded-full shadow ${on ? "end-1 bg-night-900" : "start-1 bg-white"}`}
        />
      </button>
    </span>
  );
}

function TimeField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold text-gold-200">
        {label}
      </span>
      <input
        type="time"
        value={value.slice(0, 5)}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border-2 border-gold-400/50 bg-night-900/70 px-3 py-2 text-lg text-white outline-none [color-scheme:dark] focus:border-gold-300"
      />
    </label>
  );
}
