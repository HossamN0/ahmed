// أوراق العمل: القايمة عامة، والمحتوى بيوصل بس لو الورقة مجانية أو إنت مشترك (RLS)
import { useQuery } from "@tanstack/react-query";
import { ensureSession, supabase } from "./supabase";
import { send } from "./track";

export type WorksheetKind =
  | "trace"
  | "count"
  | "math"
  | "match"
  | "sequence"
  | "first_letter"
  | "image";
export type Worksheet = {
  id: string;
  slug: string;
  title: string;
  category: string;
  kind: WorksheetKind;
  instructions: string;
  emoji: string;
  color: string;
  age_min: number;
  age_max: number;
  free: boolean;
};
export type WorksheetData = {
  items?: string[];
  dir?: "ltr" | "rtl";
  rows?: unknown[];
  pairs?: { word: string; emoji: string }[];
  image?: string;
};

const cols =
  "id, slug, title, category, kind, instructions, emoji, color, age_min, age_max, free";

export const useWorksheets = () =>
  useQuery({
    queryKey: ["worksheets"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("worksheets")
        .select(cols)
        .order("sort")
        .order("title");
      if (error) throw new Error(error.message);
      return data as Worksheet[];
    },
  });

// المحتوى: null يعني مقفولة (للمشتركين)
export const useWorksheetContent = (id: string | undefined) =>
  useQuery({
    queryKey: ["worksheets", "content", id],
    enabled: !!id,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      await ensureSession();
      const { data, error } = await supabase
        .from("worksheet_content")
        .select("data")
        .eq("worksheet_id", id!)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return (data?.data ?? null) as WorksheetData | null;
    },
  });

export function trackPrint(w: Worksheet) {
  void send(
    {
      kind: "worksheet",
      ref: `ws:${w.slug}`,
      title: w.title,
      category: "worksheets",
    },
    0,
    true,
  );
}
