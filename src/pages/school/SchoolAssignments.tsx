// المهام: المعلّمة تختار نشاط من المحتوى وتبعته لفصل، وتتابع مين خلّصه ومين لسه
import { useDeferredValue, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, m as motion } from "motion/react";
import ParentShell, { type ParentCtx } from "../parent/ParentShell";
import type { SiteBlocks } from "../../api/types";
import { Async } from "../../components/QueryState";
import { mediaUrl } from "../../lib/supabase";
import { fill, type MyChildren } from "../../lib/children";
import {
  useAssignmentActions,
  useAssignments,
  useContentSearch,
  type Assignment,
  type SearchHit,
} from "../../lib/school";
import { ar } from "../../lib/storyFormat";
import { ClassChip, Progress } from "./ui";

export default function SchoolAssignments() {
  return (
    <ParentShell
      area="school"
      title={(_, __, s) => s.asg_title}
      subtitle={(_, __, s) => s.asg_subtitle}
    >
      {(c) => <Assignments {...c} />}
    </ParentShell>
  );
}

const today = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
const dateAr = (d: string) =>
  new Date(d + "T12:00:00").toLocaleDateString("ar-EG", {
    day: "numeric",
    month: "long",
  });

function Assignments({ s, kids }: ParentCtx) {
  const list = useAssignments(true);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        {msg && (
          <p
            role="status"
            className="rounded-full bg-green-400/15 px-4 py-1.5 font-bold text-green-200"
          >
            ✓ {msg}
          </p>
        )}
        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="btn-gold ms-auto rounded-full px-6 py-2.5 text-lg font-extrabold transition hover:scale-105"
        >
          {open ? "✕" : `+ ${s.asg_new}`}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <NewAssignment
              s={s}
              kids={kids}
              onDone={() => {
                setOpen(false);
                setMsg(s.asg_sent);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
      <Async {...list}>
        {(items) =>
          items.length === 0 ? (
            <p className="glass-gold rounded-3xl p-6 text-center text-lg text-lilac">
              {s.asg_empty}
            </p>
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {items.map((a, i) => (
                <AssignmentCard key={a.id} a={a} s={s} kids={kids} i={i} />
              ))}
            </div>
          )
        }
      </Async>
    </div>
  );
}

function Thumb({
  image,
  emoji,
  size = "h-14 w-14",
}: {
  image: string | null;
  emoji?: string | null;
  size?: string;
}) {
  const src = mediaUrl(image);
  return src ? (
    <img
      src={src}
      alt=""
      loading="lazy"
      className={`${size} shrink-0 rounded-2xl object-cover`}
    />
  ) : (
    <span
      className={`${size} grid shrink-0 place-items-center rounded-2xl bg-gold-300/15 text-2xl`}
    >
      {emoji || "⭐"}
    </span>
  );
}

function NewAssignment({
  s,
  kids,
  onDone,
}: {
  s: SiteBlocks["school"];
  kids: MyChildren;
  onDone: () => void;
}) {
  const [q, setQ] = useState("");
  const dq = useDeferredValue(q);
  const hits = useContentSearch(dq);
  const [pick, setPick] = useState<SearchHit | null>(null);
  const [cls, setCls] = useState<string | null>(kids.classes[0]?.id ?? null);
  const [due, setDue] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { add } = useAssignmentActions();

  return (
    <form
      className="glass-gold space-y-4 rounded-[2rem] p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!pick) return setError(s.asg_need_pick);
        setBusy(true);
        const err = await add({
          class_id: cls,
          kind: pick.kind,
          link: pick.link,
          title: pick.title,
          image: pick.image ?? "",
          note,
          due: due || null,
        });
        setBusy(false);
        if (err) return setError(err);
        onDone();
      }}
    >
      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-rose-400/60 bg-rose-500/15 px-4 py-2 font-bold text-rose-200"
        >
          {error}
        </p>
      )}
      <fieldset>
        <legend className="mb-2 text-lg font-extrabold text-gold-200">
          ١. {s.asg_pick}
        </legend>
        {pick ? (
          <div className="flex items-center gap-3 rounded-2xl bg-gold-300/15 p-3 ring-2 ring-gold-300">
            <Thumb image={pick.image} emoji={pick.emoji} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-extrabold text-white">
                {pick.title}
              </p>
              <p className="text-sm text-lilac">
                {s.asg_kinds[pick.kind] ?? pick.kind} · {pick.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPick(null)}
              aria-label="تغيير"
              className="rounded-full border border-gold-400/60 px-3 py-1 text-gold-200"
            >
              ✕
            </button>
          </div>
        ) : (
          <>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={s.asg_search}
              aria-label={s.asg_search}
              autoFocus
              className="w-full rounded-2xl border-2 border-gold-400/50 bg-night-900/70 px-4 py-3 text-lg font-bold text-white outline-none placeholder:text-white/40 focus:border-gold-300"
            />
            {hits.data && (
              <ul
                className="mt-2 max-h-72 space-y-1 overflow-y-auto"
                role="listbox"
                aria-label={s.asg_pick}
              >
                {hits.data.slice(0, 20).map((h) => (
                  <li key={h.link + h.title}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={false}
                      onClick={() => setPick(h)}
                      className="flex w-full items-center gap-3 rounded-2xl p-2 text-start transition hover:bg-white/10"
                    >
                      <Thumb image={h.image} emoji={h.emoji} size="h-11 w-11" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-extrabold text-white">
                          {h.title}
                        </span>
                        <span className="block truncate text-sm text-lilac">
                          {h.subtitle}
                        </span>
                      </span>
                      <span className="shrink-0 rounded-full bg-gold-300/15 px-2.5 py-0.5 text-sm font-bold text-gold-200">
                        {s.asg_kinds[h.kind] ?? h.kind}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-lg font-extrabold text-gold-200">
          ٢. {s.asg_class}
        </legend>
        <div className="flex flex-wrap gap-2">
          {[
            { id: null, label: s.all_classes },
            ...kids.classes.map((c) => ({
              id: c.id as string | null,
              label: `${c.icon} ${c.name}`,
            })),
          ].map((o) => (
            <button
              type="button"
              key={o.id ?? "all"}
              aria-pressed={cls === o.id}
              onClick={() => setCls(o.id)}
              className={`rounded-full px-4 py-1.5 font-extrabold transition ${cls === o.id ? "bg-gold-300 text-night-900" : "border border-gold-400/50 text-gold-200 hover:bg-white/5"}`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block font-bold text-gold-200">
            {s.asg_due}
          </span>
          <input
            type="date"
            min={today()}
            value={due}
            onChange={(e) => setDue(e.target.value)}
            className="w-full rounded-2xl border-2 border-gold-400/50 bg-night-900/70 px-4 py-2.5 font-bold text-white [color-scheme:dark]"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block font-bold text-gold-200">
            {s.asg_note}
          </span>
          <input
            value={note}
            maxLength={200}
            onChange={(e) => setNote(e.target.value)}
            className="w-full rounded-2xl border-2 border-gold-400/50 bg-night-900/70 px-4 py-2.5 font-bold text-white"
          />
        </label>
      </div>
      <button
        disabled={busy}
        className="btn-gold w-full rounded-full py-3 text-xl font-extrabold disabled:opacity-60"
      >
        {busy ? "..." : s.asg_save}
      </button>
    </form>
  );
}

function AssignmentCard({
  a,
  s,
  kids,
  i,
}: {
  a: Assignment;
  s: SiteBlocks["school"];
  kids: MyChildren;
  i: number;
}) {
  const [show, setShow] = useState(false);
  const { remove } = useAssignmentActions();
  const targets = kids.children.filter(
    (k) => !a.class_id || k.class_id === a.class_id,
  );
  const done = targets.filter((k) => a.done.includes(k.id));
  const waiting = targets.filter((k) => !a.done.includes(k.id));
  const overdue = a.due && a.due < today() && waiting.length > 0;
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.04 }}
      className="glass-gold rounded-[2rem] p-5"
    >
      <div className="flex items-start gap-3">
        <Thumb image={a.image} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-xl font-extrabold text-white">
            {a.title}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full bg-gold-300/15 px-2.5 py-0.5 font-bold text-gold-200">
              {s.asg_kinds[a.kind] ?? a.kind}
            </span>
            {a.class_id ? (
              <ClassChip
                c={kids.classes.find((c) => c.id === a.class_id)}
                s={s}
              />
            ) : (
              <span className="font-bold text-gold-200">{s.all_classes}</span>
            )}
            {a.due && (
              <span
                className={`font-bold ${overdue ? "text-rose-300" : "text-lilac"}`}
              >
                {overdue
                  ? s.asg_overdue
                  : fill(s.asg_due_label, { date: dateAr(a.due) })}
              </span>
            )}
          </div>
          {a.note && <p className="mt-1 text-sm text-gold-100">“{a.note}”</p>}
        </div>
      </div>
      <div className="mt-4">
        <Progress
          value={done.length}
          total={targets.length}
          label={fill(s.asg_done, {
            done: ar(done.length),
            total: ar(targets.length),
          })}
        />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          onClick={() => setShow((v) => !v)}
          aria-expanded={show}
          className="rounded-full border-2 border-gold-400/60 px-4 py-1.5 font-extrabold text-gold-200"
        >
          {s.tile_students} {show ? "▲" : "▼"}
        </button>
        <Link
          to={a.link}
          className="rounded-full border-2 border-gold-400/60 px-4 py-1.5 font-extrabold text-gold-200"
        >
          {s.asg_open}
        </Link>
        <button
          onClick={() => remove(a.id)}
          aria-label={`${s.asg_delete}: ${a.title}`}
          className="ms-auto rounded-full border-2 border-rose-400/60 px-3 py-1.5 text-rose-200"
        >
          🗑
        </button>
      </div>
      {show && (
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {[
            { t: s.asg_finished, l: done, c: "text-green-200" },
            { t: s.asg_waiting, l: waiting, c: "text-lilac" },
          ].map((g) => (
            <div key={g.t} className="rounded-2xl bg-night-900/60 p-3">
              <p className={`mb-2 font-extrabold ${g.c}`}>
                {g.t} ({ar(g.l.length)})
              </p>
              <ul className="flex flex-wrap gap-1.5">
                {g.l.map((k) => (
                  <li key={k.id}>
                    <Link
                      to={`/school/reports/${k.id}`}
                      className="flex items-center gap-1 rounded-full bg-white/5 py-0.5 ps-0.5 pe-2.5 text-sm font-bold text-white"
                    >
                      <span
                        className="grid h-6 w-6 place-items-center rounded-full text-sm"
                        style={{ background: k.color }}
                      >
                        {k.avatar}
                      </span>
                      {k.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </motion.article>
  );
}
