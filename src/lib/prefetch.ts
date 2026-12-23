import { lazy, type ComponentType } from "react";

const loaders: (() => Promise<unknown>)[] = [];
export function page<T extends ComponentType>(
  load: () => Promise<{ default: T }>,
) {
  loaders.push(load);
  return lazy(load);
}
// بعد ما الموقع يفتح والمتصفح يرتاح، بنجهّز باقي الصفحات في الخلفية
// فالتنقل بينها بيبقى فوري من غير شاشة تحميل.
// بنجيبهم ٤ ٤ في أوقات فراغ المتصفح علشان مايتقلش على الموبايلات الضعيفة،
// ومش بنجيبهم خالص لو المستخدم مفعّل توفير البيانات أو النت بطيء جدًا.
export function prefetchPages() {
  const c = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (c?.saveData || /2g/.test(c?.effectiveType ?? "")) return;
  const idle = (f: () => void) =>
    "requestIdleCallback" in window
      ? requestIdleCallback(f, { timeout: 4000 })
      : setTimeout(f, 300);
  const queue = [...loaders];
  const next = () =>
    idle(() => {
      const batch = queue.splice(0, 4);
      if (batch.length) Promise.allSettled(batch.map((l) => l())).then(next);
    });
  setTimeout(next, 1500);
}
