// سلسلة الأيام ومتجر النجوم وأوضة فانوس — الحساب كله في Supabase (my_rewards)
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ensureSession, supabase } from "./supabase";
import type { ShopKind } from "../api/types";

export type ShopItem = {
  slug: string;
  title: string;
  kind: ShopKind;
  price: number;
  look: {
    emoji?: string;
    colors?: [string, string, string];
    bg?: string;
    spot?: string;
  };
  owned: boolean;
};
export type Streak = {
  current: number;
  best: number;
  today: boolean;
  week: { day: string; done: boolean }[];
};
export type Milestone = {
  days: number;
  stars: number;
  icon: string;
  title: string;
  claimed: boolean;
  ready: boolean;
};
export type Rewards = {
  wallet: number;
  streak: Streak;
  milestones: Milestone[];
  items: ShopItem[];
  outfit: Record<string, string>;
};

const rpc = async (fn: string, args?: Record<string, unknown>) => {
  const { data, error } = await supabase.rpc(fn as never, args as never);
  if (error)
    throw Object.assign(new Error(error.message), { hint: error.hint });
  return data as unknown;
};

async function fetchRewards(): Promise<Rewards | null> {
  if (!(await ensureSession())) return null;
  return (await rpc("my_rewards")) as Rewards;
}

// تحت مفتاح progress: بيتحدّث لوحده مع أي نجوم جديدة، وبيتصفّر لما الطفل يتغيّر
export const useRewards = () =>
  useQuery({
    queryKey: ["progress", "rewards"],
    queryFn: fetchRewards,
    staleTime: 30_000,
  });

// مكان الحاجة: كل نوع ليه مكان، والديكور مكانه في الأوضة
export const slotOf = (i: ShopItem) =>
  i.kind === "decor" ? `decor:${i.look.spot}` : i.kind;

// اللي فانوس لابسه دلوقتي (الهدوم الافتراضية لو مفيش)
export function wearing(r: Rewards | null | undefined) {
  const by = (slot: string) => r?.items.find((i) => i.slug === r.outfit[slot]);
  return {
    color:
      by("color")?.look.colors ??
      (["#fff1a8", "#FFC928", "#d98a00"] as [string, string, string]),
    hat: by("hat")?.look.emoji,
    glasses: by("glasses")?.look.emoji,
    pet: by("pet")?.look.emoji,
    bg: by("background")?.look.bg,
    decor: Object.fromEntries(
      Object.entries(r?.outfit ?? {})
        .filter(([k]) => k.startsWith("decor:"))
        .map(([k, slug]) => [
          k.slice(6),
          r?.items.find((i) => i.slug === slug)?.look.emoji,
        ])
        .filter(([, e]) => e),
    ) as Record<string, string>,
  };
}

export function useRewardActions() {
  const qc = useQueryClient();
  const done = () => qc.invalidateQueries({ queryKey: ["progress"] });
  return {
    buy: useMutation({
      mutationFn: (slug: string) =>
        rpc("buy_item", { p_slug: slug }) as Promise<number>,
      onSuccess: done,
    }),
    equip: useMutation({
      mutationFn: ({ slug, on }: { slug: string; on: boolean }) =>
        rpc("equip_item", { p_slug: slug, p_on: on }),
      onSuccess: done,
    }),
    claim: useMutation({
      mutationFn: (days: number) =>
        rpc("claim_streak", { p_days: days }) as Promise<number>,
      onSuccess: done,
    }),
  };
}

export const errorKey = (e: unknown) =>
  (e as { hint?: string } | null)?.hint ?? "default";
