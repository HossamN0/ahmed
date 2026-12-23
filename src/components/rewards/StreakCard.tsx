import { m as motion } from "motion/react";
import type { SiteBlocks } from "../../api/types";
import type { Rewards } from "../../lib/rewards";
import { fill } from "../../lib/children";

const ar = (n: number) => n.toLocaleString("ar-EG");
const dayName = (d: string) =>
  new Date(d + "T12:00:00").toLocaleDateString("ar-EG", { weekday: "short" });

// سلسلة الأيام: الشعلة + آخر ٧ أيام + جوايز السلسلة
export default function StreakCard({
  r,
  b,
  onClaim,
  claiming,
}: {
  r: Rewards;
  b: SiteBlocks["rewards"];
  onClaim?: (days: number) => void;
  claiming?: number | null;
}) {
  const s = r.streak;
  return (
    <section
      className="glass-gold rounded-[2rem] p-5"
      aria-label={b.streak_title}
      data-streak={s.current}
    >
      <div className="flex flex-wrap items-center gap-4">
        <motion.div
          animate={
            s.current ? { scale: [1, 1.12, 1], rotate: [0, -4, 4, 0] } : {}
          }
          transition={{ duration: 1.6, repeat: Infinity }}
          className={`relative grid h-24 w-24 shrink-0 place-items-center text-6xl ${s.current ? "drop-shadow-[0_0_24px_#ff8a00]" : "opacity-50 grayscale"}`}
          aria-hidden
        >
          🔥
          <span className="text-3d absolute bottom-0 text-3xl font-extrabold text-white">
            {ar(s.current)}
          </span>
        </motion.div>
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-extrabold text-gold-200">
            {b.streak_title}
          </h2>
          <p className="text-xl font-extrabold">
            {s.current
              ? fill(b.streak_days, { n: ar(s.current) })
              : b.streak_zero}
          </p>
          <p
            className={`text-sm font-bold ${s.today ? "text-emerald-300" : "text-orange-200"}`}
          >
            {s.today ? b.streak_today_done : b.streak_today_todo}
          </p>
          {s.best > 0 && (
            <p className="text-xs text-lilac">
              {fill(b.streak_best, { n: ar(s.best) })}
            </p>
          )}
        </div>
      </div>
      <ol className="mt-4 grid grid-cols-7 gap-1.5" aria-label="آخر ٧ أيام">
        {s.week.map((d, i) => (
          <li key={d.day} className="text-center">
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.05, type: "spring" }}
              className={`mx-auto grid aspect-square w-full max-w-12 place-items-center rounded-full text-xl ${
                d.done
                  ? "bg-gradient-to-b from-orange-300 to-orange-600 shadow-[0_0_14px_#ff8a00]"
                  : "bg-white/10"
              } ${i === 6 ? "ring-2 ring-gold-300" : ""}`}
            >
              {d.done ? "🔥" : ""}
            </motion.span>
            <span className="mt-1 block text-[11px] font-bold text-lilac">
              {dayName(d.day)}
            </span>
          </li>
        ))}
      </ol>
      {r.milestones.length > 0 && (
        <>
          <h3 className="mb-2 mt-5 font-extrabold text-gold-200">
            {b.milestones_title}
          </h3>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {r.milestones.map((m) => (
              <li
                key={m.days}
                data-milestone={m.days}
                className={`rounded-2xl p-3 text-center ${m.ready ? "bg-gold-400/20 ring-2 ring-gold-300" : "bg-white/5"} ${m.claimed ? "opacity-70" : ""}`}
              >
                <div
                  className={`text-3xl ${m.claimed || m.ready ? "" : "grayscale"}`}
                >
                  {m.icon}
                </div>
                <div className="text-sm font-extrabold">{m.title}</div>
                {m.claimed ? (
                  <span className="mt-1 block text-xs font-bold text-emerald-300">
                    {b.claimed}
                  </span>
                ) : m.ready && onClaim ? (
                  <button
                    type="button"
                    onClick={() => onClaim(m.days)}
                    disabled={claiming === m.days}
                    className="btn-gold mt-1 animate-pulse rounded-full px-3 py-1 text-sm font-extrabold disabled:opacity-50"
                  >
                    {fill(b.claim, { n: ar(m.stars) })}
                  </button>
                ) : (
                  <span className="mt-1 block text-xs text-lilac">
                    ⭐ {ar(m.stars)} •{" "}
                    {fill(b.locked, { n: ar(Math.max(1, m.days - s.current)) })}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
