// تثبيت فانوس كتطبيق + حالة النت
import { useSyncExternalStore } from "react";

type PromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let deferred: PromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const sub = (l: () => void) => (listeners.add(l), () => listeners.delete(l));

export const isStandalone = () =>
  matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;
export const isIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export function startPwa() {
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // بنوري زرارنا إحنا بدل رسالة المتصفح
    deferred = e as PromptEvent;
    emit();
  });
  addEventListener("appinstalled", () => {
    installed = true;
    deferred = null;
    emit();
  });
  addEventListener("online", emit);
  addEventListener("offline", emit);
  if (import.meta.env.PROD && "serviceWorker" in navigator)
    addEventListener("load", () =>
      navigator.serviceWorker.register("/sw.js").catch(() => {}),
    );
}

// "android": في زرار تثبيت حقيقي، "ios": نوري الخطوات، null: متثبّت أو المتصفح مش بيدعم
export type InstallMode = "android" | "ios" | null;
const mode = (): InstallMode =>
  installed || isStandalone()
    ? null
    : deferred
      ? "android"
      : isIOS()
        ? "ios"
        : null;
export const useInstall = () => useSyncExternalStore(sub, mode);

export async function promptInstall() {
  if (!deferred) return false;
  const e = deferred;
  deferred = null;
  emit();
  await e.prompt();
  return (await e.userChoice).outcome === "accepted";
}

const LATER = "fanous:install-later";
export const laterUntil = () => Number(localStorage.getItem(LATER) ?? 0);
export function installLater() {
  localStorage.setItem(LATER, String(Date.now() + 14 * 864e5));
  emit();
}
const hidden = () => laterUntil() > Date.now();
export const useInstallHidden = () => useSyncExternalStore(sub, hidden);

export const useOnline = () =>
  useSyncExternalStore(sub, () => navigator.onLine);
