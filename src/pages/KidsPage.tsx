// "مين هيتعلم دلوقتي؟": الطفل يختار ملفه، أو ولي الأمر يضيف طفل جديد
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, m as motion } from "motion/react";
import PageHero from "../components/PageHero";
import ChildForm from "../components/kids/ChildForm";
import Tilt3D from "../components/fx/Tilt3D";
import { Async, PageLoading } from "../components/QueryState";
import { useSiteBlock } from "../api/queries";
import type { SiteBlocks } from "../api/types";
import { safeNext, useAccount } from "../lib/auth";
import {
  addChild,
  chooseChild,
  useActiveChildId,
  useMyChildren,
  type Child,
  type MyChildren,
} from "../lib/children";
import { ar } from "../lib/storyFormat";

const decor = ["★", "✦", "☾", "✦"];

export default function KidsPage() {
  const block = useSiteBlock("kids");
  const { account, ready } = useAccount();
  const kids = useMyChildren(account?.id);
  const { search } = useLocation();
  if (!ready) return <PageLoading />;
  if (!account)
    return (
      <Navigate
        to={`/login?next=${encodeURIComponent("/kids" + search)}`}
        replace
      />
    );
  return (
    <Async {...block}>
      {(b) => (
        <Async {...kids}>
          {(k) =>
            k.type === "nursery" ? (
              <SchoolPicker b={b} k={k} userId={account.id} />
            ) : (
              <Picker b={b} k={k} userId={account.id} />
            )
          }
        </Async>
      )}
    </Async>
  );
}

