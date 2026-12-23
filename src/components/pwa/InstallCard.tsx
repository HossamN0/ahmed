// كارت "ثبّت فانوس على الشاشة" (أندرويد: زرار تثبيت، آيفون: الخطوات)
import { useState } from "react";
import { AnimatePresence, m as motion } from "motion/react";
import { useSiteBlock } from "../../api/queries";
import {
  installLater,
  promptInstall,
  useInstall,
  useInstallHidden,
} from "../../lib/pwa";

export default function InstallCard({
  className = "",
  force = false,
  onClose,
}: {
  className?: string;
  force?: boolean;
  onClose?: () => void;
}) {
  const b = useSiteBlock("pwa").data;
  const mode = useInstall();
  const hidden = useInstallHidden();
  const [steps, setSteps] = useState(false);
  if (!b || !mode || (hidden && !force)) return null;
  const close = () => (force ? onClose?.() : installLater());
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 30, rotateX: -25 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        exit={{ opacity: 0, y: 30 }}
        style={{ transformPerspective: 900 }}
        className={`glass-gold relative flex flex-col gap-3 rounded-[2rem] p-5 sm:flex-row sm:items-center ${className}`}
        data-install={mode}
        role="region"
        aria-label={b.install_title}
      >
        <motion.img
          src="/icon-192.png"
          alt=""
          animate={{ y: [0, -6, 0], rotate: [0, -4, 4, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="h-16 w-16 shrink-0 rounded-2xl shadow-[0_8px_25px_rgb(255_201_40/.35)]"
        />
        <div className="flex-1">
          <p className="text-xl font-extrabold text-gold-200">
            {mode === "ios" ? b.ios_title : b.install_title}
          </p>
          {mode === "ios" && steps ? (
            <ol className="mt-1 space-y-1 font-bold">
              {b.ios_steps.map((s, i) => (
                <li key={s}>
                  {(i + 1).toLocaleString("ar-EG")}. {s}
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-lilac">{b.install_body}</p>
          )}
        </div>
        <div className="flex shrink-0 gap-2">
          {mode === "android" ? (
            <button
              type="button"
              onClick={() => promptInstall()}
              className="btn-gold rounded-full px-6 py-2 font-extrabold transition hover:scale-105"
            >
              📲 {b.install}
            </button>
          ) : steps ? (
            <button
              type="button"
              onClick={close}
              className="btn-gold rounded-full px-6 py-2 font-extrabold"
            >
              {b.ok}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSteps(true)}
              className="btn-gold rounded-full px-6 py-2 font-extrabold transition hover:scale-105"
            >
              📲 {b.install}
            </button>
          )}
          <button
            type="button"
            onClick={close}
            className="rounded-full border border-white/25 px-4 py-2 font-bold"
          >
            {b.later}
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
