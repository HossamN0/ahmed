// ملفات الأطفال: مين بيلعب دلوقتي على الجهاز ده، وإضافة/تعديل/مسح طفل
// الطفل المختار بيتبعت مع كل طلب (setChildHeader) فكل نجومه وتقدّمه بيتسجلوا باسمه
import { useSyncExternalStore } from "react";
import { useQuery, type QueryClient } from "@tanstack/react-query";
import { setChildHeader, supabase } from "./supabase";

export type Child = {
  id: string;
  name: string;
  avatar: string;
  color: string;
  age: number;
  daily_minutes: number | null;
  stars: number;
  today_seconds: number;
  week_seconds: number;
  last_seen: string | null;
  class_id: string | null;
};
export type SchoolClass = {
  id: string;
  name: string;
  age_label: string;
  teacher: string;
  icon: string;
  color: string;
};
export type MyChildren = {
  limit: number;
  type: "parent" | "nursery";
  org_name: string;
  classes: SchoolClass[];
  children: Child[];
};

const KEY = "fanous:child";
type Stored = { user: string; id: string };

function read(): Stored | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as Stored | null;
    return s && typeof s.user === "string" && typeof s.id === "string"
      ? s
      : null;
  } catch {
    return null;
  }
}

let active = read();
setChildHeader(active?.id ?? null);
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

function set(next: Stored | null) {
  active = next;
  if (next) localStorage.setItem(KEY, JSON.stringify(next));
  else localStorage.removeItem(KEY);
  setChildHeader(next?.id ?? null);
  listeners.forEach((l) => l());
}

let qc: QueryClient | null = null;

// بيتنادى من auth لما الحساب يتغيّر: الطفل المحفوظ لازم يكون تبع نفس الحساب
export function syncChildAccount(
  client: QueryClient,
  userId: string | null,
  isGuest: boolean,
) {
  qc = client;
  if (!userId || isGuest || active?.user !== userId) {
    if (active) set(null);
  }
}

export const useActiveChildId = () =>
  useSyncExternalStore(subscribe, () => active?.id ?? null);

// اختيار طفل: كل بيانات التقدّم بتتحمّل من جديد باسمه
export function chooseChild(userId: string, id: string | null) {
  if ((active?.id ?? null) === id) return;
  set(id ? { user: userId, id } : null);
  qc?.resetQueries({ queryKey: ["progress"] });
}

async function fetchChildren(): Promise<MyChildren> {
  const { data, error } = await supabase.rpc("my_children");
  if (error) throw new Error(error.message);
  return data as unknown as MyChildren;
}

export const useMyChildren = (userId: string | null | undefined) =>
  useQuery({
    queryKey: ["children", userId],
    queryFn: fetchChildren,
    enabled: !!userId,
    staleTime: 30_000,
  });

export const refresh = () => qc?.invalidateQueries({ queryKey: ["children"] });

const childMessages: Record<string, string> = {
  child_limit: "وصلت للحد الأقصى لعدد الأطفال",
  bad_age: "العمر لازم يكون من ١ لـ ١٤ سنة",
  login_required: "لازم تسجّل دخول الأول",
  class_limit: "وصلت للحد الأقصى (١٠ فصول)",
  not_nursery: "الخاصية دي لحسابات الحضانات بس",
  bad_class: "الفصل ده مش موجود",
  bad_due: "آخر ميعاد لازم يكون النهارده أو بعده",
  assignment_limit: "المهام كتير، امسح القديم الأول",
};
export const errorText = (e: { message: string; hint?: string }) =>
  childMessages[e.hint ?? ""] ??
  (/fetch|network/i.test(e.message)
    ? "مفيش اتصال — جرّب تاني"
    : "حصلت مشكلة، جرّب تاني");

export type ChildInput = {
  name: string;
  age: number;
  avatar: string;
  color: string;
  class_id?: string | null;
};

export async function addChild(
  c: ChildInput,
): Promise<{ id?: string; error?: string }> {
  const { data, error } = await supabase.rpc("add_child", {
    p_name: c.name.trim(),
    p_age: c.age,
    p_avatar: c.avatar,
    p_color: c.color,
    p_class: c.class_id ?? undefined,
  });
  if (error) return { error: errorText(error) };
  await refresh();
  return { id: (data as { id: string }).id };
}

export async function updateChild(id: string, c: ChildInput) {
  const birth_year = new Date().getFullYear() - c.age;
  const patch = {
    name: c.name.trim(),
    birth_year,
    avatar: c.avatar,
    color: c.color,
    ...(c.class_id !== undefined ? { class_id: c.class_id } : {}),
  };
  const { error } = await supabase.from("children").update(patch).eq("id", id);
  if (error) return errorText(error);
  await refresh();
  return null;
}

export async function deleteChild(id: string) {
  const { error } = await supabase.from("children").delete().eq("id", id);
  if (error) return errorText(error);
  if (active?.id === id) set(null);
  await refresh();
  return null;
}

// ───────────── تقرير طفل (منطقة ولي الأمر) ─────────────
export type ReportItem = {
  ref: string;
  kind: string;
  title: string;
  image: string | null;
  opens: number;
  seconds: number;
};
export type ChildReport = {
  child: {
    id: string;
    name: string;
    avatar: string;
    color: string;
    age: number;
    daily_minutes: number | null;
    created_at: string;
  };
  days: number;
  totals: {
    stars: number;
    lessons: number;
    games: number;
    songs: number;
    cartoons: number;
    seconds: number;
    today_seconds: number;
    active_days: number;
    last_seen: string | null;
  };
  kinds: { kind: string; seconds: number; opens: number; items: number }[];
  categories: { slug: string; title: string; seconds: number; opens: number }[];
  favorites: ReportItem[];
  daily: { day: string; seconds: number }[];
  stars_by_category: {
    slug: string;
    title: string;
    image: string;
    stars: number;
    lessons: number;
  }[];
  recent: {
    ref: string;
    kind: string;
    title: string;
    image: string | null;
    at: string;
    seconds: number;
  }[];
};

export const useChildReport = (childId: string | undefined, days: number) =>
  useQuery({
    queryKey: ["children", "report", childId, days],
    enabled: !!childId,
    staleTime: 30_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("child_report", {
        p_child: childId!,
        p_days: days,
      });
      if (error) throw new Error(error.message);
      return data as unknown as ChildReport;
    },
  });

// مدة مقروءة: "٤٥ دقيقة" / "١ س ٢٠ د"
export function duration(seconds: number) {
  const m = Math.round(seconds / 60);
  const ar = (n: number) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);
  if (m < 60) return `${ar(m)} دقيقة`;
  return `${ar(Math.floor(m / 60))} س ${m % 60 ? `${ar(m % 60)} د` : ""}`.trim();
}

// "من ٣ ساعات" / "امبارح"
export function ago(iso: string | null) {
  if (!iso) return null;
  const ar = (n: number) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 2) return "دلوقتي";
  if (mins < 60) return `من ${ar(mins)} دقيقة`;
  const h = Math.floor(mins / 60);
  if (h < 24) return `من ${ar(h)} ساعة`;
  const d = Math.floor(h / 24);
  return d === 1 ? "امبارح" : `من ${ar(d)} يوم`;
}

// نص فيه {name} أو {n}: بنحط القيم مكانها
export const fill = (t: string, vars: Record<string, string | number>) =>
  t.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
