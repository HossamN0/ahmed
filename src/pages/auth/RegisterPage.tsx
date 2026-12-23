import { usePendingRef, useReferralInfo } from "../../lib/referral";
import { fill } from "../../lib/children";
import { useState, type FormEvent } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { m as motion } from "motion/react";
import { useSiteBlock } from "../../api/queries";
import { Async } from "../../components/QueryState";
import {
  AuthShell,
  Check,
  Field,
  FormAlert,
  GoldButton,
  GoldLink,
  SocialButtons,
} from "../../components/auth/AuthUI";
import {
  authMessage,
  EMAIL_RE,
  normalizePhone,
  passwordProblem,
  PHONE_RE,
  register,
  safeNext,
  useAccount,
  withNext,
} from "../../lib/auth";

const empty = {
  parentName: "",
  org: "",
  email: "",
  phone: "",
  password: "",
  confirm: "",
};

export default function RegisterPage() {
  const block = useSiteBlock("auth");
  const school = useSiteBlock("school").data;
  const [type, setType] = useState<"parent" | "nursery">(() =>
    new URLSearchParams(location.search).get("type") === "nursery"
      ? "nursery"
      : "parent",
  );
  const { account } = useAccount();
  const next = safeNext(useLocation().search);
  const [f, setF] = useState(empty);
  const [agree, setAgree] = useState(false);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  if (account && !sentTo) return <Navigate to={next} replace />;

  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) =>
    setF((s) => ({ ...s, [k]: e.target.value }));
  const phone = normalizePhone(f.phone);
  const errs = {
    org:
      type === "nursery" && !f.org.trim()
        ? "اكتب اسم الحضانة"
        : f.org.trim().length > 80
          ? "الاسم طويل أوي"
          : null,
    parentName: !f.parentName.trim()
      ? type === "nursery"
        ? "اكتب اسم المسؤول"
        : "اكتب اسم ولي الأمر"
      : f.parentName.trim().length > 80
        ? "الاسم طويل أوي"
        : null,
    email: !EMAIL_RE.test(f.email.trim()) ? "اكتب إيميل صحيح" : null,
    phone: phone && !PHONE_RE.test(phone) ? "رقم الجوال مش صحيح" : null,
    password: passwordProblem(f.password),
    confirm: f.confirm !== f.password ? "كلمتين المرور مش زي بعض" : null,
    agree: !agree ? "لازم توافق على الشروط علشان تكمل" : null,
  };
  const show = (k: keyof typeof errs) => (tried ? errs[k] : null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    setError(null);
    if (Object.values(errs).some(Boolean)) return;
    setBusy(true);
    const { error: err, needsConfirm } = await register({
      parentName: f.parentName,
      email: f.email,
      phone,
      password: f.password,
      next: type === "nursery" && next === "/" ? "/school" : next,
      nursery: type === "nursery" ? f.org : null,
    });
    setBusy(false);
    if (err) return setError(authMessage(err));
    if (needsConfirm) setSentTo(f.email.trim());
  };

  return (
    <Async {...block}>
      {(b) => (
        <AuthShell
          title={b.register.title}
          subtitle={b.register.subtitle}
          badges={b.badges}
        >
          <GiftNote />
          {sentTo ? (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              role="status"
              className="py-4 text-center"
            >
              <motion.div
                animate={{ y: [0, -10, 0], rotate: [-8, 8, -8] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-7xl"
              >
                💌
              </motion.div>
              <h2 className="text-glow mt-3 text-3xl font-extrabold">
                بعتنا لك رسالة!
              </h2>
              <p className="mt-2 text-lg text-gold-100">
                افتح الإيميل اللي وصل على <b dir="ltr">{sentTo}</b> ودوس على
                زرار التأكيد علشان حسابك يشتغل.
              </p>
              <p className="mt-2 text-sm text-lilac">
                مش لاقيها؟ بُص في الـ Spam.
              </p>
            </motion.div>
          ) : (
            <>
              <form onSubmit={submit} noValidate className="space-y-4">
                {error && <FormAlert>{error}</FormAlert>}
                {school && (
                  <fieldset>
                    <legend className="mb-2 font-bold text-gold-200">
                      {school.reg_type}
                    </legend>
                    <div
                      className="grid grid-cols-2 gap-3"
                      role="radiogroup"
                      aria-label={school.reg_type}
                    >
                      {(["parent", "nursery"] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          role="radio"
                          aria-checked={type === t}
                          onClick={() => setType(t)}
                          className={`rounded-2xl p-3 text-center transition hover:scale-[1.02] ${type === t ? "bg-gold-300 text-night-900 shadow-[0_0_24px_rgb(255_201_40/.45)]" : "border-2 border-gold-400/50 text-gold-200"}`}
                        >
                          <span className="block text-3xl">
                            {t === "parent" ? "👨‍👩‍👧" : "🏫"}
                          </span>
                          <span className="block text-lg font-extrabold">
                            {t === "parent"
                              ? school.reg_parent
                              : school.reg_nursery}
                          </span>
                          <span className="block text-xs opacity-80">
                            {t === "parent"
                              ? school.reg_parent_hint
                              : school.reg_nursery_hint}
                          </span>
                        </button>
                      ))}
                    </div>
                  </fieldset>
                )}
                {type === "nursery" && school && (
                  <Field
                    label={school.reg_org}
                    icon="🏫"
                    color="from-rose-300 to-pink-700"
                    autoComplete="organization"
                    maxLength={80}
                    value={f.org}
                    onChange={set("org")}
                    error={show("org")}
                  />
                )}
                <Field
                  label={
                    type === "nursery" && school
                      ? school.reg_admin
                      : "اسم ولي الأمر"
                  }
                  icon="👤"
                  color="from-sky-400 to-blue-700"
                  autoComplete="name"
                  maxLength={80}
                  value={f.parentName}
                  onChange={set("parentName")}
                  error={show("parentName")}
                />
                <Field
                  label="البريد الإلكتروني"
                  icon="✉️"
                  color="from-fuchsia-400 to-violet-700"
                  type="email"
                  autoComplete="email"
                  dir="auto"
                  value={f.email}
                  onChange={set("email")}
                  error={show("email")}
                />
                <Field
                  label="رقم الجوال (اختياري)"
                  icon="📱"
                  color="from-green-400 to-emerald-700"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  dir="auto"
                  value={f.phone}
                  onChange={set("phone")}
                  error={show("phone")}
                />
                <Field
                  label="كلمة المرور"
                  icon="🔒"
                  color="from-amber-300 to-orange-600"
                  type="password"
                  autoComplete="new-password"
                  value={f.password}
                  onChange={set("password")}
                  error={show("password")}
                />
                <Field
                  label="تأكيد كلمة المرور"
                  icon="🔐"
                  color="from-teal-300 to-teal-700"
                  type="password"
                  autoComplete="new-password"
                  value={f.confirm}
                  onChange={set("confirm")}
                  error={show("confirm")}
                />
                <GoldButton busy={busy}>إنشاء الحساب</GoldButton>
              </form>
              <SocialButtons onError={setError} next={next} />
              <div className="mt-5 flex justify-center">
                <Check checked={agree} onChange={setAgree}>
                  أوافق على <GoldLink to="/terms">الشروط</GoldLink> و
                  <GoldLink to="/privacy">سياسة الخصوصية</GoldLink>
                </Check>
              </div>
              {show("agree") && (
                <p className="mt-1 text-center text-sm font-bold text-rose-300">
                  {show("agree")}
                </p>
              )}
            </>
          )}
          <p className="mt-6 text-center text-lg font-bold">
            لديك حساب بالفعل؟{" "}
            <GoldLink to={withNext("/login", next)}>سجّل الدخول</GoldLink>
          </p>
        </AuthShell>
      )}
    </Async>
  );
}

// لو جاي من لينك دعوة: نفكّره بالهدية
function GiftNote() {
  const code = usePendingRef();
  const info = useReferralInfo(code ?? undefined).data;
  const inv = useSiteBlock("invite").data;
  if (!info?.valid || !inv) return null;
  return (
    <motion.p
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      data-gift
      className="mb-4 rounded-2xl bg-gradient-to-l from-gold-300 to-amber-500 px-4 py-2 text-center font-extrabold text-night-950"
    >
      {fill(inv.banner, { days: info.friend_days.toLocaleString("ar-EG") })}
    </motion.p>
  );
}
