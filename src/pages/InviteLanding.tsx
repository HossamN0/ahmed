// لينك الدعوة /i/:code — بنحفظ الكود ونعزم الزائر يسجّل
import { useEffect } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { m as motion } from "motion/react";
import { Async } from "../components/QueryState";
import FanousAvatar from "../components/rewards/FanousAvatar";
import { useSiteBlock } from "../api/queries";
import { useAccount } from "../lib/auth";
import { fill } from "../lib/children";
import { saveRefCode, useReferralInfo } from "../lib/referral";

export default function InviteLanding() {
  const { code = "" } = useParams();
  const block = useSiteBlock("invite");
  const info = useReferralInfo(code);
  const { account } = useAccount();
  useEffect(() => {
    if (info.data?.valid) saveRefCode(code);
  }, [info.data, code]);
  // اللي عنده حساب أصلًا مالوش هدية الدعوة
  if (account) return <Navigate to="/" replace />;
  const data =
    block.data && info.data ? { b: block.data, i: info.data } : undefined;
  return (
    <Async
      data={data}
      isLoading={block.isLoading || info.isLoading}
      error={block.error ?? info.error}
      refetch={() => info.refetch()}
    >
      {({ b, i }) => (
        <div
          className="mx-auto max-w-xl pt-10 text-center"
          data-invite={i.valid ? "valid" : "invalid"}
        >
          <div className="relative mx-auto h-52 w-52">
            <motion.span
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", delay: 0.4 }}
              className="absolute -right-2 top-2 text-6xl"
            >
              🎁
            </motion.span>
            <FanousAvatar wave className="h-full w-full" />
          </div>
          {i.valid ? (
            <>
              <h1 className="text-3d mt-2 text-4xl font-extrabold text-gold-200 sm:text-5xl">
                {b.landing_title}
              </h1>
              <p className="mt-3 text-xl font-bold">
                {fill(b.landing_body, {
                  days: i.friend_days.toLocaleString("ar-EG"),
                })}
              </p>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="mt-7 inline-block"
              >
                <Link
                  to="/register"
                  className="btn-gold inline-block rounded-full px-10 py-4 text-2xl font-extrabold shadow-[0_0_40px_rgb(255_201_40/.5)]"
                >
                  {b.landing_cta} ★
                </Link>
              </motion.div>
            </>
          ) : (
            <p className="mt-4 text-xl font-bold">{b.landing_invalid}</p>
          )}
          <p className="mt-5">
            <Link
              to="/parents"
              className="font-extrabold text-gold-200 underline"
            >
              {b.landing_more}
            </Link>
          </p>
        </div>
      )}
    </Async>
  );
}
