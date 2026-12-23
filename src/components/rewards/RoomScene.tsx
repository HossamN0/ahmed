import { AnimatePresence, m as motion } from "motion/react";
import FanousAvatar from "./FanousAvatar";
import type { wearing } from "../../lib/rewards";

type Look = ReturnType<typeof wearing>;

// أماكن الديكور في الأوضة
const SPOTS: Record<string, string> = {
  "wall-left": "left-[7%] top-[12%]",
  "wall-right": "right-[7%] top-[12%]",
  window: "left-1/2 top-[6%] -translate-x-1/2",
  shelf: "right-[9%] top-[38%]",
  "floor-left": "left-[5%] bottom-[7%]",
  "floor-right": "right-[5%] bottom-[7%]",
  rug: "left-[30%] bottom-[4%]",
};

export default function RoomScene({
  look,
  className = "",
}: {
  look: Look;
  className?: string;
}) {
  return (
    <div
      className={`relative aspect-[16/10] w-full overflow-hidden rounded-[2rem] ring-2 ring-gold-400/50 shadow-[0_20px_60px_rgb(0_0_0/.45)] ${className}`}
      style={{
        background:
          look.bg ?? "linear-gradient(180deg,#1b2577,#0b1242 60%,#070b2e)",
      }}
      data-room
    >
      {/* أرضية وشباك ورف */}
      <div className="absolute inset-x-0 bottom-0 h-[26%] bg-gradient-to-b from-black/15 to-black/35" />
      <div className="absolute inset-x-0 bottom-[26%] h-[2px] bg-white/15" />
      <div className="absolute left-1/2 top-[5%] h-[30%] w-[22%] -translate-x-1/2 rounded-t-full border-4 border-white/25 bg-white/5" />
      <div className="absolute right-[6%] top-[52%] h-[6px] w-[18%] rounded-full bg-amber-900/60 shadow-[0_4px_0_rgb(0_0_0/.25)]" />
      <div className="absolute bottom-[3%] left-1/2 h-[12%] w-[46%] -translate-x-1/2 rounded-[50%] bg-gold-400/20 ring-2 ring-gold-300/30" />

      <AnimatePresence>
        {Object.entries(look.decor).map(([spot, emoji]) => (
          <motion.span
            key={spot + emoji}
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 14 }}
            className={`absolute text-[clamp(1.8rem,7vw,4.2rem)] leading-none drop-shadow-[0_6px_6px_rgb(0_0_0/.35)] ${SPOTS[spot] ?? ""}`}
            data-decor={spot}
          >
            {emoji}
          </motion.span>
        ))}
      </AnimatePresence>

      <FanousAvatar
        colors={look.color}
        hat={look.hat}
        glasses={look.glasses}
        wave
        className="absolute bottom-[6%] left-1/2 w-[30%] -translate-x-1/2"
      />
      <AnimatePresence>
        {look.pet && (
          <motion.span
            key={look.pet}
            initial={{ x: 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1, y: [0, -14, 0] }}
            exit={{ opacity: 0 }}
            transition={{
              y: { duration: 1.2, repeat: Infinity, repeatDelay: 1.4 },
              default: { type: "spring" },
            }}
            className="absolute bottom-[7%] left-[64%] text-[clamp(2rem,8vw,4.8rem)] leading-none drop-shadow-[0_6px_6px_rgb(0_0_0/.35)]"
            data-pet
          >
            {look.pet}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
