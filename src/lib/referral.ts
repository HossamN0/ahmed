// ادعي صاحبك: بنحفظ كود الدعوة لحد ما الزائر يسجّل، وبعدها بنستخدمه مرة واحدة
import { useMutation, useQuery } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { supabase } from "./supabase";

const KEY = "fanous:ref";
const DAYS30 = 30 * 864e5;
const CODE = /^[A-Za-z2-9]{6}$/;

type Saved = { code: string; at: number };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function read(): Saved | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as Saved | null;
    return s && Date.now() - s.at < DAYS30 ? s : null;
  } catch {
    return null;
  }
}
let cached =
  typeof localStorage !== "undefined" ? (read()?.code ?? null) : null;

export function saveRefCode(code: string) {
  if (!CODE.test(code)) return;
  localStorage.setItem(
    KEY,
    JSON.stringify({ code: code.toUpperCase(), at: Date.now() }),
  );
  cached = code.toUpperCase();
  emit();
}
export function clearRefCode() {
  localStorage.removeItem(KEY);
  cached = null;
  emit();
}
// أي لينك فيه ?ref=XXXXXX (زي لينكات المشاركة)
export function captureRefFromUrl() {
  const ref = new URLSearchParams(location.search).get("ref");
  if (ref) saveRefCode(ref);
}
export const usePendingRef = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => cached,
  );

// نتيجة آخر استخدام للكود (علشان نوري رسالة مبروك أو "أكّد إيميلك")
export type RefResult =
  | { kind: "ok"; days: number }
  | { kind: "confirm" }
  | null;
let result: RefResult = null;
const resultListeners = new Set<() => void>();
export const useRefResult = () =>
  useSyncExternalStore(
    (l) => (resultListeners.add(l), () => resultListeners.delete(l)),
    () => result,
  );
export function dismissRefResult() {
  result = null;
  resultListeners.forEach((l) => l());
}
const setResult = (r: RefResult) => {
  result = r;
  resultListeners.forEach((l) => l());
};

let claiming = false;
export async function claimPendingRef(qc: QueryClient) {
  const code = read()?.code;
  if (!code || claiming) return;
  claiming = true;
  const { data, error } = await supabase.rpc("claim_referral", {
    p_code: code,
  });
  claiming = false;
  if (!error) {
    clearRefCode();
    setResult({ kind: "ok", days: data });
    qc.invalidateQueries({
      predicate: (q) =>
        ["subscribed", "subscription", "referral"].includes(
          q.queryKey[0] as string,
        ),
    });
    return;
  }
  // الإيميل لسه متأكدش: بنسيب الكود ونحاول تاني بعد التأكيد
  if (error.hint === "confirm_email") setResult({ kind: "confirm" });
  else if (error.hint !== "login_required") clearRefCode();
}

export type MyReferral = {
  code: string;
  enabled: boolean;
  friend_days: number;
  inviter_days: number;
  max_rewards: number;
  friends: number;
  days_earned: number;
  rewarded: number;
  invited_by: boolean;
};
export const useMyReferral = (userId: string | undefined) =>
  useQuery({
    queryKey: ["referral", userId],
    enabled: !!userId,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("my_referral");
      if (error) throw new Error(error.message);
      return data as unknown as MyReferral;
    },
  });

export const useReferralInfo = (code: string | undefined) =>
  useQuery({
    queryKey: ["referral-info", code],
    enabled: !!code,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("referral_info", {
        p_code: code!,
      });
      if (error) throw new Error(error.message);
      return data as unknown as { valid: boolean; friend_days: number };
    },
  });

export const useReferralSettings = () =>
  useQuery({
    queryKey: ["referral-settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("referral_settings")
        .select("enabled, friend_days")
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data;
    },
  });

// اللينك اللي بيتبعت: الصفحة نفسها + كود الدعوة لو عند ولي الأمر كود
export const inviteLink = (code: string) => `${location.origin}/i/${code}`;
export const withRef = (path: string, code?: string | null) => {
  const u = new URL(path, location.origin);
  if (code) u.searchParams.set("ref", code);
  return u.toString();
};

export const waUrl = (text: string) =>
  `https://wa.me/?text=${encodeURIComponent(text)}`;

export const useCopy = () =>
  useMutation({
    mutationFn: async (text: string) => {
      await navigator.clipboard.writeText(text);
      return true;
    },
  });
