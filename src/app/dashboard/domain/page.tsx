"use client";

import React, { useEffect, useState } from "react";
import { Globe, MessageSquare, CheckCircle2, Clock } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useTenantContext } from "@/lib/use-tenant-context";
import type { CustomDomainRequest } from "@/lib/types";

export default function CustomDomainPage() {
  const ctx = useTenantContext();
  const [requestedDomain, setRequestedDomain] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [requirementsNote, setRequirementsNote] = useState("");
  const [requests, setRequests] = useState<CustomDomainRequest[]>([]);
  const [domainInfo, setDomainInfo] = useState<{
    slug?: string;
    custom_domain?: string | null;
    domain_status?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = () => {
    fetch("/api/domain-request")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.tenant) setDomainInfo(data.tenant);
        if (data?.requests) setRequests(data.requests);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/domain-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requested_domain: requestedDomain,
          contact_phone: contactPhone,
          requirements_note: requirementsNote,
        }),
      });
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFeedback(j.error || "Could not submit request.");
      } else {
        setFeedback("Request sent! Our team will contact you to set up your custom domain or bespoke website.");
        setRequestedDomain("");
        setRequirementsNote("");
        loadData();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const sharedUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/${domainInfo.slug || ctx.tenant?.slug || "your-pharmacy"}`
      : `/${domainInfo.slug || ctx.tenant?.slug || "your-pharmacy"}`;

  return (
    <DashboardShell
      tenantName={ctx.tenant?.display_name_en}
      tenantSlug={ctx.tenant?.slug}
      pharmacyType={ctx.tenant?.pharmacy_type}
      isSuperAdmin={ctx.isSuperAdmin}
    >
      <div className="max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Domain & Custom Website</h1>
          <p className="text-sm text-[#475569]">
            Publish immediately on our shared domain, or talk to us for a custom domain and bespoke design.
          </p>
        </div>

        {/* Shared Domain Card */}
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Globe className="w-5 h-5 text-[#0F5C5C]" />
              <h2 className="font-bold text-base text-[#0F172A]">Live Shared Domain URL</h2>
            </div>
            <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#15803D]">
              Active
            </span>
          </div>
          <p className="font-mono text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-[#0F172A]">
            {sharedUrl}
          </p>
          {domainInfo.custom_domain && (
            <p className="text-xs text-[#15803D] font-semibold">
              Connected Custom Domain: https://{domainInfo.custom_domain}
            </p>
          )}
        </section>

        {/* Talk to Us Form */}
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-5 h-5 text-[#0F5C5C]" />
            <div>
              <h2 className="font-bold text-base text-[#0F172A]">
                Want a Custom Domain or Bespoke Website? Talk to Us
              </h2>
              <p className="text-xs text-[#475569]">
                Share your preferred domain (e.g. yourpharmacy.in) and any custom layout requirements.
              </p>
            </div>
          </div>

          {feedback && (
            <div className="rounded-xl bg-[#F0FDFA] border border-[#0F5C5C]/30 px-4 py-3 text-xs font-semibold text-[#0F5C5C]">
              {feedback}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">
                  Preferred Custom Domain (Optional)
                </label>
                <input
                  type="text"
                  value={requestedDomain}
                  onChange={(e) => setRequestedDomain(e.target.value)}
                  placeholder="e.g. balajipharmacy.in"
                  className="saas-input"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">
                  Contact / WhatsApp Number *
                </label>
                <input
                  type="text"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="saas-input"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">
                Website & Domain Requirements *
              </label>
              <textarea
                required
                rows={3}
                value={requirementsNote}
                onChange={(e) => setRequirementsNote(e.target.value)}
                placeholder="Tell us about your custom domain, branding, hospital/retail needs, or regional language preferences..."
                className="saas-input"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-[#0F5C5C] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#0B4646] cursor-pointer disabled:opacity-60"
            >
              {submitting ? "Sending Request..." : "Request Custom Domain & Consultation"}
            </button>
          </form>
        </section>

        {/* Request History */}
        {requests.length > 0 && (
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-3">
            <h2 className="font-bold text-sm text-[#0F172A]">Your Requests</h2>
            <div className="space-y-2.5">
              {requests.map((r) => (
                <div key={r.id} className="rounded-xl border border-[#E2E8F0] p-3 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <div className="font-semibold text-[#0F172A]">
                      {r.requested_domain || "Bespoke Website Consultation"}
                    </div>
                    <p className="text-[#475569] mt-0.5">{r.requirements_note}</p>
                    {r.admin_notes && (
                      <p className="text-[#0F5C5C] mt-1 font-medium">Team note: {r.admin_notes}</p>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F1F5F9] px-2.5 py-1 font-semibold capitalize shrink-0">
                    {r.status === "completed" ? <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" /> : <Clock className="w-3.5 h-3.5 text-[#B45309]" />}
                    {r.status.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </DashboardShell>
  );
}
