// ورقة العمل نفسها: صفحة A4 بيضا بحبر أسود، معمولة تتطبع زي ما هي
// العرض ثابت (٧٩٤px = ٢١٠مم) وبتتصغّر على الشاشة بـ transform بس
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { SiteBlocks } from "../../api/types";
import type { Worksheet, WorksheetData } from "../../lib/worksheets";
import { mediaUrl } from "../../lib/supabase";

const W = 794;
const H = 1123;
const toAr = (n: number | string) =>
  String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);

// بيصغّر الورقة على قد المكان اللي هي فيه
export function FitSheet({
  children,
  width = W,
  height = H,
}: {
  children: ReactNode;
  width?: number;
  height?: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() =>
      setK(Math.min(1, el.clientWidth / width)),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={box} className="sheet-fit w-full" style={{ height: height * k }}>
      <div
        className="sheet-scale origin-top-right"
        style={{ width, transform: `scale(${k})` }}
      >
        {children}
      </div>
    </div>
  );
}

export default function Sheet({
  w,
  data,
  b,
}: {
  w: Worksheet;
  data: WorksheetData;
  b: SiteBlocks["worksheets"];
}) {
  return (
    <div
      className="print-sheet relative flex flex-col bg-white text-black"
      style={{
        width: W,
        height: H,
        padding: 40,
        fontFamily: "var(--font-sans)",
      }}
      dir="rtl"
    >
      <header className="flex items-start justify-between gap-4 border-b-2 border-black pb-3">
        <div>
          <p className="text-[34px] font-extrabold leading-tight">{w.title}</p>
          <div className="mt-2 flex gap-8 text-lg">
            <span>
              {b.name}:{" "}
              <span className="inline-block w-56 border-b-2 border-dotted border-black" />
            </span>
            <span>
              {b.date}:{" "}
              <span className="inline-block w-32 border-b-2 border-dotted border-black" />
            </span>
          </div>
        </div>
        <div className="grid h-20 w-20 shrink-0 place-items-center rounded-full border-[3px] border-black text-[40px]">
          {w.emoji}
        </div>
      </header>
      {w.instructions && (
        <p className="mt-4 rounded-2xl border-2 border-black px-4 py-2 text-xl font-bold">
          ✏️ {w.instructions}
        </p>
      )}
      <main className="mt-5 flex-1 overflow-hidden">
        <Body w={w} data={data} />
      </main>
      <footer className="flex items-center justify-between border-t-2 border-black pt-2 text-base">
        <span className="font-extrabold">🏮 {b.footer}</span>
        <span className="text-2xl tracking-widest">☆ ☆ ☆</span>
      </footer>
    </div>
  );
}

function Body({ w, data }: { w: Worksheet; data: WorksheetData }) {
  switch (w.kind) {
    case "trace":
      return <Trace items={data.items ?? []} ltr={data.dir === "ltr"} />;
    case "count":
      return (
        <Count rows={(data.rows ?? []) as { emoji: string; n: number }[]} />
      );
    case "math":
      return (
        <MathRows
          rows={
            (data.rows ?? []) as {
              a: number;
              b: number;
              op: "+" | "-";
              emoji: string;
            }[]
          }
        />
      );
    case "match":
      return <Match pairs={data.pairs ?? []} />;
    case "sequence":
      return (
        <Sequence
          rows={((data.rows ?? []) as (string | (number | null)[])[]).map(
            parseRow,
          )}
        />
      );
    case "first_letter":
      return (
        <FirstLetter
          rows={
            (data.rows ?? []) as {
              emoji: string;
              word: string;
              choices: string[];
            }[]
          }
        />
      );
    case "image":
      return data.image ? (
        <img
          src={mediaUrl(data.image)}
          alt=""
          className="h-full w-full object-contain"
        />
      ) : null;
  }
}

// تتبّع: نسخة كاملة، وبعدها نسخ منقّطة، وخطوط الكتابة
function Trace({ items, ltr }: { items: string[]; ltr: boolean }) {
  const rows = items.slice(0, 6);
  const h = Math.min(170, Math.floor(860 / Math.max(rows.length, 1)));
  return (
    <div className="flex h-full flex-col justify-around">
      {rows.map((t) => {
        const word = t.length > 1;
        const copies = word ? 3 : 5;
        const step = 714 / (copies + 1);
        const size = (h - 30) * (word ? 0.62 : 0.78);
        const xs = Array.from({ length: copies + 1 }, (_, i) =>
          ltr ? step / 2 + i * step : 714 - step / 2 - i * step,
        );
        return (
          <svg
            key={t}
            viewBox={`0 0 714 ${h}`}
            width="100%"
            height={h}
            aria-label={t}
          >
            <line
              x1="0"
              x2="714"
              y1={h * 0.2}
              y2={h * 0.2}
              stroke="#999"
              strokeWidth="1"
            />
            <line
              x1="0"
              x2="714"
              y1={h * 0.5}
              y2={h * 0.5}
              stroke="#bbb"
              strokeWidth="1"
              strokeDasharray="6 6"
            />
            <line
              x1="0"
              x2="714"
              y1={h * 0.8}
              y2={h * 0.8}
              stroke="#000"
              strokeWidth="2"
            />
            {xs.map((x, i) => (
              <text
                key={i}
                x={x}
                y={h * 0.74}
                fontSize={size}
                textAnchor="middle"
                fontWeight={800}
                fill={i === 0 ? "#000" : "none"}
                stroke={i === 0 ? "none" : "#555"}
                strokeWidth={i === 0 ? 0 : 2}
                strokeDasharray={i === 0 ? undefined : "3 5"}
                direction={ltr ? "ltr" : "rtl"}
              >
                {t}
              </text>
            ))}
          </svg>
        );
      })}
    </div>
  );
}

