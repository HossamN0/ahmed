// قطع صغيرة مشتركة بين صفحات الحضانة
import { useEffect, type ReactNode } from "react";
import { m as motion } from "motion/react";
import type { SiteBlocks } from "../../api/types";
import type { SchoolClass } from "../../lib/children";
import { studentStatus } from "../../lib/school";

export function Dialog({
  children,
  onClose,
  label,
  wide,
}: {
  children: ReactNode;
  onClose: () => void;
  label: string;
  wide?: boolean;
}) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-night-900/80 p-4 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.85, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={`glass-gold w-full rounded-[2rem] bg-night-900/95 p-6 ${wide ? "max-w-2xl" : "max-w-lg"}`}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export function ClassChip({
  c,
  s,
}: {
  c: SchoolClass | undefined;
  s: SiteBlocks["school"];
}) {
  if (!c)
    return (
      <span className="whitespace-nowrap rounded-full border border-white/20 px-2.5 py-0.5 text-sm text-lilac">
        {s.no_class}
      </span>
    );
  return (
    <span
      className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-sm font-extrabold text-night-900"
      style={{ background: c.color }}
    >
      {c.icon} {c.name}
    </span>
  );
}

const pill = {
  today: "bg-green-400/20 text-green-200 ring-green-400/60",
  week: "bg-gold-300/15 text-gold-200 ring-gold-300/50",
  idle: "bg-white/5 text-lilac ring-white/20",
};
const dot = { today: "bg-green-400", week: "bg-gold-300", idle: "bg-white/30" };

export function StatusPill({
  lastSeen,
  s,
}: {
  lastSeen: string | null;
  s: SiteBlocks["school"];
}) {
  const st = studentStatus(lastSeen);
  const label = {
    today: s.status_today,
    week: s.status_week,
    idle: s.status_idle,
  }[st];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-sm font-bold ring-1 ${pill[st]}`}
    >
      <span className={`h-2 w-2 rounded-full ${dot[st]}`} aria-hidden />
      {label}
    </span>
  );
}

export function Progress({
  value,
  total,
  label,
}: {
  value: number;
  total: number;
  label: string;
}) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="font-bold text-white">{label}</span>
        <span className="text-lilac">
          {String(pct).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d])}٪
        </span>
      </div>
      <div
        className="h-3 overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6 }}
          className="h-full rounded-full bg-gold-300"
        />
      </div>
    </div>
  );
}
