import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  animate,
  m as motion,
  useMotionValue,
  useTransform,
} from "motion/react";
import PageHero from "../components/PageHero";
import SectionHeader from "../components/SectionHeader";
import Marked from "../components/Marked";
import Reveal from "../components/fx/Reveal";
import Tilt3D from "../components/fx/Tilt3D";
import { fadeUp } from "../components/fx/fadeUp";
import { Async } from "../components/QueryState";
import { useSiteBlock } from "../api/queries";
import type { SiteBlocks } from "../api/types";
import { useLevels, useMyStars, type Badge, type MyStars } from "../lib/stars";
import StreakCard from "../components/rewards/StreakCard";
import Celebrate from "../components/fx/Celebrate";
import { useRewardActions, useRewards } from "../lib/rewards";
import { fill } from "../lib/children";

import { useAccount } from "../lib/auth";

const decor = ["★", "✦", "☾", "★", "✦"];
const ar = (n: number) => n.toLocaleString("ar-EG");

export default function StarsPage() {
  const block = useSiteBlock("stars");
  const stars = useMyStars();
  const data =
    block.data && stars.data
      ? { block: block.data, me: stars.data }
      : undefined;
  return (
    <Async
      data={data}
      isLoading={block.isLoading || stars.isLoading}
      error={block.error ?? stars.error}
      refetch={() => (block.refetch(), stars.refetch())}
    >
      {(d) => <StarsView {...d} />}
    </Async>
  );
}

