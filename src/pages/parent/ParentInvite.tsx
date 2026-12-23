// ادعي صاحبك: اللينك والكود وواتساب وعدد الصحاب اللي سجّلوا
import { useState } from "react";
import { m as motion } from "motion/react";
import ParentShell from "./ParentShell";
import { Async } from "../../components/QueryState";
import { useSiteBlock } from "../../api/queries";
import type { SiteBlocks } from "../../api/types";
import { fill } from "../../lib/children";
import {
  inviteLink,
  useMyReferral,
  waUrl,
  type MyReferral,
} from "../../lib/referral";

const ar = (n: number) => n.toLocaleString("ar-EG");

export default function ParentInvite() {
  return (
    <ParentShell
      area="any"
      title={(b) => b.nav.find((n) => n.to === "/parent/invite")?.label ?? ""}
      subtitle={() => ""}
    >
      {({ userId }) => <Load userId={userId} />}
    </ParentShell>
  );
}

function Load({ userId }: { userId: string }) {
  const block = useSiteBlock("invite");
  const r = useMyReferral(userId);
  const data = block.data && r.data ? { b: block.data, r: r.data } : undefined;
  return (
    <Async
      data={data}
      isLoading={block.isLoading || r.isLoading}
      error={block.error ?? r.error}
      refetch={() => r.refetch()}
    >
      {(d) => <Invite {...d} />}
    </Async>
  );
}

function Invite({ b, r }: { b: SiteBlocks["invite"]; r: MyReferral }) {
  const [copied, setCopied] = useState<string | null>(null);
  const link = inviteLink(r.code);
  const copy = async (what: string) => {
    await navigator.clipboard?.writeText(what).catch(() => {});
    setCopied(what);
    setTimeout(() => setCopied(null), 2000);
  };
  const msg = fill(b.wa_text, { days: ar(r.friend_days), link });
  const left = Math.max(0, r.max_rewards - r.rewarded);
  return (
    <div className="space-y-6" data-referral={r.code}>
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-gold relative overflow-hidden rounded-[2rem] p-6 text-center sm:p-8"
      >
        <motion.div
          animate={{ y: [0, -8, 0], rotate: [0, -6, 6, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="text-7xl"
        >
          🎁
        </motion.div>
        <p className="mx-auto mt-3 max-w-lg text-xl font-bold">
          {fill(b.subtitle, {
            friend_days: ar(r.friend_days),
            inviter_days: ar(r.inviter_days),
          })}
        </p>
        {!r.enabled ? (
          <p className="mt-5 rounded-2xl bg-white/5 p-4 font-bold">
            {b.disabled}
          </p>
        ) : (
          <>
            <div className="mx-auto mt-6 max-w-lg space-y-3 text-right">
              <span className="block font-extrabold text-gold-200">
                {b.your_link}
              </span>
              <div className="flex items-center gap-2 rounded-2xl bg-night-950/60 p-2 ring-1 ring-gold-400/40">
                <bdi
                  dir="ltr"
                  className="min-w-0 flex-1 truncate px-2 font-mono text-sm sm:text-base"
                  data-link
                >
                  {link}
                </bdi>
                <button
                  type="button"
                  onClick={() => copy(link)}
                  className="btn-gold shrink-0 rounded-xl px-4 py-2 font-extrabold"
                >
                  {copied === link ? b.copied : b.copy}
                </button>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-2">
                <span className="font-bold text-lilac">{b.your_code}</span>
                <button
                  type="button"
                  onClick={() => copy(r.code)}
                  className="font-mono text-2xl font-extrabold tracking-[.3em] text-gold-200"
                  dir="ltr"
                >
                  {copied === r.code ? b.copied : r.code}
                </button>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <motion.a
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                href={waUrl(msg)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-full bg-[#25D366] px-7 py-3 text-xl font-extrabold text-white shadow-[0_8px_25px_rgb(37_211_102/.4)]"
                data-wa
              >
                💬 {b.share_wa}
              </motion.a>
              {"share" in navigator && (
                <button
                  type="button"
                  onClick={() => navigator.share({ text: msg }).catch(() => {})}
                  className="rounded-full border border-white/25 px-6 py-3 text-lg font-extrabold"
                >
                  🔗 {b.share_more}
                </button>
              )}
            </div>
          </>
        )}
      </motion.section>

      <div className="grid gap-4 sm:grid-cols-2">
        <Stat icon="👨‍👩‍👧" n={r.friends} label={b.friends} />
        <Stat icon="📅" n={r.days_earned} label={b.days} />
      </div>
      {r.enabled && (
        <p className="text-center font-bold text-lilac">
          {left > 0 ? fill(b.left, { n: ar(left) }) : b.max}
        </p>
      )}
      {r.invited_by && (
        <p className="text-center font-bold text-gold-200">{b.invited_by}</p>
      )}

      <section className="glass-gold rounded-[2rem] p-6">
        <h2 className="mb-4 text-center text-2xl font-extrabold text-gold-200">
          {b.how_title}
        </h2>
        <ol className="grid gap-3 sm:grid-cols-3">
          {b.how.map((h, i) => (
            <motion.li
              key={h.text}
              initial={{ opacity: 0, rotateY: 90 }}
              animate={{ opacity: 1, rotateY: 0 }}
              transition={{ delay: 0.2 + i * 0.15 }}
              className="rounded-2xl bg-white/5 p-4 text-center"
            >
              <div className="text-4xl">{h.icon}</div>
              <div className="mt-1 font-extrabold">{h.text}</div>
            </motion.li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function Stat({ icon, n, label }: { icon: string; n: number; label: string }) {
  return (
    <div className="glass-gold flex items-center gap-4 rounded-3xl p-5">
      <span className="text-4xl">{icon}</span>
      <div>
        <motion.div
          key={n}
          initial={{ scale: 1.4 }}
          animate={{ scale: 1 }}
          className="text-4xl font-extrabold text-gold-200"
        >
          {ar(n)}
        </motion.div>
        <div className="font-bold text-lilac">{label}</div>
      </div>
    </div>
  );
}
