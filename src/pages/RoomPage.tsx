import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, m as motion } from "motion/react";
import PageHero from "../components/PageHero";
import { Async } from "../components/QueryState";
import Celebrate from "../components/fx/Celebrate";
import FanousAvatar from "../components/rewards/FanousAvatar";
import RoomScene from "../components/rewards/RoomScene";
import StreakCard from "../components/rewards/StreakCard";
import { useSiteBlock } from "../api/queries";
import type { ShopKind, SiteBlocks } from "../api/types";
import {
  errorKey,
  slotOf,
  useRewardActions,
  useRewards,
  wearing,
  type Rewards,
  type ShopItem,
} from "../lib/rewards";
import { fill } from "../lib/children";
import { pop } from "../lib/sound";

const ar = (n: number) => n.toLocaleString("ar-EG");
const KINDS: ShopKind[] = [
  "color",
  "hat",
  "glasses",
  "pet",
  "decor",
  "background",
];
const decor = ["🧸", "⭐", "🎈", "✦", "🪁"];

export default function RoomPage() {
  const block = useSiteBlock("rewards");
  const r = useRewards();
  const data = block.data && r.data ? { b: block.data, r: r.data } : undefined;
  return (
    <Async
      data={data}
      isLoading={block.isLoading || r.isLoading}
      error={block.error ?? r.error}
      refetch={() => (block.refetch(), r.refetch())}
    >
      {(d) => <Room {...d} />}
    </Async>
  );
}

type Party = { title: string; sub: string } | null;

function Room({ b, r }: { b: SiteBlocks["rewards"]; r: Rewards }) {
  const look = wearing(r);
  const act = useRewardActions();
  const [kind, setKind] = useState<ShopKind>("color");
  const [party, setParty] = useState<Party>(null);
  const [err, setErr] = useState<string | null>(null);
  const celebrate = (p: Party) => {
    setParty(p);
    [1, 1.25, 1.5].forEach((p, k) => setTimeout(() => pop(p), k * 120));
    setTimeout(() => setParty(null), 2200);
  };
  const fail = (e: unknown) =>
    setErr(b.errors[errorKey(e)] ?? b.errors.default);

  const onClaim = (days: number) => {
    setErr(null);
    const m = r.milestones.find((x) => x.days === days)!;
    act.claim.mutate(days, {
      onSuccess: () =>
        celebrate({
          title: b.claim_done_title,
          sub: fill(b.claim_done_sub, { n: ar(m.stars) }),
        }),
      onError: fail,
    });
  };
  const onBuy = (i: ShopItem) => {
    setErr(null);
    act.buy.mutate(i.slug, {
      onSuccess: () =>
        celebrate({
          title: b.bought_title,
          sub: fill(b.bought_sub, { item: i.title }),
        }),
      onError: fail,
    });
  };
  const onEquip = (i: ShopItem, on: boolean) => {
    setErr(null);
    pop();
    act.equip.mutate({ slug: i.slug, on }, { onError: fail });
  };
  const busy = act.buy.isPending || act.equip.isPending;

  return (
    <div className="pb-8">
      <PageHero title={b.room_title} decor={decor} subtitle={b.room_subtitle} />

      <div className="mx-auto mt-6 flex max-w-5xl flex-wrap items-center justify-center gap-3">
        <motion.div
          key={r.wallet}
          initial={{ scale: 1.25 }}
          animate={{ scale: 1 }}
          className="glass-gold flex items-center gap-2 rounded-full px-5 py-2 text-2xl font-extrabold"
          data-wallet={r.wallet}
        >
          ⭐ <span className="text-gold-300">{ar(r.wallet)}</span>{" "}
          <span className="text-base text-lilac">{b.wallet}</span>
        </motion.div>
        <Link
          to="/learn"
          className="rounded-full border border-gold-400/50 px-4 py-2 font-extrabold text-gold-200 transition hover:bg-white/5"
        >
          {b.earn_cta} ←
        </Link>
      </div>

      <div className="mx-auto mt-5 max-w-5xl">
        <RoomScene look={look} />
      </div>

      <AnimatePresence>
        {err && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="alert"
            className="mx-auto mt-4 max-w-xl rounded-2xl bg-rose-500/20 p-3 text-center font-bold text-rose-100 ring-1 ring-rose-400/40"
          >
            {err}
          </motion.p>
        )}
      </AnimatePresence>

      <section className="mx-auto mt-8 max-w-5xl">
        <h2 className="text-3d mb-4 text-center text-3xl font-extrabold text-gold-200">
          🛍️ {b.shop_title}
        </h2>
        <div
          className="mb-5 flex flex-wrap justify-center gap-2"
          role="tablist"
          aria-label={b.shop_title}
        >
          {KINDS.map((k) => (
            <button
              key={k}
              role="tab"
              aria-selected={kind === k}
              onClick={() => setKind(k)}
              className={`rounded-full px-4 py-2 font-extrabold transition ${kind === k ? "btn-gold scale-105" : "bg-white/5 text-gold-100 hover:bg-white/10"}`}
            >
              {b.kind_icons[k]} {b.kinds[k]}
            </button>
          ))}
        </div>
        <motion.div
          layout
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
        >
          {r.items
            .filter((i) => i.kind === kind)
            .map((i, n) => (
              <ItemCard
                key={i.slug}
                i={i}
                n={n}
                b={b}
                r={r}
                busy={busy}
                onBuy={onBuy}
                onEquip={onEquip}
              />
            ))}
        </motion.div>
      </section>

      <div className="mx-auto mt-10 max-w-5xl">
        <StreakCard
          r={r}
          b={b}
          onClaim={onClaim}
          claiming={act.claim.isPending ? (act.claim.variables ?? null) : null}
        />
      </div>

      <Celebrate show={!!party} title={party?.title} sub={party?.sub} />
    </div>
  );
}

