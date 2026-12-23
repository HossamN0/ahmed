// تابات السياسات والدعم (الشروط، الخصوصية، الاسترداد، الدعم)
import { NavLink } from "react-router-dom";
import { useSiteBlock } from "../api/queries";

export default function PolicyTabs() {
  const s = useSiteBlock("support").data;
  if (!s) return <div className="h-14" />;
  return (
    <nav
      aria-label={s.hub_title}
      className="glass-gold mx-auto flex max-w-4xl gap-1.5 overflow-x-auto rounded-full p-1.5"
    >
      {s.tabs.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          className={({ isActive }) =>
            `flex shrink-0 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 font-extrabold transition ${
              isActive
                ? "bg-gold-300 text-night-900 shadow-[0_0_24px_rgb(255_201_40/.45)]"
                : "text-gold-200 hover:bg-white/5"
            }`
          }
        >
          <span aria-hidden>{t.icon}</span>
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}