const Box = ({
  children,
  size = 72,
}: {
  children?: ReactNode;
  size?: number;
}) => (
  <span
    className="grid shrink-0 place-items-center rounded-xl border-[3px] border-black text-4xl font-extrabold"
    style={{ width: size, height: size }}
  >
    {children}
  </span>
);

function Count({ rows }: { rows: { emoji: string; n: number }[] }) {
  return (
    <div className="flex h-full flex-col justify-around">
      {rows.slice(0, 6).map((r, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-4 rounded-3xl border-2 border-dashed border-black px-5 py-3"
        >
          <div className="flex flex-wrap gap-2 text-[44px] leading-none">
            {Array.from({ length: Math.min(r.n, 12) }, (_, j) => (
              <span key={j}>{r.emoji}</span>
            ))}
          </div>
          <Box />
        </div>
      ))}
    </div>
  );
}

function MathRows({
  rows,
}: {
  rows: { a: number; b: number; op: "+" | "-"; emoji: string }[];
}) {
  const group = (n: number, e: string, cross = 0) => (
    <span className="flex max-w-[15rem] flex-wrap justify-center gap-1 rounded-2xl border-2 border-black p-2 text-[34px] leading-none">
      {Array.from({ length: n }, (_, j) => (
        <span key={j} className="relative">
          {e}
          {j >= n - cross && (
            <span className="absolute inset-0 grid place-items-center text-[40px] font-black">
              ✕
            </span>
          )}
        </span>
      ))}
    </span>
  );
  return (
    <div className="flex h-full flex-col justify-around">
      {rows.slice(0, 5).map((r, i) => (
        <div key={i} className="flex items-center justify-center gap-4">
          {r.op === "+" ? (
            <>
              {group(r.a, r.emoji)}
              <span className="text-5xl font-black">+</span>
              {group(r.b, r.emoji)}
            </>
          ) : (
            group(r.a, r.emoji, r.b)
          )}
          <span className="text-5xl font-black">=</span>
          <Box />
          {/* المعادلة من اليمين للشمال زي ما بتتكتب بالعربي، وكل جزء لوحده علشان الترتيب مايتلخبطش */}
          <span className="ms-4 flex items-center gap-2 text-3xl font-bold">
            {[toAr(r.a), r.op === "+" ? "+" : "−", toAr(r.b), "=", "⬚"].map(
              (x, j) => (
                <span key={j}>{x}</span>
              ),
            )}
          </span>
        </div>
      ))}
    </div>
  );
}

// ترتيب ثابت (من غير random) علشان الورقة ماتتغيرش كل ما تفتحها
const shuffle = <T,>(a: T[]) =>
  a
    .map((x, i) => ({ x, k: (i * 7 + 3) % a.length }))
    .sort((p, q) => p.k - q.k)
    .map((p) => p.x);

function Match({ pairs }: { pairs: { word: string; emoji: string }[] }) {
  const ps = pairs.slice(0, 6);
  const pics = shuffle(ps);
  return (
    <div className="flex h-full justify-between px-6">
      <ul className="flex flex-col justify-around">
        {ps.map((p) => (
          <li key={p.word} className="flex items-center gap-4">
            <span className="text-[44px] font-extrabold">{p.word}</span>
            <span className="h-5 w-5 rounded-full bg-black" />
          </li>
        ))}
      </ul>
      <ul className="flex flex-col justify-around">
        {pics.map((p) => (
          <li key={p.word} className="flex items-center gap-4">
            <span className="h-5 w-5 rounded-full bg-black" />
            <span className="grid h-24 w-24 place-items-center rounded-3xl border-2 border-black text-[60px]">
              {p.emoji}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// الصف بيتكتب نص "١ ٢ _ ٤" (أو قايمة أرقام في البيانات القديمة) و _ يعني مربع فاضي
const parseRow = (r: string | (number | null)[]): (string | null)[] =>
  Array.isArray(r)
    ? r.map((n) => (n == null ? null : String(n)))
    : r
        .split(/[\s,،]+/)
        .filter(Boolean)
        .map((t) => (t === "_" ? null : t));

function Sequence({ rows }: { rows: (string | null)[][] }) {
  return (
    <div className="flex h-full flex-col justify-around">
      {rows.slice(0, 6).map((r, i) => (
        <div key={i} className="flex items-center justify-center gap-3">
          {r.map((n, j) => (
            <span key={j} className="flex items-center gap-3">
              <Box size={92}>{n == null ? "" : toAr(n)}</Box>
              {j < r.length - 1 && <span className="text-3xl">←</span>}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

function FirstLetter({
  rows,
}: {
  rows: { emoji: string; word: string; choices: string[] }[];
}) {
  return (
    <div className="flex h-full flex-col justify-around">
      {rows.slice(0, 6).map((r, i) => (
        <div
          key={i}
          className="flex items-center gap-6 rounded-3xl border-2 border-dashed border-black px-5 py-2"
        >
          <span className="text-[64px] leading-none">{r.emoji}</span>
          <span className="w-36 text-4xl font-extrabold text-neutral-500">
            {r.word}
          </span>
          <div className="ms-auto flex gap-4">
            {r.choices.map((c) => (
              <span
                key={c}
                className="grid h-20 w-20 place-items-center rounded-full border-[3px] border-black text-[44px] font-extrabold"
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