function ItemCard({
  i,
  n,
  b,
  r,
  busy,
  onBuy,
  onEquip,
}: {
  i: ShopItem;
  n: number;
  b: SiteBlocks["rewards"];
  r: Rewards;
  busy: boolean;
  onBuy: (i: ShopItem) => void;
  onEquip: (i: ShopItem, on: boolean) => void;
}) {
  const using = r.outfit[slotOf(i)] === i.slug;
  const short = i.price - r.wallet;
  // الألوان والخلفيات لازم حاجة مستخدمة دايمًا، فمفيش "اقلع"
  const removable = !["color", "background"].includes(i.kind);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, rotateX: -20 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{
        delay: n * 0.04,
        type: "spring",
        stiffness: 140,
        damping: 16,
      }}
      className={`glass-gold flex flex-col items-center rounded-3xl p-3 text-center ${using ? "ring-2 ring-gold-300" : ""}`}
      data-item={i.slug}
    >
      <div className="grid aspect-square w-full max-w-[8rem] place-items-center">
        {i.kind === "color" ? (
          <FanousAvatar
            colors={i.look.colors}
            float={false}
            className="w-[70%]"
          />
        ) : i.kind === "background" ? (
          <span
            className="block h-[80%] w-full rounded-2xl ring-1 ring-white/20"
            style={{ background: i.look.bg }}
          />
        ) : (
          <motion.span
            whileHover={{ scale: 1.2, rotate: [0, -10, 10, 0] }}
            className="text-6xl drop-shadow-[0_4px_6px_rgb(0_0_0/.4)]"
          >
            {i.look.emoji}
          </motion.span>
        )}
      </div>
      <div className="mt-1 font-extrabold">{i.title}</div>
      {!i.owned ? (
        <>
          <button
            type="button"
            disabled={busy || short > 0}
            onClick={() => onBuy(i)}
            className="btn-gold mt-2 w-full rounded-full px-3 py-1.5 font-extrabold transition hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:scale-100"
          >
            {b.buy} ⭐ {ar(i.price)}
          </button>
          {short > 0 && (
            <span className="mt-1 text-xs text-lilac">
              {fill(b.not_enough, { n: ar(short) })}
            </span>
          )}
        </>
      ) : using ? (
        removable ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => onEquip(i, false)}
            className="mt-2 w-full rounded-full border border-white/25 px-3 py-1.5 font-extrabold"
          >
            {i.kind === "decor" ? b.take : b.remove}
          </button>
        ) : (
          <span className="mt-2 w-full rounded-full bg-emerald-500/20 px-3 py-1.5 font-extrabold text-emerald-200">
            {b.using}
          </span>
        )
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => onEquip(i, true)}
          className="mt-2 w-full rounded-full bg-white/10 px-3 py-1.5 font-extrabold text-gold-100 hover:bg-white/15"
        >
          {i.kind === "decor" ? b.put : b.wear}{" "}
          {i.price === 0 ? `• ${b.free}` : ""}
        </button>
      )}
    </motion.div>
  );
}