function Picker({
  b,
  k,
  userId,
}: {
  b: SiteBlocks["kids"];
  k: MyChildren;
  userId: string;
}) {
  const navigate = useNavigate();
  const next = safeNext(useLocation().search);
  const activeId = useActiveChildId();
  const [adding, setAdding] = useState(false);
  const first = k.children.length === 0;

  const go = (id: string) => {
    chooseChild(userId, id);
    navigate(next === "/kids" ? "/" : next, { replace: true });
  };
  const save = async (c: Parameters<typeof addChild>[0]) => {
    const r = await addChild(c);
    if (r.error) return r.error;
    setAdding(false);
    if (first && r.id) go(r.id);
    return null;
  };

  if (first) {
    return (
      <div className="pb-6">
        <PageHero title={b.first_title} decor={decor} subtitle={b.first_body} />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-gold mx-auto mt-8 max-w-lg rounded-[2rem] p-6"
        >
          <ChildForm b={b} title={b.add_title} onSave={save} />
          <p className="mt-4 text-center text-sm text-lilac">
            {b.limit_note.replace("{n}", ar(k.limit))}
          </p>
        </motion.div>
      </div>
    );
  }

  const canAdd = k.children.length < k.limit;
  return (
    <div className="pb-6">
      <PageHero title={b.title} decor={decor} subtitle={b.subtitle} />
      <div className="mx-auto mt-10 flex max-w-4xl flex-wrap justify-center gap-6">
        {k.children.map((c, i) => (
          <KidCard
            key={c.id}
            c={c}
            b={b}
            i={i}
            active={c.id === activeId}
            onPick={() => go(c.id)}
          />
        ))}
        {canAdd && (
          <motion.button
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: k.children.length * 0.08 }}
            onClick={() => setAdding(true)}
            className="group flex w-44 flex-col items-center gap-3 rounded-[2rem] border-2 border-dashed border-gold-400/70 p-5 text-gold-200 transition hover:-translate-y-1 hover:border-gold-300"
          >
            <span className="grid h-28 w-28 place-items-center rounded-full border-2 border-dashed border-gold-400/70 text-6xl font-light transition group-hover:rotate-90">
              +
            </span>
            <span className="text-xl font-extrabold">{b.add}</span>
          </motion.button>
        )}
      </div>
      <div className="mt-10 text-center">
        <Link
          to="/parent"
          className="inline-flex items-center gap-2 rounded-full border-2 border-gold-400/60 px-6 py-2.5 text-lg font-extrabold text-gold-200 transition hover:scale-105"
        >
          🔐 {b.parent_link}
        </Link>
      </div>

      <AnimatePresence>
        {adding && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-night-900/80 p-4 backdrop-blur-sm"
            onClick={(e) => e.target === e.currentTarget && setAdding(false)}
          >
            <motion.div
              initial={{ scale: 0.85, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              role="dialog"
              aria-modal="true"
              aria-label={b.add_title}
              className="glass-gold w-full max-w-lg rounded-[2rem] bg-night-900/95 p-6"
            >
              <ChildForm
                b={b}
                title={b.add_title}
                onSave={save}
                onCancel={() => setAdding(false)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// شاشة الطلاب في الحضانة: كل طالب يدوّر على فصله واسمه
function SchoolPicker({
  b,
  k,
  userId,
}: {
  b: SiteBlocks["kids"];
  k: MyChildren;
  userId: string;
}) {
  const s = useSiteBlock("school").data;
  const navigate = useNavigate();
  const next = safeNext(useLocation().search);
  const activeId = useActiveChildId();
  const [cls, setCls] = useState<string | null>(
    () => k.children.find((c) => c.id === activeId)?.class_id ?? null,
  );
  const [q, setQ] = useState("");
  if (!s) return <PageLoading />;
  const go = (id: string) => {
    chooseChild(userId, id);
    navigate(next === "/kids" ? "/" : next, { replace: true });
  };
  const list = k.children.filter(
    (c) =>
      (!cls || c.class_id === cls) && (!q.trim() || c.name.includes(q.trim())),
  );
  return (
    <div className="pb-6">
      <PageHero
        title={k.org_name || b.title}
        decor={decor}
        subtitle={b.subtitle}
      />
      {k.children.length === 0 ? (
        <div className="mt-10 text-center">
          <Link
            to="/school/students"
            className="btn-gold inline-block rounded-full px-8 py-3 text-xl font-extrabold"
          >
            + {s.add_student}
          </Link>
        </div>
      ) : (
        <>
          <div
            className="mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-2"
            role="tablist"
            aria-label={s.col_class}
          >
            {[
              { id: null as string | null, label: s.kids_all },
              ...k.classes.map((c) => ({
                id: c.id as string | null,
                label: `${c.icon} ${c.name}`,
              })),
            ].map((t, i) => (
              <motion.button
                key={t.id ?? "all"}
                role="tab"
                aria-selected={cls === t.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => setCls(t.id)}
                className={`rounded-full px-5 py-2 text-lg font-extrabold transition hover:scale-105 ${cls === t.id ? "bg-gold-300 text-night-900" : "border-2 border-gold-400/60 text-gold-200"}`}
              >
                {t.label}
              </motion.button>
            ))}
          </div>
          <div className="mx-auto mt-4 max-w-md">
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={s.kids_search}
              aria-label={s.kids_search}
              className="w-full rounded-full border-2 border-gold-400/50 bg-night-900/70 px-5 py-2.5 text-center text-lg font-bold text-white outline-none placeholder:text-white/40 focus:border-gold-300"
            />
          </div>
          <div className="mx-auto mt-8 flex max-w-5xl flex-wrap justify-center gap-5">
            {list.map((c, i) => (
              <KidCard
                key={c.id}
                c={c}
                b={b}
                i={Math.min(i, 12)}
                active={c.id === activeId}
                onPick={() => go(c.id)}
              />
            ))}
          </div>
        </>
      )}
      <div className="mt-10 text-center">
        <Link
          to="/school"
          className="inline-flex items-center gap-2 rounded-full border-2 border-gold-400/60 px-6 py-2.5 text-lg font-extrabold text-gold-200 transition hover:scale-105"
        >
          🏫 {s.note_title}
        </Link>
      </div>
    </div>
  );
}

function KidCard({
  c,
  b,
  i,
  active,
  onPick,
}: {
  c: Child;
  b: SiteBlocks["kids"];
  i: number;
  active: boolean;
  onPick: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotateY: -30 }}
      animate={{ opacity: 1, y: 0, rotateY: 0 }}
      transition={{ delay: i * 0.08, type: "spring", stiffness: 120 }}
    >
      <Tilt3D>
        <button
          onClick={onPick}
          className={`glass-gold group flex w-44 flex-col items-center gap-3 rounded-[2rem] p-5 transition hover:-translate-y-1 ${active ? "ring-4 ring-gold-300" : ""}`}
        >
          <motion.span
            whileHover={{ scale: 1.1, rotate: [0, -8, 8, 0] }}
            className="grid h-28 w-28 place-items-center rounded-full text-6xl shadow-[0_0_40px_rgb(255_201_40/.3)] ring-4 ring-white/30"
            style={{ background: c.color }}
          >
            {c.avatar}
          </motion.span>
          <span className="max-w-full truncate text-2xl font-extrabold text-white">
            {c.name}
          </span>
          <span className="rounded-full bg-gold-300/15 px-3 py-0.5 font-bold text-gold-200">
            ★ {ar(c.stars)} {b.stars}
          </span>
        </button>
      </Tilt3D>
    </motion.div>
  );
}
