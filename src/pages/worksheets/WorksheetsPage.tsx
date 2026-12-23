// أوراق العمل: فلتر بالقسم والسن، وكروت 3D لكل ورقة
import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, m as motion } from "motion/react";
import PageHero from "../../components/PageHero";
import Tilt3D from "../../components/fx/Tilt3D";
import { Async } from "../../components/QueryState";
import { useSiteBlock } from "../../api/queries";
import type { SiteBlocks } from "../../api/types";
import { fill } from "../../lib/children";
import { ar } from "../../lib/storyFormat";
import { useWorksheets, type Worksheet } from "../../lib/worksheets";

const decor = ["✏️", "✦", "🖍️", "★"];
const AGES = [3, 4, 5, 6, 7, 8];

export default function WorksheetsPage() {
  const block = useSiteBlock("worksheets");
  const list = useWorksheets();
  const data =
    block.data && list.data ? { b: block.data, items: list.data } : undefined;
  return (
    <Async
      data={data}
      isLoading={block.isLoading || list.isLoading}
      error={block.error ?? list.error}
      refetch={() => (block.refetch(), list.refetch())}
    >
      {(d) => <View {...d} />}
    </Async>
  );
}

function View({
  b,
  items,
}: {
  b: SiteBlocks["worksheets"];
  items: Worksheet[];
}) {
  const [cat, setCat] = useState<string | null>(null);
  const [age, setAge] = useState<number | null>(null);
  const cats = Object.keys(b.categories).filter((c) =>
    items.some((w) => w.category === c),
  );
  const shown = items.filter(
    (w) =>
      (!cat || w.category === cat) &&
      (!age || (w.age_min <= age && w.age_max >= age)),
  );
  return (
    <div className="pb-8">
      <PageHero title={b.title} decor={decor} subtitle={b.subtitle} />
      <div
        className="mx-auto mt-8 flex max-w-5xl flex-wrap items-center justify-center gap-2"
        role="radiogroup"
        aria-label={b.title}
      >
        {[null, ...cats].map((c) => (
          <button
            key={c ?? "all"}
            role="radio"
            aria-checked={cat === c}
            onClick={() => setCat(c)}
            className={`rounded-full px-5 py-2 text-lg font-extrabold transition hover:scale-105 ${cat === c ? "bg-gold-300 text-night-900 shadow-[0_0_24px_rgb(255_201_40/.5)]" : "border-2 border-gold-400/60 text-gold-200"}`}
          >
            {c ? b.categories[c] : b.all}
          </button>
        ))}
      </div>
      <div
        className="mt-4 flex flex-wrap items-center justify-center gap-2"
        role="radiogroup"
        aria-label={b.ages_label}
      >
        <span className="font-bold text-lilac">{b.ages_label}:</span>
        {[null, ...AGES].map((a) => (
          <button
            key={a ?? "all"}
            role="radio"
            aria-checked={age === a}
            onClick={() => setAge(a)}
            className={`grid h-10 min-w-10 place-items-center rounded-full px-3 font-extrabold transition ${age === a ? "bg-gold-300 text-night-900" : "bg-white/5 text-gold-200 hover:bg-white/10"}`}
          >
            {a ? ar(a) : b.all}
          </button>
        ))}
      </div>
      <p className="mt-4 text-center text-lilac" aria-live="polite">
        {fill(b.count, { n: ar(shown.length) })}
      </p>
      {shown.length === 0 && (
        <p className="glass-gold mx-auto mt-6 max-w-md rounded-3xl p-6 text-center text-lg text-lilac">
          {b.empty}
        </p>
      )}
      <div className="mx-auto mt-6 grid max-w-6xl grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {shown.map((w, i) => (
            <motion.div
              key={w.id}
              layout
              initial={{ opacity: 0, y: 30, rotateX: -25 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{
                delay: Math.min(i, 12) * 0.04,
                type: "spring",
                stiffness: 130,
                damping: 16,
              }}
            >
              <WorksheetCard w={w} b={b} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function WorksheetCard({
  w,
  b,
}: {
  w: Worksheet;
  b: SiteBlocks["worksheets"];
}) {
  return (
    <Tilt3D>
      <Link
        to={`/worksheets/${w.slug}`}
        className="glass-gold group block overflow-hidden rounded-[1.75rem] transition hover:shadow-[0_0_40px_rgb(255_201_40/.35)]"
      >
        <div
          className="relative grid aspect-[4/3] place-items-center overflow-hidden"
          style={{
            background: `radial-gradient(circle at 50% 40%, ${w.color}66, transparent 70%)`,
          }}
        >
          {/* ورقة صغيرة مايلة شكلها 3D */}
          <div className="relative h-[78%] w-[52%] -rotate-6 rounded-lg bg-white shadow-[0_18px_30px_rgb(0_0_0/.45)] transition duration-500 group-hover:-translate-y-2 group-hover:rotate-0">
            <div className="absolute inset-x-[12%] top-[10%] h-[6%] rounded bg-neutral-300" />
            <div className="absolute inset-x-[12%] top-[20%] h-[4%] w-1/2 rounded bg-neutral-200" />
            <span className="absolute inset-0 grid place-items-center pt-[12%] text-5xl font-extrabold text-neutral-800">
              {w.emoji}
            </span>
            <div className="absolute inset-x-[12%] bottom-[12%] h-[3%] rounded border-t-2 border-dashed border-neutral-400" />
          </div>
          {w.free ? (
            <span className="absolute end-3 top-3 rounded-full bg-gradient-to-b from-green-500 to-green-700 px-3 py-0.5 text-sm font-extrabold text-white shadow-[0_0_14px_#22c55e]">
              {b.free}
            </span>
          ) : (
            <span className="absolute end-3 top-3 text-xl" aria-hidden>
              👑
            </span>
          )}
        </div>
        <div className="p-3">
          <h2 className="line-clamp-2 min-h-[3rem] text-lg font-extrabold leading-6 text-white">
            {w.title}
          </h2>
          <p className="mt-1 flex items-center justify-between text-sm">
            <span className="rounded-full bg-gold-300/15 px-2.5 py-0.5 font-bold text-gold-200">
              {b.categories[w.category] ?? w.category}
            </span>
            <span className="text-lilac">
              {fill(b.ages, { min: ar(w.age_min), max: ar(w.age_max) })}
            </span>
          </p>
        </div>
      </Link>
    </Tilt3D>
  );
}
