// حاجات عامة للموقع كله: عنوان الصفحة ووصفها، وشريط "مفيش نت"
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m as motion } from "motion/react";
import { useSiteBlock } from "../../api/queries";
import { useOnline } from "../../lib/pwa";

export function OfflineBar() {
  const b = useSiteBlock("pwa").data;
  const online = useOnline();
  const was = useRef(online);
  const [back, setBack] = useState(false);
  useEffect(() => {
    if (online && !was.current) {
      setBack(true);
      const t = setTimeout(() => setBack(false), 2500);
      was.current = online;
      return () => clearTimeout(t);
    }
    was.current = online;
  }, [online]);
  const text = !online ? b?.offline : back ? b?.online : null;
  return (
    <AnimatePresence>
      {text && (
        <motion.div
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -60, opacity: 0 }}
          role="status"
          data-offline={online ? "back" : "off"}
          className={`fixed inset-x-3 top-3 z-[60] mx-auto w-fit max-w-full rounded-full px-5 py-2 text-center font-extrabold shadow-lg ${online ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"}`}
        >
          {text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
