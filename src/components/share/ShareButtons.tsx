// مشاركة على واتساب + مشاركة الجهاز (أو نسخ اللينك لو الجهاز مش بيدعمها)
import { useState } from "react";
import { m as motion } from "motion/react";
import { useSiteBlock } from "../../api/queries";
import { useAccount } from "../../lib/auth";
import { useMyReferral, waUrl, withRef } from "../../lib/referral";

function WaIcon() {
  return (
    <svg
      viewBox="0 0 32 32"
      width="22"
      height="22"
      aria-hidden
      fill="currentColor"
    >
      <path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.6.7.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.3.2-1.5l-.6-.3z" />
    </svg>
  );
}

// text فيه {link} — بنحط مكانه اللينك (ومعاه كود الدعوة لو ولي أمر مسجّل)
export default function ShareButtons({
  text,
  path,
  className = "",
  waLabel,
}: {
  text: string;
  path: string;
  className?: string;
  waLabel?: string;
}) {
  const b = useSiteBlock("share").data;
  const { account } = useAccount();
  const ref = useMyReferral(account?.id).data;
  const [copied, setCopied] = useState(false);
  if (!b) return null;
  const link = withRef(path, ref?.enabled ? ref.code : null);
  const msg = text.includes("{link}")
    ? text.replace("{link}", link)
    : `${text} ${link}`;
  const more = async () => {
    if (navigator.share) {
      await navigator.share({ text: msg }).catch(() => {});
      return;
    }
    await navigator.clipboard?.writeText(link).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-2 ${className}`}
      data-share
    >
      <motion.a
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        href={waUrl(msg)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2 font-extrabold text-white shadow-[0_6px_20px_rgb(37_211_102/.35)]"
      >
        <WaIcon /> {waLabel ?? b.wa}
      </motion.a>
      <button
        type="button"
        onClick={more}
        className="rounded-full border border-white/25 px-4 py-2 font-extrabold text-gold-100 transition hover:bg-white/10"
      >
        {copied ? b.copied : `🔗 ${b.more}`}
      </button>
    </div>
  );
}
