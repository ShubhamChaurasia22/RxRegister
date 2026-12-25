"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Info } from "lucide-react";
import { UP_DISTRICTS } from "@/lib/excel-mapper";
import { INDIAN_STATE_PROFILES, getStateProfile } from "@/lib/states";
import { normalizeSlug } from "@/lib/pricing";
import type { PharmacyType } from "@/lib/types";
import {
  IconDpdpVault,
  IconFormSeal,
  IconPharmacistShield,
  RxRegisterLogo,
} from "@/components/icons/BespokePharmacyIcons";
import { ShimmerButton } from "@/components/ui/ShimmerButton";
import { SignaturePad } from "@/components/SignaturePad";
import { SMOOTH_EASE } from "@/components/MotionPrimitives";

const STEPS = [
  { id: 1, title: "Premises & Store Mode" },
  { id: 2, title: "Form 20 & 21 Licenses" },
  { id: 3, title: "Pharmacist & Publish" },
];

function getCleanPreviewBase(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return "";
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  const [pharmacyType, setPharmacyType] = useState<PharmacyType>("retail");
  const [firmLegalName, setFirmLegalName] = useState("");
  const [displayNameEn, setDisplayNameEn] = useState("");
  const [displayNameHi, setDisplayNameHi] = useState("");
  const [slugInput, setSlugInput] = useState("");
  const [stateCode, setStateCode] = useState("UP");
  const [districtCode, setDistrictCode] = useState("UP-KN");
  const activeStateProfile = useMemo(() => getStateProfile(stateCode), [stateCode]);
  const [pincode, setPincode] = useState("");
  const [address, setAddress] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [enableWhatsapp, setEnableWhatsapp] = useState(true);
  const [hours, setHours] = useState("Mon-Sat: 09:00-22:00, Sun: 10:00-19:00");

  const [form20Number, setForm20Number] = useState("");
  const [form20Expiry, setForm20Expiry] = useState("2028-03-31");
  const [form21Number, setForm21Number] = useState("");
  const [form21Expiry, setForm21Expiry] = useState("2028-03-31");

  const [pharmacistName, setPharmacistName] = useState("");
  const [qualification, setQualification] = useState("D.Pharm");
  const [upspcRegNo, setUpspcRegNo] = useState("");
  const [upspcValidUpto, setUpspcValidUpto] = useState("2028-12-31");
  const [pharmacistMobile, setPharmacistMobile] = useState("");
  const [signatoryName, setSignatoryName] = useState("");
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewSlug = useMemo(
    () => normalizeSlug(slugInput),
    [slugInput]
  );

  const previewUrl = `${getCleanPreviewBase()}/${previewSlug || "your-branch-slug"}`;

  const validateStep = (targetStep: number): string | null => {
    if (targetStep === 2) {
      if (firmLegalName.trim().length < 2) return "Enter the legal firm name matching your drug license.";
      if (normalizeSlug(slugInput).length < 3) return "Enter a unique QR path slug (at least 3 letters/numbers, e.g. sharma-medical-kanpur).";
      if (address.trim().length < 5) return "Enter the complete licensed premises address.";
      if (!/^[0-9]{6}$/.test(pincode)) return "Enter a valid 6-digit UP PIN code.";
      if (contactPhone.replace(/\D/g, "").length < 10) return "Enter a valid 10-digit contact phone number.";
    }
    if (targetStep === 3) {
      if (form20Number.trim().length < 3) return "Enter your Form 20 drug license number.";
      if (!form20Expiry) return "Select your Form 20 validity date.";
    }
    return null;
  };

  const goNext = () => {
    const err = validateStep(step + 1);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setStep((s) => Math.min(3, s + 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      goNext();
      return;
    }
    if (pharmacistName.trim().length < 2) {
      setError("Enter the registered pharmacist's full name.");
      return;
    }
    if (upspcRegNo.trim().length < 3) {
      setError("Enter a valid UPSPC registration number.");
      return;
    }
    if (!upspcValidUpto) {
      setError("Select the pharmacist registration validity date.");
      return;
    }
    if (pharmacistMobile.replace(/\D/g, "").length < 10) {
      setError("Enter a valid 10-digit pharmacist mobile number.");
      return;
    }
    if (signatoryName.trim().length < 2) {
      setError("Enter the authorized signatory's full legal name.");
      return;
    }
    if (!signatureDataUrl) {
      setError("Draw your digital signature in the box before publishing.");
      return;
    }
    if (!consentAccepted) {
      setError("Accept the self-declaration checkbox before publishing.");
      return;
    }
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firm_legal_name: firmLegalName,
          display_name_en: displayNameEn || firmLegalName,
          display_name_hi: displayNameHi || null,
          pharmacy_type: pharmacyType,
          state_code: stateCode,
          slug: previewSlug,
          premises_address: address,
          district_code: districtCode,
          pincode,
          contact_phone: contactPhone,
          whatsapp_number: whatsappNumber || contactPhone,
          enable_whatsapp_inquiry: enableWhatsapp,
          operating_hours: hours,
          form_20_number: form20Number,
          form_20_expiry: form20Expiry,
          form_21_number: form21Number || null,
          form_21_expiry: form21Number ? form21Expiry : null,
          pharmacist_name: pharmacistName,
          pharmacist_qualification: qualification,
          upspc_reg_no: upspcRegNo,
          upspc_valid_upto: upspcValidUpto,
          pharmacist_mobile: pharmacistMobile,
          signatory_name: signatoryName,
          signature_data_url: signatureDataUrl,
          consent_accepted: consentAccepted,
        }),
      });

      const json = await res.json();
      if (res.status === 401) {
        router.push("/login?next=/onboarding");
        return;
      }
      if (!res.ok) {
        setError(json.error || "Could not register pharmacy. Check your details.");
        return;
      }

      router.push("/dashboard?created=1");
      router.refresh();
    } catch {
      setError("Network error while publishing pharmacy details.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#fafafb] text-[#17191c]">
      <header className="sticky top-0 z-30 border-b border-[#ececec]/85 bg-white/85 backdrop-blur-md px-4 h-16 flex items-center">
        <div className="mx-auto w-full max-w-4xl flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 font-display font-extrabold text-[#17191c]">
            <RxRegisterLogo className="w-8 h-8" />
            <span className="text-sm">
              RxRegister <span className="text-[#17191c]">UP</span>
            </span>
          </Link>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link href="/dashboard" className="text-[#17191c] hover:underline">
              Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:py-12 space-y-7">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#17191c]">
            Guided Pharmacy Onboarding
          </h1>
          <p className="text-sm text-[#777b86] max-w-[65ch]">
            Each licensed premises receives one isolated workspace and one permanent counter QR link.
          </p>
        </div>

        {/* 3-Step Progress Header */}
        <ol className="grid grid-cols-3 gap-2 sm:gap-4" aria-label="Onboarding progress">
          {STEPS.map((s) => {
            const done = step > s.id;
            const current = step === s.id;
            return (
              <li
                key={s.id}
                className={`rounded-2xl border p-3 sm:p-4 transition-all ${
                  current
                    ? "border-[#17191c] bg-white shadow-sm"
                    : done
                    ? "border-[#ececec] bg-[#f2f2f3]/70"
                    : "border-[#ececec] bg-[#f2f2f3]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      done
                        ? "bg-[#17191c] text-white"
                        : current
                        ? "bg-[#fbe1d1] text-[#17191c]"
                        : "bg-white border border-[#d8d9dd] text-[#777b86]"
                    }`}
                  >
                    {done ? <Check className="w-3.5 h-3.5" /> : s.id}
                  </span>
                  <span className="text-[11px] sm:text-xs font-bold text-[#17191c] leading-tight">
                    {s.title}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>

        {error && (
          <div role="alert" className="rounded-xl border border-[#e8bfa4] bg-[#fbe1d1] p-4 text-sm font-semibold text-[#5d2a1a]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.section
                key="step-1"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.24, ease: SMOOTH_EASE }}
                className="saas-card p-6 sm:p-8 space-y-6"
              >
                <div className="space-y-3">
                  <h2 className="font-display text-lg font-bold text-[#17191c]">
                    Step 1: Premises &amp; Store Mode
                  </h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label
                      className={`block rounded-xl border-2 p-4 transition-all ${
                        pharmacyType === "retail"
                          ? "border-[#17191c] bg-[#f2f2f3]/60"
                          : "border-[#ececec] bg-white hover:border-[#d8d9dd]"
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-sm text-[#17191c]">
                        <input
                          type="radio"
                          name="pharmacy_type"
                          checked={pharmacyType === "retail"}
                          onChange={() => setPharmacyType("retail")}
                          className="accent-[#17191c]"
                        />
                        Retail Chemist Mode
                      </div>
                      <p className="text-xs text-[#777b86] mt-1.5 leading-relaxed">
                        Masks PTR, PTC, and MRP columns server-side on your public QR page.
                      </p>
                    </label>
                    <label
                      className={`block rounded-xl border-2 p-4 transition-all ${
                        pharmacyType === "hospital"
                          ? "border-[#5d2a1a] bg-[#fbe1d1]/60"
                          : "border-[#ececec] bg-white hover:border-[#d8d9dd]"
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-sm text-[#17191c]">
                        <input
                          type="radio"
                          name="pharmacy_type"
                          checked={pharmacyType === "hospital"}
                          onChange={() => setPharmacyType("hospital")}
                          className="accent-[#5d2a1a]"
                        />
                        Hospital / In-Patient Mode
                      </div>
                      <p className="text-xs text-[#777b86] mt-1.5 leading-relaxed">
                        Publishes all four categories with Net Landed PTR (Incl. GST) and PTC.
                      </p>
                    </label>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label htmlFor="firm-legal" className="text-xs font-semibold text-[#292524]">
                      Legal Firm Name (exact match to license) *
                    </label>
                    <input
                      id="firm-legal"
                      required
                      value={firmLegalName}
                      onChange={(e) => setFirmLegalName(e.target.value)}
                      placeholder="Sharma Medical Store"
                      className="saas-input"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="display-en" className="text-xs font-semibold text-[#292524]">
                      Public Display Name (English)
                    </label>
                    <input
                      id="display-en"
                      value={displayNameEn}
                      onChange={(e) => setDisplayNameEn(e.target.value)}
                      placeholder="Defaults to legal firm name"
                      className="saas-input"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="display-hi" className="text-xs font-semibold text-[#292524]">
                      Display Name in Hindi (shown when toggled)
                    </label>
                    <input
                      id="display-hi"
                      value={displayNameHi}
                      onChange={(e) => setDisplayNameHi(e.target.value)}
                      placeholder="शर्मा मेडिकल स्टोर"
                      className="saas-input"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="branch-slug" className="text-xs font-semibold text-[#292524]">
                      Permanent QR Path Slug *
                    </label>
                    <input
                      id="branch-slug"
                      value={slugInput}
                      onChange={(e) => setSlugInput(e.target.value)}
                      placeholder="sharma-medical-kanpur"
                      className="saas-input font-mono-num"
                    />
                    <div className="text-[11px] font-mono-num text-[#777b86] break-all pt-0.5">
                      Preview: <span className="font-semibold text-[#17191c]">{previewUrl}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="address" className="text-xs font-semibold text-[#292524]">
                    Licensed Premises Address *
                  </label>
                  <input
                    id="address"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Shop 4, Birhana Road, Near Phool Bagh"
                    className="saas-input"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="space-y-1">
                    <label htmlFor="state" className="text-xs font-semibold text-[#292524]">
                      State / UT *
                    </label>
                    <select
                      id="state"
                      value={stateCode}
                      onChange={(e) => {
                        const nextState = e.target.value;
                        setStateCode(nextState);
                        if (nextState === "UP") {
                          setDistrictCode("UP-KN");
                        } else {
                          const profile = getStateProfile(nextState);
                          setDistrictCode(profile.districts?.[0] || nextState);
                        }
                      }}
                      className="saas-input"
                    >
                      {INDIAN_STATE_PROFILES.map((s) => (
                        <option key={s.state_code} value={s.state_code}>
                          {s.state_name} ({s.native_language_name})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="district" className="text-xs font-semibold text-[#292524]">
                      District *
                    </label>
                    <select id="district" value={districtCode} onChange={(e) => setDistrictCode(e.target.value)} className="saas-input">
                      {stateCode === "UP"
                        ? UP_DISTRICTS.map((d) => (
                            <option key={d.code} value={d.code}>
                              {d.name_en}
                            </option>
                          ))
                        : (activeStateProfile.districts ?? []).map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="pincode" className="text-xs font-semibold text-[#292524]">PIN Code *</label>
                    <input id="pincode" required maxLength={6} value={pincode} onChange={(e) => setPincode(e.target.value.replace(/[^0-9]/g, ""))} placeholder="208001" className="saas-input font-mono-num" />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="phone" className="text-xs font-semibold text-[#292524]">Private Contact Phone *</label>
                    <input id="phone" required value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="9876543210" className="saas-input font-mono-num" />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label htmlFor="hours" className="text-xs font-semibold text-[#292524]">Operating Hours *</label>
                    <input id="hours" required value={hours} onChange={(e) => setHours(e.target.value)} className="saas-input" />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="whatsapp" className="text-xs font-semibold text-[#292524]">WhatsApp Inquiry Number (optional)</label>
                    <input id="whatsapp" value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} placeholder="919876543210" className="saas-input font-mono-num" />
                    <label className="inline-flex items-center gap-2 text-xs text-[#777b86] mt-1">
                      <input type="checkbox" checked={enableWhatsapp} onChange={(e) => setEnableWhatsapp(e.target.checked)} className="accent-[#17191c]" />
                      Show WhatsApp inquiry button on public retail page
                    </label>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl bg-[#fafafb] border border-[#ececec] p-3 text-xs text-[#777b86]">
                  <IconDpdpVault className="w-4 h-4 text-[#17191c] mt-0.5 shrink-0" />
                  <span>Your contact phone is never published on the public QR endpoint. Only explicit WhatsApp inquiry numbers appear when enabled.</span>
                </div>
              </motion.section>
            )}

            {step === 2 && (
              <motion.section
                key="step-2"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.24, ease: SMOOTH_EASE }}
                className="saas-card p-6 sm:p-8 space-y-6"
              >
                <div className="flex items-center gap-3 border-b border-[#ececec] pb-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f2f2f3] text-[#17191c] ring-1 ring-inset ring-[#ececec]">
                    <IconFormSeal className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#17191c]">
                      Step 2: Form 20 &amp; Form 21 Drug Licenses
                    </h2>
                    <p className="text-xs text-[#777b86]">
                      Displayed on your public QR verification header and printable counter standee.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label htmlFor="form20" className="text-xs font-semibold text-[#292524]">
                      Form 20 License Number *
                    </label>
                    <input
                      id="form20"
                      required
                      value={form20Number}
                      onChange={(e) => setForm20Number(e.target.value)}
                      placeholder="UP-KN-20-12345"
                      className="saas-input font-mono-num"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="form20-exp" className="text-xs font-semibold text-[#292524]">
                      Form 20 Valid Upto *
                    </label>
                    <input
                      id="form20-exp"
                      type="date"
                      required
                      value={form20Expiry}
                      onChange={(e) => setForm20Expiry(e.target.value)}
                      className="saas-input font-mono-num"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="form21" className="text-xs font-semibold text-[#292524]">
                      Form 21 License Number (recommended)
                    </label>
                    <input
                      id="form21"
                      value={form21Number}
                      onChange={(e) => setForm21Number(e.target.value)}
                      placeholder="UP-KN-21-12345"
                      className="saas-input font-mono-num"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="form21-exp" className="text-xs font-semibold text-[#292524]">
                      Form 21 Valid Upto
                    </label>
                    <input
                      id="form21-exp"
                      type="date"
                      value={form21Expiry}
                      onChange={(e) => setForm21Expiry(e.target.value)}
                      className="saas-input font-mono-num"
                    />
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl bg-[#f2f2f3]/70 border border-[#ececec] p-3 text-xs text-[#17191c]">
                  <Info className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>
                    Why we ask: UP Drug Inspectors verify exact Form 20/21 numbers against the physical premises schedule. Renewal warnings automatically highlight expired licenses.
                  </span>
                </div>
              </motion.section>
            )}

            {step === 3 && (
              <motion.section
                key="step-3"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.24, ease: SMOOTH_EASE }}
                className="saas-card p-6 sm:p-8 space-y-6"
              >
                <div className="flex items-center gap-3 border-b border-[#ececec] pb-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f2f2f3] text-[#17191c] ring-1 ring-inset ring-[#ececec]">
                    <IconPharmacistShield className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#17191c]">
                      Step 3: Registered Pharmacist &amp; Publish
                    </h2>
                    <p className="text-xs text-[#777b86]">
                      UPSPC registration numbers are checked globally across UP to prevent duplicate listings.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label htmlFor="ph-name" className="text-xs font-semibold text-[#292524]">
                      Pharmacist Full Name *
                    </label>
                    <input
                      id="ph-name"
                      required
                      value={pharmacistName}
                      onChange={(e) => setPharmacistName(e.target.value)}
                      placeholder="Anil Kumar Mishra"
                      className="saas-input"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="ph-qual" className="text-xs font-semibold text-[#292524]">
                      Qualification *
                    </label>
                    <select id="ph-qual" value={qualification} onChange={(e) => setQualification(e.target.value)} className="saas-input">
                      <option value="D.Pharm">D.Pharm</option>
                      <option value="B.Pharm">B.Pharm</option>
                      <option value="Pharm.D">Pharm.D</option>
                      <option value="M.Pharm">M.Pharm</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="upspc" className="text-xs font-semibold text-[#292524]">
                      UPSPC Registration Number *
                    </label>
                    <input
                      id="upspc"
                      required
                      value={upspcRegNo}
                      onChange={(e) => setUpspcRegNo(e.target.value)}
                      placeholder="UPSPC-12345"
                      className="saas-input font-mono-num"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="upspc-exp" className="text-xs font-semibold text-[#292524]">
                      Registration Valid Upto *
                    </label>
                    <input
                      id="upspc-exp"
                      type="date"
                      required
                      value={upspcValidUpto}
                      onChange={(e) => setUpspcValidUpto(e.target.value)}
                      className="saas-input font-mono-num"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label htmlFor="ph-mobile" className="text-xs font-semibold text-[#292524]">
                      Pharmacist Mobile Number (stored privately under DPDP isolation) *
                    </label>
                    <input
                      id="ph-mobile"
                      required
                      value={pharmacistMobile}
                      onChange={(e) => setPharmacistMobile(e.target.value)}
                      placeholder="9876543210"
                      className="saas-input font-mono-num max-w-sm"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[#ececec] bg-[#f2f2f3]/70 p-4 space-y-4">
                  <div className="space-y-1">
                    <label htmlFor="signatory" className="text-xs font-semibold text-[#292524]">
                      Authorized Signatory Full Name (Proprietor / Partner / Pharmacist) *
                    </label>
                    <input
                      id="signatory"
                      required
                      value={signatoryName}
                      onChange={(e) => setSignatoryName(e.target.value)}
                      placeholder="Full legal name"
                      className="saas-input"
                    />
                  </div>

                  <SignaturePad onChange={setSignatureDataUrl} />

                  <label className="flex items-start gap-2.5 text-xs text-[#292524] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentAccepted}
                      onChange={(e) => setConsentAccepted(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>
                      <strong>Self-Declaration (IT Act &amp; DPDP Act, 2023):</strong> I confirm that all Drug Licence numbers (Form 20/21), Pharmacist Registration details, and medicine stock/pricing records submitted are authentic and authorized by me. This signed declaration is logged with timestamp &amp; IP address.
                    </span>
                  </label>
                </div>

                <div className="rounded-xl border border-[#ececec] bg-[#f2f2f3]/70 p-4 text-xs text-[#17191c] space-y-1">
                  <div className="font-bold">Ready to publish URL:</div>
                  <div className="font-mono-num font-semibold break-all">{previewUrl}</div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep((s) => Math.max(1, s - 1));
                }}
                className="btn-secondary"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            ) : (
              <span className="text-xs text-[#777b86]">
                Step {step} of 3
              </span>
            )}

            {step < 3 ? (
              <ShimmerButton
                key="onboarding-btn-continue"
                type="button"
                onClick={goNext}
                variant="emerald"
                className="px-6"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </ShimmerButton>
            ) : (
              <ShimmerButton
                key="onboarding-btn-submit"
                type="submit"
                disabled={submitting}
                variant="saffron"
                className="px-7"
              >
                {submitting ? "Publishing..." : "Publish Pharmacy & Open Dashboard"}
                <ArrowRight className="w-4 h-4" />
              </ShimmerButton>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}
