// عنوان الصفحة ووصفها في المتصفح وجوجل (من نصوص "seo")
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useSiteBlock } from "../api/queries";

export function useSeo() {
  const seo = useSiteBlock("seo").data;
  const { pathname } = useLocation();
  useEffect(() => {
    if (!seo) return;
    // أطول بداية مطابقة: /fun/songs قبل /fun
    const key = Object.keys(seo.pages)
      .filter((p) => pathname === p || pathname.startsWith(p + "/"))
      .sort((a, b) => b.length - a.length)[0];
    const page = key ? seo.pages[key] : undefined;
    document.title = page?.title ? page.title + seo.suffix : seo.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", page?.description ?? seo.description);
  }, [seo, pathname]);
}
