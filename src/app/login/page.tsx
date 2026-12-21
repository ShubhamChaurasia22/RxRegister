"use client";

import React, { useEffect, useMemo, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { sanitizeRedirectPath } from "@/lib/security";
import {
  type FieldErrors,
  validateLoginForm,
  validateSignupForm,
} from "@/lib/validation";
import {
  EMAIL_LIMIT_MAX,
  type EmailQuotaState,
  formatResetCountdown,
  isRateLimitError,
  markEmailQuotaExhausted,
  readEmailQuota,
  recordEmailAttempt,
} from "@/lib/auth-rate-limit";
import { RxRegisterLogo } from "@/components/icons/BespokePharmacyIcons";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { FieldError, inputErrorClass } from "@/components/ui/FieldError";
import { SMOOTH_EASE } from "@/components/MotionPrimitives";

const UP_DISTRICTS = [
  "Lucknow",
  "Kanpur Nagar",
  "Noida (GB Nagar)",
  "Ghaziabad",
  "Varanasi",
  "Prayagraj",
  "Agra",
  "Meerut",
  "Gorakhpur",
  "Bareilly",
  "Aligarh",
  "Other UP District",
];

function evaluatePasswordStrength(pw: string) {
  const checks = {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    number: /[0-9]/.test(pw),
    symbol: /[^A-Za-z0-9]/.test(pw),
  };
  const score = Object.values(checks).filter(Boolean).length;
  const label =
    score <= 1 ? "Weak" : score === 2 ? "Fair" : score === 3 ? "Strong" : "Very strong";
  const barColor =
    score <= 1
      ? "bg-[#5d2a1a]"
      : score === 2
      ? "bg-[#979799]"
      : "bg-[#17191c]";
  return { checks, score, label, barColor };
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const nextPath = params.get("next") || "/dashboard";
  const reason = params.get("reason");
  const initialMode = params.get("mode") === "signup" ? "signup" : "signin";

  const [mode, setMode] = useState<"signin" | "signup">(initialMode);
  const [fullName, setFullName] = useState("");
  const [legalName, setLegalName] = useState("");
  const [businessType, setBusinessType] = useState<"retail" | "hospital" | "chain">("retail");
  const [district, setDistrict] = useState("Lucknow");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberTerminal, setRememberTerminal] = useState(true);
  const [dpdpConsent, setDpdpConsent] = useState(false);
  const [previewType, setPreviewType] = useState<"retail" | "hospital">("retail");

  const [loading, setLoading] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [fieldInfo, setFieldInfo] = useState<FieldErrors>({});
  const [quota, setQuota] = useState<EmailQuotaState>(() => ({ used: 0, resetAt: Date.now() }));
  const [nowMs, setNowMs] = useState(() => Date.now());

  const clearFieldFeedback = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setFieldInfo((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  useEffect(() => {
    setQuota(readEmailQuota());
    const id = window.setInterval(() => {
      const t = Date.now();
      setNowMs(t);
      setQuota(readEmailQuota(t));
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const remainingEmails = Math.max(0, EMAIL_LIMIT_MAX - quota.used);

  const clearFieldError = clearFieldFeedback;

  const configured = isSupabaseConfigured();
  const pwStrength = useMemo(() => evaluatePasswordStrength(password), [password]);

  const handleForgotPassword = async () => {
    setError(null);
    setMessage(null);
    clearFieldFeedback("email");
    if (!email.trim()) {
      setFieldErrors((prev) => ({
        ...prev,
        email: "Enter your email address first, then click Forgot password.",
      }));
      return;
    }
    if (!configured) {
      setError("Supabase environment variables are missing in .env.");
      return;
    }
    if (remainingEmails === 0) {
      setFieldErrors((prev) => ({
        ...prev,
        email: `Email limit reached (0 of ${EMAIL_LIMIT_MAX} left). Resets in ${formatResetCountdown(quota.resetAt, nowMs)}.`,
      }));
      return;
    }
    setResetBusy(true);
    try {
      const supabase = createClient();
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
        email.trim()
      );
      if (resetErr) throw resetErr;
      const updated = recordEmailAttempt();
      setQuota(updated);
      const left = Math.max(0, EMAIL_LIMIT_MAX - updated.used);
      setFieldInfo((prev) => ({
        ...prev,
        email: `Reset link requested (${left} of ${EMAIL_LIMIT_MAX} left). Resets in ${formatResetCountdown(updated.resetAt)}.`,
      }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not send reset email.";
      if (isRateLimitError(msg)) {
        const exhausted = markEmailQuotaExhausted();
        setQuota(exhausted);
        setFieldErrors((prev) => ({
          ...prev,
          email: `Email limit reached (0 of ${EMAIL_LIMIT_MAX} left). Resets in ${formatResetCountdown(exhausted.resetAt)}.`,
        }));
      } else {
        setFieldErrors((prev) => ({ ...prev, email: msg }));
      }
    } finally {
      setResetBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setFieldInfo({});

    const validationErrors =
      mode === "signin"
        ? validateLoginForm({ email, password })
        : validateSignupForm({
            fullName,
            legalName,
            mobile,
            email,
            password,
            passwordScore: pwStrength.score,
            dpdpConsent,
          });

    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    if (!configured) {
      setError("Supabase environment variables are missing in .env.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      if (mode === "signin") {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) throw signInErr;
        router.push(sanitizeRedirectPath(nextPath));
        router.refresh();
      } else {
        if (remainingEmails === 0) {
          setFieldErrors((prev) => ({
            ...prev,
            email: `Email limit reached (0 of ${EMAIL_LIMIT_MAX} left). Resets in ${formatResetCountdown(quota.resetAt, nowMs)}.`,
          }));
          setLoading(false);
          return;
        }
        const { error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              pharmacy_legal_name: legalName.trim(),
              business_type: businessType,
              up_district: district,
              mobile: `+91${mobile.trim()}`,
              dpdp_consent_at: new Date().toISOString(),
            },
          },
        });
        if (signUpErr) throw signUpErr;
        const updated = recordEmailAttempt();
        setQuota(updated);
        const left = Math.max(0, EMAIL_LIMIT_MAX - updated.used);
        setFieldInfo({
          email: `Account created (${left} of ${EMAIL_LIMIT_MAX} email requests left). Verify your inbox if enabled, then sign in.`,
        });
        setMode("signin");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Authentication failed.";
      const lower = msg.toLowerCase();
      if (isRateLimitError(msg)) {
        const exhausted = markEmailQuotaExhausted();
        setQuota(exhausted);
        setFieldErrors((prev) => ({
          ...prev,
          email: `Email rate limit reached (0 of ${EMAIL_LIMIT_MAX} left). Resets in ${formatResetCountdown(exhausted.resetAt)}.`,
        }));
      } else if (lower.includes("invalid login credentials")) {
        setFieldErrors((prev) => ({
          ...prev,
          password: "Incorrect email or password. Double-check and try again.",
        }));
      } else if (lower.includes("invalid") && lower.includes("email")) {
        setFieldErrors((prev) => ({
          ...prev,
          email: "Rejected by auth server. Use a real inbox or Gmail +alias (e.g. yourname+test1@gmail.com).",
        }));
      } else if (lower.includes("already registered") || lower.includes("already exists")) {
        setFieldErrors((prev) => ({
          ...prev,
          email: "An account with this email already exists. Switch to Sign in.",
        }));
      } else if (lower.includes("password")) {
        setFieldErrors((prev) => ({ ...prev, password: msg }));
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-white text-[#17191c] flex flex-col lg:grid lg:grid-cols-[0.44fr_0.56fr]">
      {/* Left 44% on desktop, below form on mobile */}
      <aside className="order-2 lg:order-1 flex flex-col justify-between gap-10 bg-[#fafafb] border-t lg:border-t-0 lg:border-r border-[#ececec] px-6 py-8 sm:px-10 lg:px-12 lg:py-10">
        <div className="space-y-10">
          <div className="space-y-4 max-w-md">
            <p className="font-mono-num text-[12px] text-[#979799]">
              UP FSDA Circular FSDA/OC/2026-27/3208
            </p>
            <h1 className="font-serif-editorial text-[34px] sm:text-[44px] leading-[1.1] tracking-[-0.02em] text-[#17191c]">
              Your counter QR, <em className="italic">ready in minutes</em>.
            </h1>
            <p className="text-[15.5px] leading-[1.55] text-[#777b86]">
              Publish your Form 20/21 drug licence, registered pharmacist, and weekly stock without changing Marg, Busy, or Tally.
            </p>
          </div>

          <ul className="space-y-3.5 text-[14.5px] text-[#17191c]">
            {[
              "Free to start for a single pharmacy counter",
              "Retail purchase rates (PTR) stay completely hidden",
              "No credit card required · Cancel or export anytime",
            ].map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <span className="mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#17191c] text-white">
                  <Check className="w-2.5 h-2.5" strokeWidth={2.5} />
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>

          {/* Clean Live Preview Card */}
          <div className="steep-artifact p-5 space-y-4 max-w-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] text-[#979799]">What customers see</span>
              <div className="inline-flex rounded-full bg-[#f2f2f3] p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setPreviewType("retail")}
                  className={`rounded-full px-2.5 py-0.5 transition-colors ${
                    previewType === "retail"
                      ? "bg-white text-[#17191c] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                      : "text-[#777b86]"
                  }`}
                >
                  Retail
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewType("hospital")}
                  className={`rounded-full px-2.5 py-0.5 transition-colors ${
                    previewType === "hospital"
                      ? "bg-white text-[#17191c] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                      : "text-[#777b86]"
                  }`}
                >
                  Hospital
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-[15px] font-medium text-[#17191c]">
                {previewType === "hospital"
                  ? "Swaroop Care Hospital"
                  : "Aminabad Medicos"}
              </div>
              <div className="font-mono-num text-[12px] text-[#777b86]">
                {previewType === "hospital"
                  ? "UP-KN-20-DEMO01 · Net PTR visible"
                  : "UP-LU-20-DEMO02 · Rates hidden"}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#f2f2f3] text-[12px]">
              <span className="text-[#777b86]">
                {previewType === "hospital"
                  ? "4 categories · Incl. GST"
                  : "Licences & stock status only"}
              </span>
              <Link href="/demo" className="text-[#17191c] underline underline-offset-4">
                Watch demo →
              </Link>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#ececec] pt-5 text-[12px] text-[#777b86]">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#17191c]" />
            Private pharmacy vault
          </span>
          <span>DPDP Act 2023 aligned</span>
          <span>Self-declared until reviewed</span>
        </div>
      </aside>

      {/* Right 56% on desktop, FIRST above the fold on mobile */}
      <main className="order-1 lg:order-2 flex items-center justify-center px-5 py-8 sm:py-10 sm:px-10 lg:px-14 bg-white">
        <div className="w-full max-w-[480px] space-y-6">
          {/* Compact mobile-only brand header so form stays above the fold */}
          <div className="flex lg:hidden items-center justify-between gap-3 pb-2 border-b border-[#f2f2f3]">
            <Link href="/" className="inline-flex items-center gap-2 text-[#17191c]">
              <RxRegisterLogo className="w-7 h-7" />
              <span className="text-[15px] font-medium">RxRegister UP</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-[13px] text-[#777b86] hover:text-[#17191c]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Home
            </Link>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif-editorial text-[34px] sm:text-[40px] leading-[1.12] tracking-[-0.015em] text-[#17191c]">
              {mode === "signin" ? "Welcome back" : "Create your account"}
            </h2>
            <p className="text-[15px] text-[#777b86]">
              {mode === "signin"
                ? "Sign in to update stock, pharmacist shifts, or download your QR standee."
                : "Set up your pharmacy account in under two minutes."}
            </p>
          </div>

          {/* Segmented Mode Switcher */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 rounded-full bg-[#f2f2f3] p-1"
          >
            {(
              [
                { id: "signin", label: "Sign in" },
                { id: "signup", label: "Create account" },
              ] as const
            ).map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setMode(item.id);
                    setError(null);
                    setMessage(null);
                    setFieldErrors({});
                    setFieldInfo({});
                  }}
                  className={`relative z-10 rounded-full py-2.5 text-[14px] transition-colors ${
                    active ? "text-[#17191c] font-medium" : "text-[#777b86] hover:text-[#17191c]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="auth-mode-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                    />
                  )}
                  {item.label}
                </button>
              );
            })}
          </div>

          {reason === "missing-config" && (
            <div className="rounded-[14px] bg-[#fbe1d1] px-4 py-3 text-[13px] text-[#5d2a1a]">
              Add your Supabase URL and keys to <code className="font-mono-num">.env</code> to connect live authentication.
            </div>
          )}

          {reason === "workos-callback" && (
            <div className="rounded-[14px] bg-[#fbe1d1] px-4 py-3 text-[13px] text-[#5d2a1a]" role="alert">
              <div className="font-medium">WorkOS sign-in could not finish.</div>
              {params.get("detail") && (
                <div className="mt-1 font-mono-num text-[11.5px] opacity-90">
                  {params.get("detail")}
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="rounded-[14px] bg-[#fbe1d1] px-4 py-3 text-[13px] text-[#5d2a1a]" role="alert">
              {error}
            </div>
          )}

          {message && (
            <div className="rounded-[14px] bg-[#f2f2f3] px-4 py-3 text-[13px] text-[#17191c]">
              {message}
            </div>
          )}

          {/* WorkOS AuthKit quick sign-in / sign-up (bypasses Supabase SMTP limit) */}
          <div className="space-y-3">
            <a
              href="/sign-in"
              className="btn-secondary w-full min-h-[46px] text-[14.5px] font-medium"
            >
              Continue with WorkOS AuthKit
            </a>
            <div className="flex items-center gap-3 text-[12px] text-[#979799]">
              <span className="h-px flex-1 bg-[#ececec]" />
              <span>or continue with email</span>
              <span className="h-px flex-1 bg-[#ececec]" />
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.form
              key={mode}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: SMOOTH_EASE }}
              onSubmit={handleSubmit}
              noValidate
              className="space-y-4"
            >
              {mode === "signup" && (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5 text-[13px] text-[#777b86]">
                      <label htmlFor="owner-full-name" className="block">Your full name *</label>
                      <input
                        id="owner-full-name"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          clearFieldError("fullName");
                        }}
                        aria-invalid={Boolean(fieldErrors.fullName)}
                        placeholder="e.g. Rajesh Gupta"
                        className={`saas-input ${inputErrorClass(Boolean(fieldErrors.fullName))}`}
                      />
                      <FieldError message={fieldErrors.fullName} />
                    </div>
                    <div className="space-y-1.5 text-[13px] text-[#777b86]">
                      <label htmlFor="legal-name" className="block">Pharmacy name *</label>
                      <input
                        id="legal-name"
                        value={legalName}
                        onChange={(e) => {
                          setLegalName(e.target.value);
                          clearFieldError("legalName");
                        }}
                        aria-invalid={Boolean(fieldErrors.legalName)}
                        placeholder="e.g. Aminabad Medicos"
                        className={`saas-input ${inputErrorClass(Boolean(fieldErrors.legalName))}`}
                      />
                      <FieldError message={fieldErrors.legalName} />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5 text-[13px] text-[#777b86]">
                      <label htmlFor="business-type" className="block">Pharmacy type *</label>
                      <CustomSelect
                        id="business-type"
                        value={businessType}
                        onChange={(val) => setBusinessType(val as "retail" | "hospital" | "chain")}
                        options={[
                          { value: "retail", label: "Retail Medical Store" },
                          { value: "hospital", label: "Hospital / In-Patient" },
                          { value: "chain", label: "Multi-Branch Chain" },
                        ]}
                      />
                    </div>
                    <div className="space-y-1.5 text-[13px] text-[#777b86]">
                      <label htmlFor="up-district" className="block">UP District *</label>
                      <CustomSelect
                        id="up-district"
                        value={district}
                        onChange={setDistrict}
                        options={UP_DISTRICTS.map((d) => ({ value: d, label: d }))}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 text-[13px] text-[#777b86]">
                    <label htmlFor="indian-mobile" className="block">Mobile number *</label>
                    <div className="flex">
                      <span className={`inline-flex items-center rounded-l-[16px] border border-r-0 bg-[#fafafb] px-3.5 text-[14px] font-mono-num text-[#777b86] ${fieldErrors.mobile ? "border-[#5d2a1a]" : "border-[#ececec]"}`}>
                        +91
                      </span>
                      <input
                        id="indian-mobile"
                        inputMode="numeric"
                        maxLength={10}
                        value={mobile}
                        onChange={(e) => {
                          setMobile(e.target.value.replace(/[^0-9]/g, ""));
                          clearFieldError("mobile");
                        }}
                        aria-invalid={Boolean(fieldErrors.mobile)}
                        placeholder="9876543210"
                        className={`saas-input rounded-l-none font-mono-num ${inputErrorClass(Boolean(fieldErrors.mobile))}`}
                      />
                    </div>
                    <FieldError message={fieldErrors.mobile} />
                  </div>
                </>
              )}

              <div className="space-y-1.5 text-[13px] text-[#777b86]">
                <label htmlFor="auth-email" className="block">Email address *</label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError("email");
                  }}
                  aria-invalid={Boolean(fieldErrors.email)}
                  autoComplete="email"
                  placeholder="name@pharmacy.in"
                  className={`saas-input ${inputErrorClass(Boolean(fieldErrors.email))}`}
                />
                <FieldError message={fieldErrors.email} />
                {fieldInfo.email && !fieldErrors.email && (
                  <p className="mt-1 text-[12px] text-[#17191c]">{fieldInfo.email}</p>
                )}
                {(mode === "signup" || quota.used > 0) && !fieldErrors.email && !fieldInfo.email && (
                  <p className="mt-1 text-[11.5px] text-[#979799]">
                    {remainingEmails} of {EMAIL_LIMIT_MAX} verification emails left this hour
                    {quota.used > 0 ? ` · resets in ${formatResetCountdown(quota.resetAt, nowMs)}` : ""}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="auth-password" className="block text-[13px] text-[#777b86]">
                  Password *
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearFieldError("password");
                    }}
                    aria-invalid={Boolean(fieldErrors.password)}
                    autoComplete={mode === "signin" ? "current-password" : "new-password"}
                    placeholder={mode === "signup" ? "Minimum 8 characters" : "Enter your password"}
                    className={`saas-input pr-11 ${inputErrorClass(Boolean(fieldErrors.password))}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full text-[#777b86] hover:bg-[#f2f2f3]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <FieldError message={fieldErrors.password} />

                {mode === "signup" && password.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between text-[11.5px]">
                      <span className="text-[#979799]">Password strength</span>
                      <span className="font-medium text-[#17191c]">{pwStrength.label}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((step) => (
                        <span
                          key={step}
                          className={`h-1 rounded-full transition-colors ${
                            pwStrength.score >= step ? pwStrength.barColor : "bg-[#ececec]"
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-[#979799]">
                      {[
                        ["8+ chars", pwStrength.checks.length],
                        ["Uppercase", pwStrength.checks.upper],
                        ["Number", pwStrength.checks.number],
                        ["Symbol", pwStrength.checks.symbol],
                      ].map(([lbl, ok]) => (
                        <span
                          key={lbl as string}
                          className={`inline-flex items-center gap-1 ${ok ? "text-[#17191c] font-medium" : ""}`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          {lbl}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {mode === "signin" ? (
                <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] pt-1">
                  <label className="inline-flex items-center gap-2 text-[#777b86]">
                    <input
                      type="checkbox"
                      checked={rememberTerminal}
                      onChange={(e) => setRememberTerminal(e.target.checked)}
                      className="rounded accent-[#17191c]"
                    />
                    Remember this browser
                  </label>
                  <button
                    type="button"
                    disabled={resetBusy}
                    onClick={handleForgotPassword}
                    className="text-[#17191c] hover:underline disabled:opacity-50"
                  >
                    {resetBusy ? "Sending…" : "Forgot password?"}
                  </button>
                </div>
              ) : (
                <div>
                  <label className={`flex items-start gap-2.5 rounded-[14px] border p-3.5 text-[12.5px] text-[#777b86] leading-relaxed ${fieldErrors.dpdpConsent ? "border-[#5d2a1a] bg-[#fbe1d1]/20" : "border-[#ececec] bg-[#fafafb]"}`}>
                    <input
                      type="checkbox"
                      checked={dpdpConsent}
                      onChange={(e) => {
                        setDpdpConsent(e.target.checked);
                        clearFieldError("dpdpConsent");
                      }}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#17191c]"
                    />
                    <span>
                      I agree to the{" "}
                      <Link href="/terms" className="text-[#17191c] underline underline-offset-2 font-medium">
                        Terms of Service
                      </Link>{" "}
                      and{" "}
                      <Link href="/privacy" className="text-[#17191c] underline underline-offset-2 font-medium">
                        Privacy Policy
                      </Link>{" "}
                      under India&apos;s DPDP Act, 2023. Listings stay marked Self-Declared until reviewed.
                    </span>
                  </label>
                  <FieldError message={fieldErrors.dpdpConsent} />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full min-h-[48px] text-[15px] mt-1"
              >
                {loading
                  ? "Please wait…"
                  : mode === "signin"
                  ? "Sign in"
                  : "Create free account"}
              </button>
            </motion.form>
          </AnimatePresence>

          <p className="text-center text-[13px] text-[#777b86]">
            Want to see it first?{" "}
            <Link href="/demo" className="text-[#17191c] underline underline-offset-4">
              Watch the 30-second walkthrough →
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-[#777b86]">Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}
