// ملفات الأطفال: تعديل، مسح، وإضافة طفل جديد
import { useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, m as motion } from "motion/react";
import ParentShell, { type ParentCtx } from "./ParentShell";
import ChildForm from "../../components/kids/ChildForm";
import { useSiteBlock } from "../../api/queries";
import {
  addChild,
  deleteChild,
  fill,
  updateChild,
  type Child,
} from "../../lib/children";
import { ar } from "../../lib/storyFormat";

export default function ParentKids() {
  return (
    <ParentShell title={(b) => b.kids_title} subtitle={(b) => b.kids_subtitle}>
      {(c) => <Kids {...c} />}
    </ParentShell>
  );
}

type Modal =
  | { type: "add" }
  | { type: "edit"; k: Child }
  | { type: "delete"; k: Child }
  | null;

function Kids({ b, kids }: ParentCtx) {
  const kb = useSiteBlock("kids").data;
  const [params, setParams] = useSearchParams();
  const [modal, setModal] = useState<Modal>(
    params.get("add") && kids.children.length < kids.limit
      ? { type: "add" }
      : null,
  );
  const close = () => {
    setModal(null);
    if (params.has("add")) setParams({}, { replace: true });
  };
  const canAdd = kids.children.length < kids.limit;

  return (
    <>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {kids.children.map((k, i) => (
          <motion.article
            key={k.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="glass-gold flex flex-col items-center gap-3 rounded-[2rem] p-6 text-center"
          >
            <span
              className="grid h-24 w-24 place-items-center rounded-full text-5xl ring-4 ring-white/25"
              style={{ background: k.color }}
            >
              {k.avatar}
            </span>
            <h2 className="text-2xl font-extrabold text-white">{k.name}</h2>
            <p className="text-lilac">
              {fill(b.age, { n: ar(k.age) })} · ★ {ar(k.stars)} {b.stars}
            </p>
            <div className="mt-2 flex w-full gap-2">
              <button
                onClick={() => setModal({ type: "edit", k })}
                className="btn-gold flex-1 rounded-full py-2 text-lg font-extrabold transition hover:scale-[1.03]"
              >
                ✏️ {b.edit}
              </button>
              <button
                onClick={() => setModal({ type: "delete", k })}
                className="rounded-full border-2 border-rose-400/70 px-4 py-2 text-lg font-extrabold text-rose-200 transition hover:scale-[1.03]"
              >
                {b.delete}
              </button>
            </div>
          </motion.article>
        ))}
        {canAdd && kb && (
          <button
            onClick={() => setModal({ type: "add" })}
            className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-[2rem] border-2 border-dashed border-gold-400/70 p-6 text-gold-200 transition hover:-translate-y-1 hover:border-gold-300"
          >
            <span className="grid h-20 w-20 place-items-center rounded-full border-2 border-dashed border-gold-400/70 text-5xl">
              +
            </span>
            <span className="text-xl font-extrabold">{kb.add}</span>
            <span className="max-w-[16rem] text-sm text-lilac">
              {kb.limit_note.replace("{n}", ar(kids.limit))}
            </span>
          </button>
        )}
      </div>

      <AnimatePresence>
        {modal && kb && (
          <Dialog
            onClose={close}
            label={
              modal.type === "delete"
                ? fill(b.delete_title, { name: modal.k.name })
                : modal.type === "add"
                  ? kb.add_title
                  : kb.edit_title
            }
          >
            {modal.type === "add" && (
              <ChildForm
                b={kb}
                title={kb.add_title}
                onCancel={close}
                onSave={async (c) => {
                  const r = await addChild(c);
                  if (r.error) return r.error;
                  close();
                  return null;
                }}
              />
            )}
            {modal.type === "edit" && (
              <ChildForm
                b={kb}
                title={kb.edit_title}
                initial={{
                  name: modal.k.name,
                  age: modal.k.age,
                  avatar: modal.k.avatar,
                  color: modal.k.color,
                }}
                onCancel={close}
                onSave={async (c) => {
                  const err = await updateChild(modal.k.id, c);
                  if (!err) close();
                  return err;
                }}
              />
            )}
            {modal.type === "delete" && (
              <DeleteChild
                k={modal.k}
                b={b}
                cancel={kb.cancel}
                onDone={close}
              />
            )}
          </Dialog>
        )}
      </AnimatePresence>
    </>
  );
}

function DeleteChild({
  k,
  b,
  cancel,
  onDone,
}: {
  k: Child;
  b: ParentCtx["b"];
  cancel: string;
  onDone: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="text-center">
      <span
        className="mx-auto grid h-20 w-20 place-items-center rounded-full text-5xl"
        style={{ background: k.color }}
      >
        {k.avatar}
      </span>
      <h2 className="mt-3 text-2xl font-extrabold text-white">
        {fill(b.delete_title, { name: k.name })}
      </h2>
      <p className="mt-2 text-lg text-rose-200">{b.delete_body}</p>
      {error && (
        <p role="alert" className="mt-2 font-bold text-rose-300">
          {error}
        </p>
      )}
      <div className="mt-5 flex gap-3">
        <button
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            const err = await deleteChild(k.id);
            setBusy(false);
            if (err) setError(err);
            else onDone();
          }}
          className="flex-1 rounded-full bg-rose-500 py-3 text-lg font-extrabold text-white transition hover:scale-[1.02] disabled:opacity-60"
        >
          {b.delete_confirm}
        </button>
        <button
          onClick={onDone}
          className="flex-1 rounded-full border-2 border-gold-400/70 py-3 text-lg font-extrabold text-gold-200"
        >
          {cancel}
        </button>
      </div>
    </div>
  );
}

function Dialog({
  children,
  onClose,
  label,
}: {
  children: ReactNode;
  onClose: () => void;
  label: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-night-900/80 p-4 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <motion.div
        initial={{ scale: 0.85, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="glass-gold w-full max-w-lg rounded-[2rem] bg-night-900/95 p-6"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
