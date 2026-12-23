// حسابات أولياء الأمور: الدخول، التسجيل، نسيت كلمة المرور، وربط تقدّم الضيف بالحساب
import { claimPendingRef } from "./referral";
import { useSyncExternalStore } from "react";
import { useQuery, type QueryClient } from "@tanstack/react-query";
import type { AuthError, User } from "@supabase/supabase-js";
import {
  ensureSession,
  resetSession,
  setRemember,
  supabase,
  supabaseConfigured,
} from "./supabase";
import { syncChildAccount } from "./children";

const GUEST = "fanous:guest"; // آخر حساب ضيف اتلعب عليه في الجهاز ده

// ---------- المستخدم الحالي ----------
let current: User | null = null;
let ready = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

let qc: QueryClient | null = null;

export function startAuth(client: QueryClient) {
  qc = client;
  if (!supabaseConfigured) return;
  supabase.auth.onAuthStateChange((event, session) => {
    const user = session?.user ?? null;
    const changed = user?.id !== current?.id;
    current = user;
    ready = true;
    syncChildAccount(client, user?.id ?? null, !!user?.is_anonymous);
    emit();

    if (user?.is_anonymous) localStorage.setItem(GUEST, user.id);
    // ممنوع نستنى طلبات Supabase جوه الـ callback نفسه، فبنأجلها خطوة
    else if (user)
      setTimeout(() => {
        claimGuest(client, user.id);
        claimPendingRef(client);
      });

    if (event === "SIGNED_OUT") {
      resetSession();
      setTimeout(() => ensureSession());
    }
    if (changed)
      setTimeout(() =>
        client.invalidateQueries({
          predicate: (q) =>
            [
              "progress",
              "subscribed",
              "subscription",
              "profile",
              "children",
            ].includes(q.queryKey[0] as string),
        }),
      );
  });
}

async function claimGuest(qc: QueryClient, userId: string) {
  const guest = localStorage.getItem(GUEST);
  if (!guest || guest === userId) return;
  localStorage.removeItem(GUEST);
  const { error } = await supabase.rpc("claim_guest_progress", {
    p_guest: guest,
  });
  if (error) console.warn("تعذّر نقل تقدّم الضيف:", error.message);
  qc.invalidateQueries({ queryKey: ["progress"] });
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

// الحساب الحقيقي (مش الضيف) — null لو لسه ضيف
export function useAccount() {
  const user = useSyncExternalStore(subscribe, () => current);
  const isReady = useSyncExternalStore(subscribe, () => ready);
  const account = user && !user.is_anonymous ? user : null;
  const profile = useQuery({
    queryKey: ["profile", account?.id],
    enabled: !!account,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("parent_name, phone")
        .eq("id", account!.id)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data;
    },
  });
  const name =
    profile.data?.parent_name ||
    (account?.user_metadata?.full_name as string | undefined) ||
    account?.email?.split("@")[0];
  return { account, name, ready: isReady };
}

// ---------- العمليات ----------
const back = (path: string) => `${window.location.origin}${path}`;

export async function login(
  email: string,
  password: string,
  remember: boolean,
) {
  setRemember(remember);
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) setRemember(true);
  return error;
}

// الصفحة اللي يرجع لها بعد الدخول (?next=) — مسارات جوه الموقع بس
export function safeNext(search: string) {
  const n = new URLSearchParams(search).get("next");
  return n && n.startsWith("/") && !n.startsWith("//") && !n.includes("\\")
    ? n
    : "/";
}
export const withNext = (path: string, next: string) =>
  next === "/" ? path : `${path}?next=${encodeURIComponent(next)}`;

export async function register(p: {
  parentName: string;
  email: string;
  phone: string;
  password: string;
  next?: string;
  nursery?: string | null;
}) {
  const { data, error } = await supabase.auth.signUp({
    email: p.email.trim(),
    password: p.password,
    options: {
      data: {
        parent_name: p.parentName.trim(),
        phone: p.phone || null,
        ...(p.nursery != null
          ? { account_type: "nursery", org_name: p.nursery.trim() }
          : {}),
      },
      emailRedirectTo: back(p.next ?? "/"),
    },
  });
  return { error, needsConfirm: !error && !data.session };
}

