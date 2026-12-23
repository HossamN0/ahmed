// ورقة عمل واحدة: معاينة A4 + زرار طباعة (والطباعة بتتسجّل في نشاط الطفل)
import { createPortal } from "react-dom";
import { Link, useParams } from "react-router-dom";
import { m as motion } from "motion/react";
import HeroTitle from "../../components/fx/HeroTitle";
import Sheet, { FitSheet } from "../../components/worksheets/Sheet";
import { Async, PageLoading } from "../../components/QueryState";
import { useSiteBlock } from "../../api/queries";
import type { SiteBlocks } from "../../api/types";
import { withNext } from "../../lib/auth";
import { fill } from "../../lib/children";
import { ar } from "../../lib/storyFormat";
import {
  trackPrint,
  useWorksheetContent,
  useWorksheets,
  type Worksheet,
} from "../../lib/worksheets";
import { WorksheetCard } from "./WorksheetsPage";

export default function WorksheetPage() {
  const { slug } = useParams();
  const block = useSiteBlock("worksheets");
  const list = useWorksheets();
  const w = list.data?.find((x) => x.slug === slug);
  const data =
    block.data && list.data
      ? w
        ? { b: block.data, w, all: list.data }
        : null
      : undefined;
  return (
    <Async
      data={data}
      isLoading={block.isLoading || list.isLoading}
      error={block.error ?? list.error}
      refetch={() => (block.refetch(), list.refetch())}
    >
      {(d) => <View key={d.w.id} {...d} />}
    </Async>
  );
}

function View({
  b,
  w,
  all,
}: {
  b: SiteBlocks["worksheets"];
  w: Worksheet;
  all: Worksheet[];
}) {
  const content = useWorksheetContent(w.id);
  const related = all
    .filter((x) => x.id !== w.id && x.category === w.category)
    .concat(all.filter((x) => x.id !== w.id && x.category !== w.category))
    .slice(0, 4);
  const print = () => {
    trackPrint(w);
    window.print();
  };
  return (
    <div className="pb-8 pt-6">
      <Link
        to="/worksheets"
        className="inline-flex items-center gap-2 rounded-full border-2 border-gold-400/60 px-4 py-1.5 font-extrabold text-gold-200 transition hover:scale-105"
      >
        → {b.back}
      </Link>
      <section className="mt-4 text-center">
        <HeroTitle text={w.title} className="text-4xl sm:text-5xl" />
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <span className="rounded-full bg-gold-300/15 px-4 py-1 font-bold text-gold-200">
            {b.categories[w.category] ?? w.category}
          </span>
          <span className="rounded-full bg-gold-300/15 px-4 py-1 font-bold text-gold-200">
            🎁 {fill(b.ages, { min: ar(w.age_min), max: ar(w.age_max) })}
          </span>
          {w.free && (
            <span className="rounded-full bg-gradient-to-b from-green-500 to-green-700 px-4 py-1 font-extrabold text-white">
              {b.free}
            </span>
          )}
        </div>
      </section>

      <div className="mx-auto mt-6 grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <motion.div
          initial={{ opacity: 0, y: 40, rotateX: 18 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ type: "spring", stiffness: 80, damping: 14 }}
          style={{ transformPerspective: 1400 }}
          className="mx-auto w-full max-w-[794px]"
        >
          {content.isLoading ? (
            <PageLoading />
          ) : content.data ? (
            <div className="overflow-hidden rounded-2xl shadow-[0_30px_80px_rgb(0_0_0/.55)] ring-4 ring-gold-300/40">
              <FitSheet>
                <Sheet w={w} data={content.data} b={b} />
              </FitSheet>
              {createPortal(
                <div className="print-root">
                  <Sheet w={w} data={content.data} b={b} />
                </div>,
                document.body,
              )}
            </div>
          ) : (
            <div className="glass-gold grid aspect-[210/297] place-items-center rounded-2xl p-6 text-center">
              <div>
                <p className="text-6xl">🔒</p>
                <p className="mt-3 text-2xl font-extrabold text-white">
                  {b.locked_title}
                </p>
                <Link
                  to={withNext("/subscribe", `/worksheets/${w.slug}`)}
                  className="btn-gold mt-4 inline-block rounded-full px-6 py-2.5 text-lg font-extrabold"
                >
                  ★ {b.locked_cta}
                </Link>
              </div>
            </div>
          )}
        </motion.div>

        <aside className="space-y-4 self-start lg:sticky lg:top-24">
          <button
            onClick={print}
            disabled={!content.data}
            className="btn-gold flex w-full items-center justify-center gap-2 rounded-full py-4 text-2xl font-extrabold transition hover:scale-[1.03] active:scale-95 disabled:opacity-50"
          >
            🖨️ {b.print}
          </button>
          <p className="text-center text-sm text-lilac">{b.print_hint}</p>
          <div className="glass-gold rounded-3xl p-4">
            <p className="mb-2 font-extrabold text-gold-200">{b.tips_title}</p>
            <ul className="space-y-2 text-sm text-gold-100">
              {b.tips.map((t) => (
                <li key={t} className="flex gap-2">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gold-300" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mx-auto mt-10 max-w-6xl">
          <h2 className="mb-4 text-2xl font-extrabold text-gold-200">
            {b.related}
          </h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map((r) => (
              <WorksheetCard key={r.id} w={r} b={b} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
