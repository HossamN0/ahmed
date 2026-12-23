import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  AnimatePresence,
  m as motion,
  useMotionValueEvent,
  useScroll,
} from "motion/react";
import Logo from "./Logo";
import { logout, useAccount } from "../lib/auth";
import { useSiteBlock } from "../api/queries";
import { useActiveChildId, useMyChildren, type Child } from "../lib/children";
import { useRewards } from "../lib/rewards";
import { promptInstall, useInstall } from "../lib/pwa";
import InstallCard from "./pwa/InstallCard";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 40));
  const { account, name } = useAccount();
  const kids = useMyChildren(account?.id).data;
  const activeId = useActiveChildId();
  const child = kids?.children.find((c) => c.id === activeId);
  const kidsText = useSiteBlock("kids").data;
  const nav = useSiteBlock("nav").data;
  const links = nav?.header ?? [];
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isHome = pathname === "/";
  // لو مفيش صفحة قبلها في التاريخ (فتح اللينك مباشرة) نرجع للرئيسية
  const goBack = () =>
    window.history.state?.idx > 0 ? navigate(-1) : navigate("/");

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 90, damping: 14 }}
      className="sticky top-3 z-30 mx-auto w-[min(100%-1.5rem,72rem)]"
    >
      <div
        className={`glass-gold flex items-center justify-between gap-4 rounded-full px-5 transition-all duration-300 ${
          scrolled
            ? "bg-night-900/85 py-1.5 shadow-[0_10px_40px_rgb(0_0_0/.5)]"
            : "py-2.5"
        }`}
      >
        <Logo />

        {isHome ? (
          <>
            <nav className="hidden items-center gap-1 md:flex">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end
                  className={({ isActive }) =>
                    `relative rounded-full px-4 py-1.5 text-lg font-bold transition ${
                      isActive
                        ? "text-night-900"
                        : "text-gold-200 hover:-translate-y-0.5 hover:text-gold-300"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="top-pill"
                          className="btn-gold absolute inset-0 -z-10 rounded-full"
                        />
                      )}
                      {l.label}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <StreakChip />
              {account ? (
                <AccountPill
                  name={name}
                  child={child}
                  switchLabel={kidsText?.switch}
                />
              ) : (
                <Link
                  to="/register"
                  className="btn-gold hidden rounded-full px-5 py-1.5 text-lg font-extrabold transition hover:scale-105 hover:shadow-[0_0_30px_rgb(255_201_40/.8)] active:scale-95 sm:block"
                >
                  {nav?.register}
                </Link>
              )}
              <button
                onClick={() => setOpen((v) => !v)}
                aria-label="القائمة"
                className="grid h-10 w-10 place-items-center rounded-xl border border-gold-400/60 text-gold-300"
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                >
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              </button>
            </div>
          </>
        ) : (
          <motion.button
            onClick={goBack}
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.9 }}
            className="flex items-center gap-3 text-xl font-bold text-gold-200"
          >
            {nav?.back}
            <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-gold-400/70 text-gold-300">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </motion.button>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95, rotateX: -20 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            style={{ transformPerspective: 800, transformOrigin: "top" }}
            className="glass-gold mt-2 flex flex-col gap-1 rounded-3xl bg-night-900/90 p-3"
          >
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end
                onClick={() => setOpen(false)}
                className="rounded-2xl px-4 py-2 text-lg font-bold text-gold-200"
              >
                {l.label}
              </NavLink>
            ))}
            {account && child && (
              <NavLink
                to="/kids"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-2xl px-4 py-2 text-lg font-bold text-gold-200"
              >
                <span
                  className="grid h-8 w-8 place-items-center rounded-full text-xl"
                  style={{ background: child.color }}
                >
                  {child.avatar}
                </span>
                {child.name} · {kidsText?.switch}
              </NavLink>
            )}
            {account && (
              <NavLink
                to="/parent"
                onClick={() => setOpen(false)}
                className="rounded-2xl px-4 py-2 text-lg font-bold text-gold-200"
              >
                {nav?.account}
              </NavLink>
            )}
            <InstallItem onPick={() => setOpen(false)} />
            {account ? (
              <button
                onClick={() => {
                  setOpen(false);
                  logout();
                }}
                className="mt-1 rounded-full border border-gold-400/60 px-4 py-2 text-lg font-extrabold text-gold-200"
              >
                {nav?.logout} ({name})
              </button>
            ) : (
              <Link
                to="/register"
                onClick={() => setOpen(false)}
                className="btn-gold mt-1 rounded-full px-4 py-2 text-center text-lg font-extrabold"
              >
                {nav?.register}
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

// اسم ولي الأمر + زرار خروج
function AccountPill({
  name,
  child,
  switchLabel,
}: {
  name?: string;
  child?: Child;
  switchLabel?: string;
}) {
  return (
    <div className="hidden items-center gap-2 rounded-full border border-gold-400/60 bg-night-900/60 py-1 ps-1 pe-2 sm:flex">
      {child && (
        <Link
          to="/kids"
          title={switchLabel}
          className="flex items-center gap-2 border-e border-gold-400/40 pe-2 transition hover:scale-105"
        >
          <span
            className="grid h-8 w-8 place-items-center rounded-full text-xl"
            style={{ background: child.color }}
          >
            {child.avatar}
          </span>
          <span className="max-w-[8ch] truncate font-bold text-white">
            {child.name}
          </span>
        </Link>
      )}
      <Link
        to="/parent"
        title="حسابي"
        className="flex items-center gap-2 transition hover:scale-105"
      >
        <span className="btn-gold grid h-8 w-8 place-items-center rounded-full text-lg font-extrabold">
          {name?.[0] ?? "★"}
        </span>
        <span className="max-w-[10ch] truncate font-bold text-gold-100">
          {name}
        </span>
      </Link>
      <button
        onClick={() => logout()}
        title="تسجيل الخروج"
        aria-label="تسجيل الخروج"
        className="rounded-full px-1.5 text-lg text-gold-300 transition hover:scale-110 hover:text-gold-200"
      >
        ⏏
      </button>
    </div>
  );
}

// شعلة السلسلة: بتفكّر الطفل يلعب كل يوم، وبتوديه على أوضة فانوس
function StreakChip() {
  const { pathname } = useLocation();
  const r = useRewards().data;
  const b = useSiteBlock("rewards").data;
  if (!r || !b || /^\/(parent|school)/.test(pathname)) return null;
  const n = r.streak.current;
  const ready = r.milestones.some((m) => m.ready);
  return (
    <Link
      to="/room"
      title={b.chip_title.replace("{n}", String(n))}
      aria-label={b.chip_title.replace("{n}", n.toLocaleString("ar-EG"))}
      data-streak-chip={n}
      className={`relative flex items-center gap-1 rounded-full border px-3 py-1 text-lg font-extrabold transition hover:scale-105 ${
        r.streak.today
          ? "border-orange-400/70 bg-orange-500/15 text-orange-100"
          : "border-white/20 text-white/70"
      }`}
    >
      <span
        className={
          r.streak.today ? "drop-shadow-[0_0_8px_#ff8a00]" : "grayscale"
        }
      >
        🔥
      </span>
      {n.toLocaleString("ar-EG")}
      {ready && (
        <span className="absolute -top-1 -left-1 h-3 w-3 animate-ping rounded-full bg-gold-300" />
      )}
    </Link>
  );
}

// "ثبّت فانوس كتطبيق" في القايمة (على الآيفون بنوري الخطوات)
function InstallItem({ onPick }: { onPick: () => void }) {
  const mode = useInstall();
  const b = useSiteBlock("pwa").data;
  const [ios, setIos] = useState(false);
  if (!mode || !b) return null;
  return (
    <>
      <button
        type="button"
        data-install-item
        onClick={() => {
          onPick();
          if (mode === "android") promptInstall();
          else setIos(true);
        }}
        className="rounded-2xl px-4 py-2 text-right text-lg font-bold text-gold-200"
      >
        {b.menu}
      </button>
      {ios && (
        <div
          className="fixed inset-0 z-[70] grid place-items-center bg-black/60 p-4"
          onClick={() => setIos(false)}
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg">
            <InstallCard
              force
              onClose={() => setIos(false)}
              className="bg-night-900"
            />
          </div>
        </div>
      )}
    </>
  );
}
