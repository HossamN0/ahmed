// كاش بسيط على جهاز الزائر للمحتوى العام بس (نصوص الصفحات، الأقسام، الخطط، الشروط)
// لما حد يرجع للموقع، الصفحة بتظهر فورًا من الكاش، وبعدين بتتحدّث من السيرفر في الخلفية.
// مفيش أي بيانات خاصة بالحساب أو الأطفال بتتخزن هنا.
import type { QueryClient } from "@tanstack/react-query";

const KEY = "fanous:cache:v1";
const PUBLIC = new Set(["block", "categories", "content", "plans", "legal"]);
const MAX_AGE = 7 * 24 * 3600_000;
const MAX_SIZE = 400_000;

type Saved = { k: unknown[]; d: unknown; t: number };

export function persistPublic(qc: QueryClient) {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]") as Saved[];
    // updatedAt قديم = الداتا "قديمة"، فـ react-query بيعرضها ويجيب الجديد على طول
    for (const s of saved)
      if (Date.now() - s.t < MAX_AGE)
        qc.setQueryData(s.k, s.d, { updatedAt: 0 });
  } catch {
    localStorage.removeItem(KEY);
  }
  let timer = 0;
  qc.getQueryCache().subscribe((e) => {
    if (
      e.type !== "updated" ||
      e.action.type !== "success" ||
      !PUBLIC.has(String(e.query.queryKey[0]))
    )
      return;
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      const rows: Saved[] = qc
        .getQueryCache()
        .getAll()
        .filter(
          (q) =>
            PUBLIC.has(String(q.queryKey[0])) &&
            q.state.status === "success" &&
            q.state.dataUpdatedAt > 0,
        )
        .map((q) => ({
          k: q.queryKey as unknown[],
          d: q.state.data,
          t: q.state.dataUpdatedAt,
        }));
      const text = JSON.stringify(rows);
      try {
        if (text.length < MAX_SIZE) localStorage.setItem(KEY, text);
      } catch {
        /* المساحة خلصت: مش مشكلة، الموقع بيشتغل عادي */
      }
    }, 1000);
  });
}
