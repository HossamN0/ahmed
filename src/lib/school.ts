// الحضانات: الفصول، نقل الطلاب، المهام، وتقرير المدرسة
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "./supabase";
import { addChild, errorText, refresh, type ChildInput } from "./children";

export type ClassInput = {
  name: string;
  age_label: string;
  teacher: string;
  icon: string;
  color: string;
};

export async function addClass(c: ClassInput) {
  const { error } = await supabase.rpc("add_class", {
    p_name: c.name.trim(),
    p_age_label: c.age_label.trim(),
    p_teacher: c.teacher.trim(),
    p_icon: c.icon,
    p_color: c.color,
  });
  if (error) return errorText(error);
  await refresh();
  return null;
}

export async function updateClass(id: string, c: ClassInput) {
  const { error } = await supabase
    .from("classes")
    .update({
      name: c.name.trim(),
      age_label: c.age_label.trim(),
      teacher: c.teacher.trim(),
      icon: c.icon,
      color: c.color,
    })
    .eq("id", id);
  if (error) return errorText(error);
  await refresh();
  return null;
}

export async function deleteClass(id: string) {
  const { error } = await supabase.from("classes").delete().eq("id", id);
  if (error) return errorText(error);
  await refresh();
  return null;
}

export async function moveStudent(id: string, classId: string | null) {
  const { error } = await supabase
    .from("children")
    .update({ class_id: classId })
    .eq("id", id);
  if (error) return errorText(error);
  await refresh();
  return null;
}

// إضافة مجموعة طلاب: واحد ورا التاني، وبنوقف عند أول غلطة (زي الوصول للحد)
export async function addStudents(
  names: string[],
  base: Omit<ChildInput, "name" | "avatar" | "color">,
  avatars: string[],
  colors: string[],
) {
  let added = 0;
  for (const [i, name] of names.entries()) {
    const r = await addChild({
      ...base,
      name,
      avatar: avatars[i % avatars.length] ?? "🦁",
      color: colors[i % colors.length] ?? "#5EE0A0",
    });
    if (r.error) return { added, error: r.error };
    added++;
  }
  return { added, error: null };
}

// ───────────── المهام ─────────────
export type Assignment = {
  id: string;
  class_id: string | null;
  kind: string;
  ref: string;
  link: string;
  title: string;
  image: string;
  note: string;
  starts: string;
  due: string | null;
  created_at: string;
  students: number;
  done: string[];
};

export const useAssignments = (enabled: boolean) =>
  useQuery({
    queryKey: ["children", "assignments"],
    enabled,
    staleTime: 30_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("my_assignments");
      if (error) throw new Error(error.message);
      return data as unknown as Assignment[];
    },
  });

// المرجع اللي بيتسجّل في النشاط لما الطفل يفتح الرابط ده (نفس اللي في useTrack)
export function refFromLink(link: string) {
  const fun =
    link.match(/^\/fun\/(songs)\?play=([^&]+)/) ??
    link.match(/^\/fun\/(cartoons|games)\/([^/?#]+)/);
  if (fun) return `fun:${fun[1]}:${fun[2]}`;
  return link.split(/[?#]/)[0];
}

export type NewAssignment = {
  class_id: string | null;
  kind: string;
  link: string;
  title: string;
  image: string;
  note: string;
  due: string | null;
};

export function useAssignmentActions() {
  const qc = useQueryClient();
  const reload = () => qc.invalidateQueries({ queryKey: ["children"] });
  return {
    add: async (a: NewAssignment) => {
      const { error } = await supabase.rpc("add_assignment", {
        p_class: a.class_id as string, // null = كل الفصول
        p_kind: a.kind,
        p_ref: refFromLink(a.link),
        p_link: a.link,
        p_title: a.title,
        p_image: a.image,
        p_note: a.note.trim(),
        p_due: a.due ?? undefined,
      });
      if (error) return errorText(error);
      await reload();
      return null;
    },
    remove: async (id: string) => {
      const { error } = await supabase
        .from("assignments")
        .delete()
        .eq("id", id);
      if (error) return errorText(error);
      await reload();
      return null;
    },
  };
}

export type SearchHit = {
  kind: string;
  title: string;
  subtitle: string;
  image: string | null;
  emoji: string | null;
  link: string;
};

export const useContentSearch = (q: string) =>
  useQuery({
    queryKey: ["search", q],
    enabled: q.trim().length >= 2,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("search_content", { q });
      if (error) throw new Error(error.message);
      return (data ?? []) as SearchHit[];
    },
  });

// ───────────── تقرير المدرسة ─────────────
export type SchoolReport = {
  days: number;
  totals: {
    classes: number;
    students: number;
    active: number;
    active_week: number;
    seconds: number;
    opens: number;
    stars: number;
    accuracy: number | null;
    assignments: number;
    completion: number | null;
  };
  weekly: { from: string; to: string; active: number; seconds: number }[];
  classes: {
    id: string;
    name: string;
    icon: string;
    color: string;
    teacher: string;
    students: number;
    active: number;
    seconds: number;
    stars: number;
  }[];
  kinds: { kind: string; seconds: number; opens: number }[];
  top: {
    ref: string;
    kind: string;
    title: string;
    image: string | null;
    students: number;
    opens: number;
    seconds: number;
  }[];
  assignments: {
    id: string;
    title: string;
    kind: string;
    image: string;
    class_id: string | null;
    target: number;
    done: number;
    due: string | null;
  }[];
  students: {
    id: string;
    name: string;
    avatar: string;
    color: string;
    class_id: string | null;
    seconds: number;
    opens: number;
    stars: number;
    accuracy: number | null;
    favorite: string | null;
    last_seen: string | null;
  }[];
};

export const useSchoolReport = (
  enabled: boolean,
  days: number,
  classId: string | null,
) =>
  useQuery({
    queryKey: ["children", "school", days, classId],
    enabled,
    staleTime: 30_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("school_report", {
        p_days: days,
        p_class: classId ?? undefined,
      });
      if (error) throw new Error(error.message);
      return data as unknown as SchoolReport;
    },
  });

// حالة الطالب من آخر نشاط
export function studentStatus(
  lastSeen: string | null,
): "today" | "week" | "idle" {
  if (!lastSeen) return "idle";
  const day = (d: Date) =>
    d.toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
  if (day(new Date(lastSeen)) === day(new Date())) return "today";
  return Date.now() - new Date(lastSeen).getTime() < 7 * 864e5
    ? "week"
    : "idle";
}
