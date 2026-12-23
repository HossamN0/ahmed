// الطلاب: فلتر بالفصل، بحث، نقل بين الفصول، إضافة واحد أو مجموعة، والتقرير لكل طالب
import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import ParentShell, { type ParentCtx } from "../parent/ParentShell";
import { useSiteBlock } from "../../api/queries";
import type { SiteBlocks } from "../../api/types";
import ChildForm from "../../components/kids/ChildForm";
import { PageLoading } from "../../components/QueryState";
import {
  addChild,
  ago,
  chooseChild,
  deleteChild,
  duration,
  fill,
  updateChild,
  type Child,
  type MyChildren,
} from "../../lib/children";
import { addStudents, moveStudent } from "../../lib/school";
import { ar } from "../../lib/storyFormat";
import { ClassChip, Dialog, StatusPill } from "./ui";

export default function SchoolStudents() {
  return (
    <ParentShell
      area="school"
      title={(_, __, s) => s.students_title}
      subtitle={(_, __, s) => s.students_subtitle}
    >
      {(c) => <Students {...c} />}
    </ParentShell>
  );
}

type Modal =
  | { type: "add" }
  | { type: "bulk" }
  | { type: "edit"; k: Child }
  | { type: "delete"; k: Child }
  | null;

function Students({ b, s, kids, userId }: ParentCtx) {
  const kb = useSiteBlock("kids").data;
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const filter = params.get("class") ?? "all";
  const [q, setQ] = useState("");
  const [modal, setModal] = useState<Modal>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const list = useMemo(() => {
    const t = q.trim();
    return kids.children.filter(
      (k) =>
        (filter === "all" ||
          (filter === "none" ? !k.class_id : k.class_id === filter)) &&
        (!t || k.name.includes(t)),
    );
  }, [kids.children, filter, q]);
  if (!kb) return <PageLoading />;
  const cls = (id: string | null) => kids.classes.find((c) => c.id === id);
  const canAdd = kids.children.length < kids.limit;
  const defaultClass = filter !== "all" && filter !== "none" ? filter : null;
  const tabs = [
    { id: "all", label: s.all_classes, n: kids.children.length },
    ...kids.classes.map((c) => ({
      id: c.id,
      label: `${c.icon} ${c.name}`,
      n: kids.children.filter((k) => k.class_id === c.id).length,
    })),
  ];
  const orphans = kids.children.filter((k) => !k.class_id).length;
  if (orphans && kids.classes.length)
    tabs.push({ id: "none", label: s.no_class, n: orphans });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-gold-300/15 px-4 py-1.5 font-bold text-gold-200">
          {fill(s.students_limit, {
            n: ar(kids.children.length),
            limit: ar(kids.limit),
          })}
        </span>
        <div className="ms-auto flex gap-2">
          {canAdd && (
            <>
              <button
                onClick={() => setModal({ type: "bulk" })}
                className="rounded-full border-2 border-gold-400/70 px-5 py-2 font-extrabold text-gold-200 transition hover:scale-105"
              >
                {s.bulk_add}
              </button>
              <button
                onClick={() => setModal({ type: "add" })}
                className="btn-gold rounded-full px-5 py-2 font-extrabold transition hover:scale-105"
              >
                + {s.add_student}
              </button>
            </>
          )}
        </div>
      </div>
      {msg && (
        <p
          role="status"
          className="rounded-2xl bg-green-400/15 px-4 py-2 font-bold text-green-200"
        >
          {msg}
        </p>
      )}

      <div className="glass-gold space-y-3 rounded-[2rem] p-4">
        <div
          role="tablist"
          aria-label={s.col_class}
          className="flex gap-2 overflow-x-auto pb-1"
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={filter === t.id}
              onClick={() =>
                setParams(t.id === "all" ? {} : { class: t.id }, {
                  replace: true,
                })
              }
              className={`shrink-0 rounded-full px-4 py-1.5 font-extrabold transition ${filter === t.id ? "bg-gold-300 text-night-900" : "border border-gold-400/50 text-gold-200 hover:bg-white/5"}`}
            >
              {t.label} <span className="opacity-70">({ar(t.n)})</span>
            </button>
          ))}
        </div>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={s.search}
          aria-label={s.search}
          className="w-full rounded-2xl border-2 border-gold-400/40 bg-night-900/70 px-4 py-2.5 font-bold text-white outline-none placeholder:text-white/40 focus:border-gold-300"
        />
      </div>

      {list.length === 0 ? (
        <p className="glass-gold rounded-3xl p-6 text-center text-lg text-lilac">
          {s.no_students}
        </p>
      ) : (
        <div className="glass-gold overflow-x-auto rounded-[2rem] p-2">
          <table className="w-full min-w-[52rem] text-start">
            <thead>
              <tr className="text-sm text-lilac">
                {[
                  s.col_student,
                  s.col_class,
                  s.col_age,
                  s.col_stars,
                  s.col_week,
                  s.col_last,
                  s.col_status,
                  "",
                ].map((h, i) => (
                  <th
                    key={i}
                    scope="col"
                    className="px-3 py-2 text-start font-bold"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.map((k) => (
                <tr
                  key={k.id}
                  className="border-t border-white/10 transition hover:bg-white/5"
                >
                  <th scope="row" className="px-3 py-2 text-start">
                    <Link
                      to={`/school/reports/${k.id}`}
                      className="flex items-center gap-3"
                    >
                      <span
                        className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-xl"
                        style={{ background: k.color }}
                      >
                        {k.avatar}
                      </span>
                      <span className="font-extrabold text-white hover:underline">
                        {k.name}
                      </span>
                    </Link>
                  </th>
                  <td className="px-3 py-2">
                    {kids.classes.length ? (
                      <select
                        value={k.class_id ?? ""}
                        aria-label={`${s.move_to}: ${k.name}`}
                        onChange={(e) =>
                          moveStudent(k.id, e.target.value || null)
                        }
                        className="rounded-xl border border-gold-400/40 bg-night-900 px-2 py-1 font-bold text-white"
                      >
                        <option value="">{s.no_class}</option>
                        {kids.classes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.icon} {c.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <ClassChip c={cls(k.class_id)} s={s} />
                    )}
                  </td>
                  <td className="px-3 py-2 text-white">{ar(k.age)}</td>
                  <td className="px-3 py-2 font-bold text-gold-300">
                    ★ {ar(k.stars)}
                  </td>
                  <td className="px-3 py-2 text-white">
                    {duration(k.week_seconds)}
                  </td>
                  <td className="px-3 py-2 text-sm text-lilac">
                    {k.last_seen ? ago(k.last_seen) : s.never}
                  </td>
                  <td className="px-3 py-2">
                    <StatusPill lastSeen={k.last_seen} s={s} />
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex justify-end gap-1">
                      <Link
                        to={`/school/reports/${k.id}`}
                        className="rounded-full bg-gold-300 px-3 py-1 text-sm font-extrabold text-night-900"
                      >
                        {s.report}
                      </Link>
                      <button
                        onClick={() => {
                          chooseChild(userId, k.id);
                          navigate("/");
                        }}
                        title={s.play_as}
                        aria-label={`${s.play_as}: ${k.name}`}
                        className="rounded-full border border-gold-400/60 px-2.5 py-1 text-sm"
                      >
                        ▶
                      </button>
                      <button
                        onClick={() => setModal({ type: "edit", k })}
                        aria-label={`${s.edit}: ${k.name}`}
                        className="rounded-full border border-gold-400/60 px-2.5 py-1 text-sm"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => setModal({ type: "delete", k })}
                        aria-label={`${s.delete}: ${k.name}`}
                        className="rounded-full border border-rose-400/60 px-2.5 py-1 text-sm"
                      >
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AnimatePresence>
        {modal?.type === "add" && (
          <Dialog label={s.add_student} onClose={() => setModal(null)}>
            <ChildForm
              b={kb}
              title={s.add_student}
              classes={kids.classes}
              classLabel={s.col_class}
              noClass={s.no_class}
              initial={{
                name: "",
                age: 5,
                avatar:
                  kb.avatars[kids.children.length % kb.avatars.length] ?? "🦁",
                color:
                  kb.colors[kids.children.length % kb.colors.length] ??
                  "#5EE0A0",
                class_id: defaultClass,
              }}
              onSave={async (c) => {
                const r = await addChild(c);
                if (r.error) return r.error;
                setModal(null);
                return null;
              }}
              onCancel={() => setModal(null)}
            />
          </Dialog>
        )}
        {modal?.type === "edit" && (
          <Dialog label={s.edit} onClose={() => setModal(null)}>
            <ChildForm
              b={kb}
              title={`${s.edit}: ${modal.k.name}`}
              classes={kids.classes}
              classLabel={s.col_class}
              noClass={s.no_class}
              initial={{
                name: modal.k.name,
                age: modal.k.age,
                avatar: modal.k.avatar,
                color: modal.k.color,
                class_id: modal.k.class_id,
              }}
              onSave={async (c) => {
                const e = await updateChild(modal.k.id, c);
                if (!e) setModal(null);
                return e;
              }}
              onCancel={() => setModal(null)}
            />
          </Dialog>
        )}
        {modal?.type === "delete" && (
          <Dialog label={s.delete} onClose={() => setModal(null)}>
            <RemoveStudent
              k={modal.k}
              kb={kb}
              s={s}
              confirm={b.delete_confirm}
              onDone={() => setModal(null)}
            />
          </Dialog>
        )}
        {modal?.type === "bulk" && (
          <Dialog label={s.bulk_title} onClose={() => setModal(null)}>
            <BulkAdd
              s={s}
              kb={kb}
              kids={kids}
              defaultClass={defaultClass}
              onDone={(n) => {
                setModal(null);
                setMsg(fill(s.bulk_done, { n: ar(n) }));
              }}
            />
          </Dialog>
        )}
      </AnimatePresence>
    </div>
  );
}

function RemoveStudent({
  k,
  kb,
  s,
  confirm,
  onDone,
}: {
  k: Child;
  kb: SiteBlocks["kids"];
  s: SiteBlocks["school"];
  confirm: string;
  onDone: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="space-y-4 text-center">
      <span
        className="mx-auto grid h-20 w-20 place-items-center rounded-full text-5xl"
        style={{ background: k.color }}
      >
        {k.avatar}
      </span>
      <p className="text-lg font-bold text-white">
        {fill(confirm, { name: k.name })}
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
            const e = await deleteChild(k.id);
            setBusy(false);
            if (e) setError(e);
            else onDone();
          }}
          className="flex-1 rounded-full bg-rose-500 py-3 text-lg font-extrabold text-white disabled:opacity-60"
        >
          {s.delete}
        </button>
        <button
          onClick={onDone}
          className="rounded-full border-2 border-gold-400/70 px-6 py-3 font-extrabold text-gold-200"
        >
          {kb.cancel}
        </button>
      </div>
    </div>
  );
}

function BulkAdd({
  s,
  kb,
  kids,
  defaultClass,
  onDone,
}: {
  s: SiteBlocks["school"];
  kb: SiteBlocks["kids"];
  kids: MyChildren;
  defaultClass: string | null;
  onDone: (n: number) => void;
}) {
  const [text, setText] = useState("");
  const [age, setAge] = useState(5);
  const [cls, setCls] = useState<string | null>(defaultClass);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const names = text
    .split("\n")
    .map((n) => n.trim().slice(0, 30))
    .filter(Boolean);
  const room = kids.limit - kids.children.length;

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!names.length) return;
        setBusy(true);
        const r = await addStudents(
          names.slice(0, room),
          { age, class_id: cls },
          kb.avatars,
          kb.colors,
        );
        setBusy(false);
        if (r.error)
          setError(`${fill(s.bulk_done, { n: ar(r.added) })} — ${r.error}`);
        else onDone(r.added);
      }}
    >
      <h2 className="text-2xl font-extrabold text-gold-200">{s.bulk_title}</h2>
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
          {s.bulk_hint}
        </span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={7}
          autoFocus
          className="w-full rounded-2xl border-2 border-gold-400/50 bg-night-900/70 px-4 py-3 text-lg font-bold leading-8 text-white outline-none focus:border-gold-300"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        {kids.classes.length > 0 && (
          <label className="block">
            <span className="mb-1.5 block font-bold text-gold-200">
              {s.col_class}
            </span>
            <select
              value={cls ?? ""}
              onChange={(e) => setCls(e.target.value || null)}
              className="w-full rounded-2xl border-2 border-gold-400/50 bg-night-900/70 px-4 py-3 font-bold text-white"
            >
              <option value="">{s.no_class}</option>
              {kids.classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon} {c.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="block">
          <span className="mb-1.5 block font-bold text-gold-200">
            {s.bulk_age}
          </span>
          <input
            type="number"
            min={1}
            max={14}
            value={age}
            onChange={(e) =>
              setAge(Math.min(14, Math.max(1, +e.target.value || 1)))
            }
            className="w-full rounded-2xl border-2 border-gold-400/50 bg-night-900/70 px-4 py-3 font-bold text-white"
          />
        </label>
      </div>
      <div className="flex gap-3">
        <button
          disabled={busy || !names.length}
          className="btn-gold flex-1 rounded-full py-3 text-xl font-extrabold disabled:opacity-50"
        >
          {busy
            ? "..."
            : fill(s.bulk_save, { n: ar(Math.min(names.length, room)) })}
        </button>
        <button
          type="button"
          onClick={() => onDone(0)}
          className="rounded-full border-2 border-gold-400/70 px-6 py-3 font-extrabold text-gold-200"
        >
          {kb.cancel}
        </button>
      </div>
    </form>
  );
}
