"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, Mail, MessageSquare, Clock } from "lucide-react";
import { type FieldErrors, validateContactForm } from "@/lib/validation";
import { FieldError, inputErrorClass } from "./ui/FieldError";

type InquiryType = "retail" | "hospital" | "custom_domain" | "compliance" | "report_misuse";

export function ContactForm() {
  const [inquiryType, setInquiryType] = useState<InquiryType>("retail");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pharmacy, setPharmacy] = useState("");
  const [reportSlug, setReportSlug] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [deliveryInfo, setDeliveryInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      const rep = sp.get("report");
      if (rep) {
        setInquiryType("report_misuse");
        setReportSlug(rep);
        setMessage(`Reporting misuse / impersonation on storefront: /${rep}\nReason: `);
      }
    }
  }, []);

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const errors = validateContactForm({ name, phone, message });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setError("Please fix the highlighted fields below.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryType,
          name,
          phone,
          email,
          pharmacy,
          reportSlug,
          message,
        }),
      });
      const j = (await res.json().catch(() => ({}))) as {
        error?: string;
        emailDelivered?: boolean;
      };
      if (!res.ok) {
        setError(j.error || "Could not send message. Please try again.");
        return;
      }
      setDeliveryInfo(
        j.emailDelivered
          ? "Sent to our support inbox and logged in the BYOP Admin desk."
          : "Logged directly in the BYOP Super Admin Support desk."
      );
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="steep-card-peach p-8 space-y-4 text-center"
      >
        <CheckCircle2 className="w-8 h-8 text-[#5d2a1a] mx-auto" />
        <h2 className="font-serif-editorial text-[30px] text-[#5d2a1a]">
          Message received.
        </h2>
        <p className="text-[15px] text-[#5d2a1a]/90 max-w-[44ch] mx-auto">
          Thank you, {name}. {deliveryInfo}
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setMessage("");
            setFieldErrors({});
          }}
          className="btn-secondary border-[#5d2a1a] text-[#5d2a1a] hover:bg-[#5d2a1a]/10 min-h-[40px] text-[14px]"
        >
          Send another message
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="steep-artifact p-6 sm:p-8 space-y-5">
      <div className="space-y-2">
        <div className="text-[13px] text-[#979799]">Inquiry type</div>
        <div className="inline-flex flex-wrap rounded-full bg-[#f2f2f3] p-1 gap-1">
          {(
            [
              { id: "retail", label: "Retail chemist" },
              { id: "hospital", label: "Hospital pharmacy" },
              { id: "custom_domain", label: "Custom domain" },
              { id: "compliance", label: "Grievance / audit" },
              { id: "report_misuse", label: "Report issue / misuse" },
            ] as const
          ).map((tab) => {
            const active = inquiryType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setInquiryType(tab.id)}
                className={`rounded-full px-3.5 py-1.5 text-[13px] transition-colors ${
                  active
                    ? "bg-white text-[#17191c] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                    : "text-[#777b86] hover:text-[#17191c]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="rounded-[12px] bg-[#fbe1d1] px-4 py-3 text-[13.5px] text-[#5d2a1a]" role="alert">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 text-[13px] text-[#777b86]">
          <label htmlFor="contact-name" className="block">Your full name *</label>
          <input
            id="contact-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearFieldError("name");
            }}
            aria-invalid={Boolean(fieldErrors.name)}
            placeholder="e.g. Rajesh Gupta"
            className={`saas-input ${inputErrorClass(Boolean(fieldErrors.name))}`}
          />
          <FieldError message={fieldErrors.name} />
        </div>

        <div className="space-y-1.5 text-[13px] text-[#777b86]">
          <label htmlFor="contact-phone" className="block">Mobile number (+91) *</label>
          <input
            id="contact-phone"
            inputMode="numeric"
            maxLength={10}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value.replace(/\D/g, ""));
              clearFieldError("phone");
            }}
            aria-invalid={Boolean(fieldErrors.phone)}
            placeholder="9876543210"
            className={`saas-input font-mono-num ${inputErrorClass(Boolean(fieldErrors.phone))}`}
          />
          <FieldError message={fieldErrors.phone} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5 text-[13px] text-[#777b86]">
          <span>Email (for reply, optional)</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="owner@pharmacy.in"
            className="saas-input"
          />
        </label>
        <label className="block space-y-1.5 text-[13px] text-[#777b86]">
          <span>Pharmacy / hospital name (optional)</span>
          <input
            value={pharmacy}
            onChange={(e) => setPharmacy(e.target.value)}
            placeholder="e.g. Balaji Pharmacy"
            className="saas-input"
          />
        </label>
      </div>

      <div className="space-y-1.5 text-[13px] text-[#777b86]">
        <label htmlFor="contact-message" className="block">How can we help? *</label>
        <textarea
          id="contact-message"
          rows={4}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            clearFieldError("message");
          }}
          aria-invalid={Boolean(fieldErrors.message)}
          placeholder="Tell us about your Marg/Busy Excel setup, branch count, or inspection question…"
          className={`saas-input py-3 h-auto resize-y ${inputErrorClass(Boolean(fieldErrors.message))}`}
        />
        <FieldError message={fieldErrors.message} />
      </div>

      <button type="submit" disabled={submitting} className="btn-primary w-full min-h-[46px] disabled:opacity-60">
        {submitting ? "Sending..." : "Send message"}
      </button>

      <div className="grid gap-3 sm:grid-cols-3 pt-2 border-t border-[#ececec] text-[12.5px] text-[#777b86]">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#17191c] shrink-0" />
          Mon–Sat, 9am–7pm IST
        </div>
        <div className="flex items-center gap-2">
          <Mail className="w-4 h-4 text-[#17191c] shrink-0" />
          <span className="truncate">
            {process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "Support via form"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#17191c] shrink-0" />
          WhatsApp setup help
        </div>
      </div>
    </form>
  );
}