export const sendReset = (email: string) =>
  supabase.auth
    .resetPasswordForEmail(email.trim(), {
      redirectTo: back("/reset-password"),
    })
    .then((r) => r.error);

export const updatePassword = (password: string) =>
  supabase.auth.updateUser({ password }).then((r) => r.error);

export const logout = () => supabase.auth.signOut();

// ---------- صفحة حسابي ----------
// الاسم والرقم بس (الباقي مقفول من قاعدة البيانات)
export async function updateProfile(
  userId: string,
  p: { parentName: string; phone: string },
) {
  const { error } = await supabase
    .from("profiles")
    .update({ parent_name: p.parentName.trim(), phone: p.phone || null })
    .eq("id", userId);
  if (!error) qc?.invalidateQueries({ queryKey: ["profile"] });
  return error;
}

// اللي داخل بإيميل وكلمة مرور (مش جوجل/أبل بس)
export const hasPassword = (u: {
  app_metadata?: { providers?: string[]; provider?: string };
}) =>
  (u.app_metadata?.providers ?? [u.app_metadata?.provider]).includes("email");

// بنتأكد من كلمة المرور الحالية قبل أي تغيير حسّاس
export async function verifyPassword(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error;
}

export async function changePassword(
  email: string,
  current: string,
  next: string,
) {
  const bad = await verifyPassword(email, current);
  if (bad) return bad;
  return updatePassword(next);
}

export async function deleteAccount() {
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return new Error(error.message);
  await supabase.auth.signOut({ scope: "local" });
  return null;
}

export type Provider = "google" | "apple";

// بنسأل Supabase مين من جوجل/أبل متفعّل قبل ما نودّي الزائر لهناك
export const useProviders = () =>
  useQuery({
    queryKey: ["auth-providers"],
    queryFn: async () => {
      const r = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`,
        {
          headers: {
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string,
          },
        },
      );
      const s = (await r.json()) as { external?: Record<string, boolean> };
      return { google: !!s.external?.google, apple: !!s.external?.apple };
    },
    staleTime: Infinity,
  });

export const oauth = (provider: Provider, next = "/") =>
  supabase.auth
    .signInWithOAuth({ provider, options: { redirectTo: back(next) } })
    .then((r) => r.error);

// ---------- التحقق والرسايل ----------
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const normalizePhone = (v: string) =>
  v
    .replace(/[\s\-()]/g, "")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
export const PHONE_RE = /^\+?[0-9]{8,15}$/;

export function passwordProblem(p: string) {
  if (p.length < 8) return "كلمة المرور لازم تكون ٨ حروف على الأقل";
  if (!/[a-zA-Z]/.test(p) || !/[0-9]/.test(p))
    return "كلمة المرور لازم يكون فيها حروف إنجليزي وأرقام";
  return null;
}

const messages: Record<string, string> = {
  invalid_credentials: "الإيميل أو كلمة المرور مش صح",
  email_not_confirmed: "لسه متأكدش الإيميل — افتح الرسالة اللي بعتناها لك",
  user_already_exists: "الإيميل ده عنده حساب بالفعل",
  email_exists: "الإيميل ده عنده حساب بالفعل",
  weak_password: "كلمة المرور ضعيفة — خليها ٨ حروف فيها حروف وأرقام",
  same_password: "دي نفس كلمة المرور القديمة، اختار واحدة جديدة",
  email_address_invalid: "الإيميل ده مش صحيح",
  over_email_send_rate_limit: "بعتنا رسايل كتير — استنى شوية وجرّب تاني",
  over_request_rate_limit: "محاولات كتير — استنى شوية وجرّب تاني",
  signup_disabled: "التسجيل مقفول دلوقتي",
  session_not_found: "الرابط انتهى — اطلب رابط جديد",
  user_not_found: "مفيش حساب بالإيميل ده",
};

export function authMessage(e: AuthError | Error | null) {
  if (!e) return null;
  const code = "code" in e ? (e.code as string | undefined) : undefined;
  if (code && messages[code]) return messages[code];
  if (/fetch|network/i.test(e.message))
    return "مفيش اتصال — اتأكد من النت وجرّب تاني";
  return "حصلت مشكلة، جرّب تاني";
}
