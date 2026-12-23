// رسالة "خدت أيام ببلاش من دعوة صاحبك" (أو "أكّد إيميلك")
import { AnimatePresence, m as motion } from "motion/react";
import { useSiteBlock } from "../../api/queries";
import { fill } from "../../lib/children";
import { dismissRefResult, useRefResult } from "../../lib/referral";

export default function RefToast() {
  const r = useRefResult();
  const b = useSiteBlock("invite").data;
  return (
    <AnimatePresence>
      {r && b && (
        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 60 }}
          role="status"
          data-ref-toast={r.kind}
          className="glass-gold fixed inset-x-3 bottom-24 z-50 mx-auto flex max-w-md items-center gap-3 rounded-3xl bg-night-900/95 p-4 shadow-[0_20px_60px_rgb(0_0_0/.5)]"
        >
          <motion.span
            animate={{ rotate: [0, -12, 12, 0] }}
            transition={{ repeat: Infinity, duration: 1.6 }}
            className="text-4xl"
          >
            🎁
          </motion.span>
          <div className="flex-1">
            {r.kind === "ok" ? (
              <>
                <p className="text-lg font-extrabold text-gold-200">
                  {b.toast_title}
                </p>
                <p className="font-bold">
                  {fill(b.toast_body, { days: r.days.toLocaleString("ar-EG") })}
                </p>
              </>
            ) : (
              <p className="font-bold">{b.confirm_note}</p>
            )}
          </div>
          <button
            type="button"
            onClick={dismissRefResult}
            aria-label="إغلاق"
            className="grid h-8 w-8 place-items-center rounded-full bg-white/10"
          >
            ✕
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
