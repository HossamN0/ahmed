import { Link, useLocation } from "react-router-dom";
import { m as motion } from "motion/react";
import HeroTitle from "../components/fx/HeroTitle";
import Reveal from "../components/fx/Reveal";
import { fadeUp } from "../components/fx/fadeUp";
import { Async } from "../components/QueryState";
import { useLegal, useSiteBlock } from "../api/queries";
import PolicyTabs from "../components/PolicyTabs";
import type { LegalPage as Legal, SiteBlocks } from "../api/types";

// صفحة الشروط أو سياسة الخصوصية (المحتوى من جدول legal_pages)
export default function LegalPage() {
  const path = useLocation().pathname;
  const slug: Legal["slug"] = path.startsWith("/privacy")
    ? "privacy"
    : path.startsWith("/refund")
      ? "refund"
      : "terms";
  const page = useLegal(slug);
  const block = useSiteBlock("legal");
  const data =
    page.data && block.data
      ? { page: page.data, block: block.data }
      : page.data === null
        ? null
        : undefined;
  return (
    <>
      <div className="pt-6">
        <PolicyTabs />
      </div>
      <Async
        data={data}
        isLoading={page.isLoading || block.isLoading}
        error={page.error ?? block.error}
        refetch={() => (page.refetch(), block.refetch())}
      >
        {(d) => <LegalView {...d} />}
      </Async>
    </>
  );
}

function LegalView({
  page,
  block,
}: {
  page: Legal;
  block: SiteBlocks["legal"];
}) {
  const date = new Date(page.updatedOn).toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  return (
    <article className="mx-auto max-w-3xl pt-10 pb-6">
      <header className="text-center">
        <HeroTitle text={page.title} className="text-5xl sm:text-6xl" />
        <motion.p
          {...fadeUp(0.4)}
          className="mt-3 text-base font-bold text-gold-200"
        >
          {block.updated_label}: {date}
        </motion.p>
        <motion.p
          {...fadeUp(0.5)}
          className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-lilac sm:text-xl"
        >
          {page.intro}
        </motion.p>
      </header>

      <ol className="mt-10 space-y-4">
        {page.sections.map((s, i) => (
          <li key={s.title}>
            <Reveal
              delay={0.03 * i}
              className="glass-gold rounded-3xl p-5 sm:p-6"
            >
              <h2 className="flex items-center gap-3 text-xl font-extrabold sm:text-2xl">
                <span className="btn-gold grid h-9 w-9 shrink-0 place-items-center rounded-full text-base">
                  {(i + 1).toLocaleString("ar-EG")}
                </span>
                {s.title}
              </h2>
              <p className="mt-2 text-lg leading-loose text-white/90">
                {s.body}
              </p>
            </Reveal>
          </li>
        ))}
        {block.contact_email && (
          <li>
            <Reveal className="glass-gold rounded-3xl p-5 text-center sm:p-6">
              <h2 className="text-xl font-extrabold sm:text-2xl">
                {block.contact_title}
              </h2>
              <a
                href={`mailto:${block.contact_email}`}
                dir="ltr"
                className="mt-2 inline-block text-lg font-bold text-gold-300 underline"
              >
                {block.contact_email}
              </a>
            </Reveal>
          </li>
        )}
      </ol>

      <div className="mt-8 text-center">
        <Link
          to="/support"
          className="btn-gold inline-block rounded-full px-8 py-2.5 text-lg font-extrabold transition hover:scale-105 active:scale-95"
        >
          {block.back}
        </Link>
      </div>
    </article>
  );
}
