import { useState } from "react";
import { createPortal } from "react-dom";
import { Link, useParams } from "react-router-dom";
import { m as motion } from "motion/react";
import { Async } from "../components/QueryState";
import FanousAvatar from "../components/rewards/FanousAvatar";
import { FitSheet } from "../components/worksheets/Sheet";
import ShareButtons from "../components/share/ShareButtons";
import { fill } from "../lib/children";
import { useSiteBlock } from "../api/queries";
import type { SiteBlocks } from "../api/types";
import { useLevels, useMyStars } from "../lib/stars";
import { useAccount } from "../lib/auth";
import { useActiveChildId, useMyChildren } from "../lib/children";

const W = 1123,
  H = 794;
const NAME = "fanous:cert-name";
type Award = {
  icon: string;
  title: string;
  kind: "badge" | "level";
  earned: boolean;
};

export default function CertificatePage() {
  const { type, id } = useParams();
  const block = useSiteBlock("rewards");
  const me = useMyStars();
  const levels = useLevels();
  let award: Award | null = null;
  if (me.data && levels.data) {
    if (type === "badge") {
      const x = me.data.badges.find((b) => b.slug === id);
      if (x)
        award = {
          icon: x.icon,
          title: x.title,
          kind: "badge",
          earned: x.earned,
        };
    } else if (type === "level") {
      const x = levels.data.find((l) => String(l.rank) === id);
      if (x)
        award = {
          icon: x.icon,
          title: x.title,
          kind: "level",
          earned: me.data.stars >= x.min_stars,
        };
    }
  }
  const data =
    block.data && me.data && levels.data ? { b: block.data, award } : undefined;
  return (
    <Async
      data={data}
      isLoading={block.isLoading || me.isLoading || levels.isLoading}
      error={block.error ?? me.error ?? levels.error}
      refetch={() => me.refetch()}
    >
      {(d) => <View {...d} />}
    </Async>
  );
}

function View({ b, award }: { b: SiteBlocks["rewards"]; award: Award | null }) {
  const { account } = useAccount();
  const kids = useMyChildren(account?.id);
  const kidId = useActiveChildId();
  const share = useSiteBlock("share").data;
  const kidName = kids.data?.children.find((c) => c.id === kidId)?.name ?? "";
  const [typed, setTyped] = useState<string | null>(() =>
    localStorage.getItem(NAME),
  );
  const name = typed ?? kidName;
  const [today] = useState(() =>
    new Date().toLocaleDateString("ar-EG", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
  );

  if (!award || !award.earned)
    return (
      <div className="mx-auto mt-32 max-w-md text-center">
        <div className="text-7xl">🔒</div>
        <p className="mt-4 text-2xl font-extrabold">{b.cert_locked}</p>
        <Link
          to="/stars"
          className="btn-gold mt-6 inline-block rounded-full px-6 py-2 font-extrabold"
        >
          {b.cert_back}
        </Link>
      </div>
    );
  const cert = <Certificate b={b} award={award} name={name} date={today} />;
  return (
    <div className="mx-auto max-w-5xl pb-10 pt-24">
      <Link to="/stars" className="text-gold-200 underline">
        → {b.cert_back}
      </Link>
      <motion.div
        initial={{ opacity: 0, y: 40, rotateX: 20 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ type: "spring", stiffness: 70 }}
        className="mt-4 overflow-hidden rounded-2xl shadow-[0_25px_70px_rgb(0_0_0/.5)]"
      >
        <FitSheet width={W} height={H}>
          {cert}
        </FitSheet>
      </motion.div>
      {createPortal(
        <div className="print-root landscape">{cert}</div>,
        document.body,
      )}
      <div className="glass-gold mx-auto mt-6 max-w-xl space-y-3 rounded-3xl p-5">
        <label className="block">
          <span className="mb-1 block font-extrabold text-gold-200">
            {b.cert_name_label}
          </span>
          <input
            className="w-full rounded-2xl border border-gold-400/40 bg-night-950/60 px-4 py-2.5 text-lg font-bold text-white outline-none focus:ring-2 focus:ring-gold-300"
            value={name}
            maxLength={40}
            placeholder={b.cert_name_ph}
            onChange={(e) => {
              setTyped(e.target.value);
              localStorage.setItem(NAME, e.target.value);
            }}
          />
        </label>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn-gold w-full rounded-full py-3 text-xl font-extrabold transition hover:scale-[1.02] active:scale-95"
        >
          🖨️ {b.cert_print}
        </button>
        <p className="text-center text-sm text-lilac">{b.cert_tip}</p>
        {share && (
          <ShareButtons
            text={fill(share.cert, { name: name || "", title: award.title })}
            path="/parents"
          />
        )}
      </div>
    </div>
  );
}

// الشهادة نفسها (مقاس A4 بالعرض) — نفس الشكل في المعاينة والطباعة
function Certificate({
  b,
  award,
  name,
  date,
}: {
  b: SiteBlocks["rewards"];
  award: Award;
  name: string;
  date: string;
}) {
  return (
    <div
      className="print-sheet relative overflow-hidden bg-[#fffaf0] text-[#1b2577]"
      style={{ width: W, height: H }}
      dir="rtl"
      data-cert
    >
      <div className="absolute inset-5 rounded-[28px] border-[10px] border-double border-[#d9a521]" />
      <div className="absolute inset-[44px] rounded-[18px] border-2 border-[#f0d27a]" />
      {[
        "right-12 top-10",
        "left-12 top-10",
        "right-12 bottom-10",
        "left-12 bottom-10",
      ].map((p) => (
        <span key={p} className={`absolute text-5xl text-[#f2b820] ${p}`}>
          ★
        </span>
      ))}
      <div className="absolute inset-0 flex flex-col items-center px-28 pt-16 text-center">
        <FanousAvatar float={false} className="w-28" />
        <h1
          className="mt-1 text-7xl font-extrabold text-[#c98a00]"
          style={{ textShadow: "0 3px 0 #f6dc8a" }}
        >
          {b.cert_heading}
        </h1>
        <p className="mt-4 text-3xl font-bold">{b.cert_given}</p>
        <p className="mt-2 min-w-[420px] border-b-4 border-dotted border-[#d9a521] pb-1 text-6xl font-extrabold text-[#1b2577]">
          {name || "\u00a0"}
        </p>
        <p className="mt-6 text-3xl font-bold">
          {award.kind === "badge" ? b.cert_for_badge : b.cert_for_level}{" "}
          <span className="text-[#c98a00]">«{award.title}»</span> {award.icon}
        </p>
        <p className="mt-4 text-2xl text-[#4a4f8a]">{b.cert_line}</p>
      </div>
      <div className="absolute inset-x-28 bottom-16 flex items-end justify-between text-2xl font-bold">
        <div className="text-center">
          <div>{date}</div>
          <div className="mt-1 border-t-2 border-[#1b2577]/30 pt-1 text-lg text-[#4a4f8a]">
            {b.cert_date}
          </div>
        </div>
        <div className="grid h-28 w-28 rotate-[-12deg] place-items-center rounded-full border-4 border-[#d9a521] bg-[#fff1c2] text-center text-xl font-extrabold text-[#c98a00] shadow-inner">
          🏮
          <br />
          {b.cert_sign}
        </div>
      </div>
    </div>
  );
}