function StarsView({ block, me }: { block: SiteBlocks["stars"]; me: MyStars }) {
  const { account } = useAccount();
  const earned = me.badges.filter((b) => b.earned).length;
  return (
    <div className="pb-6">
      <PageHero title={block.title} decor={decor} subtitle={block.subtitle}>
        <motion.p
          {...fadeUp(0.5)}
          className="mt-1 text-3xl font-extrabold sm:text-5xl"
        >
          <Marked text={block.tagline} />
        </motion.p>
      </PageHero>

      <TotalCard block={block} me={me} />
      <StreakSection />

      {!account && (
        <motion.div
          {...fadeUp(0.9)}
          className="glass-gold mx-auto mt-5 flex max-w-xl flex-wrap items-center justify-center gap-3 rounded-3xl px-5 py-3 text-center"
        >
          <span className="font-bold text-gold-100">🔒 {block.guest_note}</span>
          <Link
            to="/register"
            className="btn-gold rounded-full px-5 py-1.5 font-extrabold transition hover:scale-105 active:scale-95"
          >
            {block.guest_cta}
          </Link>
        </motion.div>
      )}

      <div className="mx-auto mt-8 grid max-w-3xl grid-cols-3 gap-3 sm:gap-5">
        {(["lessons", "games", "cartoons"] as const).map((k, i) => (
          <Reveal key={k} delay={i * 0.08}>
            <div className="glass-gold rounded-3xl px-2 py-4 text-center">
              <div className="text-3xl sm:text-4xl">
                {{ lessons: "📚", games: "🎮", cartoons: "📺" }[k]}
              </div>
              <div className="text-3d mt-1 text-3xl font-extrabold text-gold-300 sm:text-4xl">
                {ar(me[k])}
              </div>
              <div className="text-sm font-bold text-lilac sm:text-base">
                {block.stats[k]}
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      {me.stars === 0 && (
        <Reveal className="mt-10 text-center">
          <p className="text-2xl font-extrabold">{block.empty}</p>
          <Link
            to="/learn"
            className="btn-gold mt-4 inline-block rounded-full px-8 py-2.5 text-lg font-extrabold transition hover:scale-105 active:scale-95"
          >
            {block.start_cta} ★
          </Link>
        </Reveal>
      )}

      {me.recent.length > 0 && (
        <section className="mt-14">
          <SectionHeader title={block.recent_title} />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {me.recent.map((r, i) => (
              <Reveal key={`${r.category}/${r.topic}`} delay={i * 0.06}>
                <Tilt3D max={10} className="rounded-3xl">
                  <Link
                    to={`/learn/${r.category}/${r.topic}`}
                    className="glass-gold group block overflow-hidden rounded-3xl"
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      <img
                        src={r.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                      <span className="text-lg font-extrabold">{r.title}</span>
                      <span className="btn-gold grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm">
                        ▶
                      </span>
                    </div>
                  </Link>
                </Tilt3D>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <section className="mt-14">
        <SectionHeader title={block.categories_title} />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {me.categories.map((c, i) => (
            <CategoryStars
              key={c.slug}
              c={c}
              max={Math.max(1, ...me.categories.map((x) => x.stars))}
              index={i}
            />
          ))}
        </div>
      </section>

      <section className="mt-14">
        <SectionHeader
          title={`${block.badges_title} (${ar(earned)}/${ar(me.badges.length)})`}
        />
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-5 lg:grid-cols-6">
          {me.badges.map((b, i) => (
            <BadgeCard key={b.slug} b={b} index={i} />
          ))}
        </div>
      </section>

      <Certificates me={me} />
    </div>
  );
}

// النجمة الكبيرة اللي بتلف + العدد + شريط المستوى
function TotalCard({ block, me }: { block: SiteBlocks["stars"]; me: MyStars }) {
  const count = useMotionValue(0);
  const shown = useTransform(count, (v) => ar(Math.round(v)));
  useEffect(() => {
    const c = animate(count, me.stars, {
      duration: 1.6,
      ease: "easeOut",
      delay: 0.6,
    });
    return () => c.stop();
  }, [count, me.stars]);

  const lvl = me.level;
  const next = me.next_level;
  const from = lvl?.min_stars ?? 0;
  const pct = next
    ? Math.min(100, ((me.stars - from) / (next.min_stars - from)) * 100)
    : 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 60, rotateX: 30 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ type: "spring", stiffness: 70, damping: 14, delay: 0.4 }}
      style={{ transformPerspective: 1000 }}
      className="mx-auto mt-8 max-w-xl"
    >
      <Tilt3D max={12} className="rounded-[2.5rem]">
        <div className="glass-gold relative flex flex-col items-center gap-4 overflow-hidden rounded-[2.5rem] px-6 py-6 sm:flex-row sm:gap-6">
          <span
            aria-hidden
            className="pointer-events-none absolute -top-16 -left-16 h-48 w-48 rounded-full bg-gold-400/20 blur-3xl"
          />
          <motion.div
            aria-hidden
            className="shrink-0 text-[6.5rem] leading-none drop-shadow-[0_0_30px_rgb(255_201_40/.8)] sm:text-[7.5rem]"
            animate={{ rotateY: [0, 360], scale: [1, 1.08, 1] }}
            transition={{
              rotateY: { duration: 6, repeat: Infinity, ease: "linear" },
              scale: { duration: 2, repeat: Infinity },
            }}
            style={{ transformStyle: "preserve-3d" }}
          >
            ⭐
          </motion.div>
          <div className="w-full text-center sm:text-right">
            <motion.div
              className="text-glow-3d text-6xl font-extrabold text-gold-300 sm:text-7xl"
              aria-live="polite"
            >
              {shown}
            </motion.div>
            <div className="text-lg font-bold text-lilac">
              {block.total_label}
            </div>
            {lvl && (
              <div className="mt-3">
                <div className="flex items-center justify-between gap-2 text-base font-extrabold">
                  <span className="text-gold-100">
                    {lvl.icon} {lvl.title}
                  </span>
                  {next && <span className="text-lilac">{next.icon}</span>}
                </div>
                <div
                  className="mt-1.5 h-4 overflow-hidden rounded-full bg-night-950/70 ring-1 ring-gold-400/40"
                  role="progressbar"
                  aria-label="الطريق للمستوى الجاي"
                  aria-valuenow={Math.round(pct)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <motion.div
                    className="btn-gold h-full rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 1.4, ease: "easeOut", delay: 0.8 }}
                  />
                </div>
                <p className="mt-1.5 text-sm font-bold text-gold-200">
                  {next
                    ? `${block.next_level.replace("{n}", ar(next.min_stars - me.stars))} ${next.title} ${next.icon}`
                    : block.max_level}
                </p>
              </div>
            )}
          </div>
        </div>
      </Tilt3D>
    </motion.div>
  );
}

function CategoryStars({
  c,
  max,
  index,
}: {
  c: MyStars["categories"][number];
  max: number;
  index: number;
}) {
  const pct = (c.stars / max) * 100;
  return (
    <Reveal delay={index * 0.07}>
      <Link
        to={`/learn/${c.slug}`}
        className="glass-gold group block rounded-3xl p-3 text-center transition hover:-translate-y-1"
      >
        <motion.img
          src={c.image}
          alt=""
          loading="lazy"
          decoding="async"
          className="mx-auto aspect-square w-20 rounded-full object-cover shadow-[0_0_25px_rgb(255_201_40/.45)] sm:w-24"
          animate={{ y: [0, -6, 0] }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
            delay: index * 0.3,
          }}
        />
        <div className="mt-2 text-base leading-tight font-extrabold">
          {c.title}
        </div>
        <div className="mt-1 text-lg font-extrabold text-gold-300">
          ★ {ar(c.stars)}
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-night-950/70">
          <motion.div
            className="btn-gold h-full rounded-full"
            initial={{ width: 0 }}
            whileInView={{ width: `${pct}%` }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.2 }}
          />
        </div>
      </Link>
    </Reveal>
  );
}

function BadgeCard({ b, index }: { b: Badge; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.3, rotateY: 180 }}
      whileInView={{ opacity: 1, scale: 1, rotateY: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{
        type: "spring",
        stiffness: 80,
        damping: 12,
        delay: (index % 6) * 0.07,
      }}
      style={{ transformPerspective: 800 }}
      title={b.description}
      className="text-center"
    >
      <motion.div
        whileHover={{ scale: 1.1, rotate: b.earned ? [0, -8, 8, 0] : 0 }}
        className={`relative mx-auto grid aspect-square w-full max-w-[7.5rem] place-items-center rounded-full text-4xl font-extrabold sm:text-5xl ${
          b.earned
            ? "btn-gold shadow-[0_0_35px_rgb(255_201_40/.7)]"
            : "border-2 border-dashed border-gold-400/30 bg-night-900/60 opacity-60 grayscale"
        }`}
      >
        <span
          className={b.earned ? "drop-shadow-[0_3px_0_rgb(0_0_0/.25)]" : ""}
        >
          {b.icon}
        </span>
        {!b.earned && (
          <span className="absolute -bottom-1 rounded-full bg-night-950 px-2 text-xs font-bold text-gold-200 ring-1 ring-gold-400/40">
            🔒
          </span>
        )}
      </motion.div>
      <div className="mt-2 text-sm leading-tight font-extrabold sm:text-base">
        {b.title}
      </div>
      <div className="text-xs text-lilac sm:text-sm">
        {b.earned ? b.description : `${ar(b.value)} / ${ar(b.goal)}`}
      </div>
    </motion.div>
  );
}

// سلسلة الأيام وجوايزها (نفس كارت الأوضة)
function StreakSection() {
  const b = useSiteBlock("rewards").data;
  const r = useRewards().data;
  const { claim } = useRewardActions();
  const [party, setParty] = useState<string | null>(null);
  if (!b || !r) return null;
  return (
    <div className="mx-auto mt-6 max-w-xl">
      <StreakCard
        r={r}
        b={b}
        claiming={claim.isPending ? (claim.variables ?? null) : null}
        onClaim={(days) =>
          claim.mutate(days, {
            onSuccess: () => {
              setParty(
                fill(b.claim_done_sub, {
                  n: ar(r.milestones.find((m) => m.days === days)!.stars),
                }),
              );
              setTimeout(() => setParty(null), 2200);
            },
          })
        }
      />
      <Link
        to="/room"
        className="btn-gold mx-auto mt-3 block w-fit rounded-full px-6 py-2 font-extrabold transition hover:scale-105"
      >
        🧸 {b.room_title} ←
      </Link>
      <Celebrate show={!!party} title={b.claim_done_title} sub={party ?? ""} />
    </div>
  );
}

// شهادات للطباعة: لكل وسام اتاخد ولكل مستوى اتوصل له
function Certificates({ me }: { me: MyStars }) {
  const b = useSiteBlock("rewards").data;
  const levels = useLevels().data;
  if (!b) return null;
  const list = [
    ...(levels ?? [])
      .filter((l) => l.min_stars > 0 && me.stars >= l.min_stars)
      .map((l) => ({
        to: `/certificate/level/${l.rank}`,
        icon: l.icon,
        title: l.title,
      })),
    ...me.badges
      .filter((x) => x.earned)
      .map((x) => ({
        to: `/certificate/badge/${x.slug}`,
        icon: x.icon,
        title: x.title,
      })),
  ];
  return (
    <section className="mt-14" data-certs={list.length}>
      <SectionHeader title={`📜 ${b.cert_title}`} />
      {!list.length ? (
        <p className="glass-gold mx-auto max-w-lg rounded-3xl p-5 text-center text-lg font-bold text-lilac">
          {b.cert_empty}
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {list.map((c, i) => (
            <Reveal key={c.to} delay={i * 0.05}>
              <Link
                to={c.to}
                className="group block rounded-3xl bg-[#fffaf0] p-4 text-center text-[#1b2577] shadow-[0_10px_30px_rgb(0_0_0/.35)] ring-4 ring-[#d9a521] transition hover:-translate-y-1 hover:rotate-1"
              >
                <div className="text-5xl transition group-hover:scale-110">
                  {c.icon}
                </div>
                <div className="mt-1 font-extrabold">{c.title}</div>
                <span className="mt-2 inline-block rounded-full bg-[#1b2577] px-3 py-0.5 text-sm font-bold text-gold-200">
                  🖨️ {b.cert_open}
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
