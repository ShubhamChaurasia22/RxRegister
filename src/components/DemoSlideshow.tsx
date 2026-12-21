"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Maximize2,
  Pause,
  Play,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { AcrylicStandeeFrame } from "./ui/AcrylicStandeeFrame";
import { buildCanonicalQrUrl } from "@/lib/pricing";
import { SMOOTH_EASE } from "./MotionPrimitives";
import { DemoSandbox } from "./DemoSandbox";

const SLIDE_DURATION_MS = 5500;

interface SlideMeta {
  id: string;
  step: string;
  label: string;
  title: string;
  italicWord: string;
  summary: string;
  zoomNote: string;
}

const SLIDES: SlideMeta[] = [
  {
    id: "mandate",
    step: "01",
    label: "The rule",
    title: "One QR replaces",
    italicWord: "paper files",
    summary:
      "Under Circular FSDA/OC/2026-27/3208, every UP pharmacy needs a public, login-free webpage and counter QR standee.",
    zoomNote:
      "No free centralized government portal exists. Each licensed premises must keep Form 20/21, pharmacist credentials, and weekly stock accessible on mobile with zero login.",
  },
  {
    id: "onboarding",
    step: "02",
    label: "Verification",
    title: "Honest setup,",
    italicWord: "step by step",
    summary:
      "Enter Form 20/21 licence details and UPSPC pharmacist profile once. Listings stay Self-Declared until KYC review.",
    zoomNote:
      "Duplicate UPSPC registration numbers are flagged automatically so one pharmacist certificate cannot silently appear across multiple shops.",
  },
  {
    id: "excel",
    step: "03",
    label: "Excel sync",
    title: "Keep Marg, Busy,",
    italicWord: "or Tally",
    summary:
      "Drop your existing export. Headers auto-map in browser memory and expired batches quarantine automatically.",
    zoomNote:
      "Your billing counter changes nothing. Raw spreadsheets are parsed client-side so dirty rows and expired lots are caught before publishing.",
  },
  {
    id: "retail",
    step: "04",
    label: "Retail QR",
    title: "Purchase rates stay",
    italicWord: "strictly private",
    summary:
      "In Retail Chemist mode, patients and competitors see licences, pharmacist, and stock status — never your PTR or margin.",
    zoomNote:
      "PTR, PTC, MRP, and batch cost keys are stripped server-side before any public retail response leaves the API.",
  },
  {
    id: "hospital",
    step: "05",
    label: "Hospital QR",
    title: "Clear Net Landed",
    italicWord: "PTR & PTC",
    summary:
      "In Hospital mode, patients and inspectors verify all four categories with an explicit Incl. GST transparency tag.",
    zoomNote:
      "We store invoice PTR, GST-inclusive PTR, and Net Effective PTR (after trade discount and free schemes) so Drug Inspector invoice audits match cleanly.",
  },
  {
    id: "standee",
    step: "06",
    label: "Ready to print",
    title: "Print the standee,",
    italicWord: "pass inspection",
    summary:
      "Download a print-ready A4 or A5 vector PDF with bilingual English + Hindi scan instructions and weekly audit proof.",
    zoomNote:
      "Place the acrylic standee on the customer side of your billing counter so any patient or visiting Drug Inspector can scan in under 3 seconds.",
  },
];

function playSoftTick(enabled: boolean) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 520;
    gain.gain.value = 0.025;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export function DemoSlideshow() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [showSandbox, setShowSandbox] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const sandboxRef = useRef<HTMLDivElement>(null);

  const activeSlide = SLIDES[index];
  const isPaused = !playing || hovered || zoomed;

  useEffect(() => {
    QRCode.toDataURL(buildCanonicalQrUrl("swaroop-hospital-kanpur"), {
      errorCorrectionLevel: "H",
      width: 240,
      margin: 1,
      color: { dark: "#17191C", light: "#FFFFFF" },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, []);

  const goTo = useCallback(
    (next: number) => {
      const wrapped = (next + SLIDES.length) % SLIDES.length;
      setIndex(wrapped);
      playSoftTick(!muted);
    },
    [muted]
  );

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => {
        const next = (prev + 1) % SLIDES.length;
        playSoftTick(!muted);
        return next;
      });
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, muted]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === "ArrowRight") goTo(index + 1);
      else if (e.key === "ArrowLeft") goTo(index - 1);
      else if (e.key === " " && !zoomed) {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key === "Escape") {
        setZoomed(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, goTo, zoomed]);

  const renderVisual = (slideId: string, enlarged = false) => {
    const wrapClass = enlarged ? "w-full max-w-[780px] mx-auto" : "w-full";

    switch (slideId) {
      case "mandate":
        return (
          <div className={`${wrapClass} grid gap-4 sm:grid-cols-2`}>
            <div className="rounded-[20px] bg-[#f2f2f3] p-5 space-y-3">
              <div className="text-[12px] text-[#979799]">Before · Paper binders</div>
              <ul className="space-y-2 text-[14px] text-[#777b86]">
                <li>• Licence papers kept inside drawer files</li>
                <li>• Static rate lists outdated within weeks</li>
                <li>• Confusion during surprise inspections</li>
              </ul>
            </div>
            <div className="rounded-[20px] bg-[#17191c] text-white p-5 space-y-3">
              <div className="text-[12px] text-[#a3a6af]">After · One counter QR</div>
              <ul className="space-y-2 text-[14px] text-white/90">
                <li className="flex gap-2"><Check className="w-4 h-4 text-[#fbe1d1] shrink-0 mt-0.5" /> Form 20/21 visible instantly</li>
                <li className="flex gap-2"><Check className="w-4 h-4 text-[#fbe1d1] shrink-0 mt-0.5" /> Weekly stock updated in seconds</li>
                <li className="flex gap-2"><Check className="w-4 h-4 text-[#fbe1d1] shrink-0 mt-0.5" /> Zero login for patients or inspectors</li>
              </ul>
            </div>
          </div>
        );

      case "onboarding":
        return (
          <div className={`${wrapClass} rounded-[20px] bg-white border border-[#ececec] p-5 sm:p-6 space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#f2f2f3]">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-full bg-[#fbe1d1] text-[#5d2a1a] flex items-center justify-center text-[13px] font-medium">
                  AS
                </div>
                <div>
                  <div className="text-[15px] font-medium text-[#17191c]">Ananya Shukla, B.Pharm</div>
                  <div className="text-[12px] font-mono-num text-[#777b86]">UPSPC-UP-44102</div>
                </div>
              </div>
              <span className="rounded-full bg-[#fbe1d1] px-3 py-1 text-[11.5px] font-medium text-[#5d2a1a]">
                Self-Declared → KYC Review
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 text-[13px]">
              {[
                { label: "Form 20 (Retail)", val: "UP-KN-20-DEMO01" },
                { label: "Form 21 (Sch. C/C1)", val: "UP-KN-21-DEMO01" },
                { label: "Validity", val: "Active · Dec 2029" },
              ].map((cell) => (
                <div key={cell.label} className="rounded-[14px] bg-[#f2f2f3] p-3">
                  <div className="text-[11px] text-[#979799]">{cell.label}</div>
                  <div className="mt-1 font-mono-num text-[#17191c] font-medium">{cell.val}</div>
                </div>
              ))}
            </div>
          </div>
        );

      case "excel":
        return (
          <div className={`${wrapClass} rounded-[20px] bg-white border border-[#ececec] p-5 sm:p-6 space-y-2.5`}>
            <div className="flex items-center justify-between text-[12px] text-[#979799] pb-2 border-b border-[#f2f2f3]">
              <span>Marg ERP / Busy / Tally header</span>
              <span>Auto-mapped field</span>
            </div>
            {[
              { from: "ItemName", to: "Brand Name", tag: "Matched" },
              { from: "Comp / Salt", to: "Generic Salt", tag: "Enriched" },
              { from: "Batch / Exp", to: "Lot & Expiry", tag: "Expired quarantined" },
              { from: "P.T.R (Rate)", to: "Net Landed PTR", tag: "Incl. GST" },
            ].map((row) => (
              <div key={row.from} className="flex items-center justify-between gap-2 py-2 border-b border-[#f2f2f3] last:border-0 text-[13.5px]">
                <span className="font-mono-num text-[#777b86]">{row.from}</span>
                <span className="font-medium text-[#17191c]">→ {row.to}</span>
                <span className="rounded-full bg-[#f2f2f3] px-2.5 py-0.5 text-[11px] text-[#777b86]">
                  {row.tag}
                </span>
              </div>
            ))}
          </div>
        );

      case "retail":
        return (
          <div className={`${wrapClass} rounded-[20px] bg-white border border-[#ececec] p-5 sm:p-6 space-y-3`}>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#f2f2f3]">
              <div>
                <div className="text-[15px] font-medium text-[#17191c]">Aminabad Medicos · Lucknow</div>
                <div className="text-[12px] text-[#777b86]">Retail Mode · Zero login</div>
              </div>
              <span className="rounded-full bg-[#f2f2f3] px-3 py-1 text-[11.5px] font-medium text-[#17191c]">
                PTR / Margin Hidden
              </span>
            </div>
            {[
              { brand: "Augmentin 625 Duo", salt: "Amoxycillin + Clav", status: "In stock" },
              { brand: "Pan-D Capsule", salt: "Pantoprazole + Domperidone", status: "In stock" },
              { brand: "Taxim-O 200", salt: "Cefixime 200mg", status: "Available" },
            ].map((r) => (
              <div key={r.brand} className="flex items-center justify-between gap-3 py-2 border-b border-[#f2f2f3] last:border-0 text-[14px]">
                <div>
                  <div className="font-medium text-[#17191c]">{r.brand}</div>
                  <div className="text-[12px] text-[#777b86]">{r.salt}</div>
                </div>
                <span className="text-[12.5px] text-[#17191c]">{r.status}</span>
              </div>
            ))}
          </div>
        );

      case "hospital":
        return (
          <div className={`${wrapClass} rounded-[20px] bg-white border border-[#ececec] p-5 sm:p-6 overflow-x-auto`}>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#f2f2f3]">
              <div>
                <div className="text-[15px] font-medium text-[#17191c]">Swaroop Care Hospital · Kanpur</div>
                <div className="text-[12px] text-[#777b86]">Hospital Mode · 4 categories</div>
              </div>
              <span className="rounded-full bg-[#fbe1d1] px-3 py-1 text-[11.5px] font-medium text-[#5d2a1a]">
                Net Landed PTR · Incl. GST
              </span>
            </div>
            <table className="w-full text-left mt-2 text-[13.5px]">
              <thead>
                <tr className="text-[11.5px] text-[#979799] border-b border-[#f2f2f3]">
                  <th className="py-2 pr-3 font-normal">Item</th>
                  <th className="py-2 pr-3 font-normal text-right">Net PTR</th>
                  <th className="py-2 font-normal text-right">PTC</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { item: "Meronem 1g Vial", ptr: "₹631.27", ptc: "₹1,180.00" },
                  { item: "BD Venflon Pro 20G", ptr: "₹71.68", ptc: "₹145.00" },
                  { item: "Romsons IV Set", ptr: "₹18.33", ptc: "₹68.00" },
                ].map((r) => (
                  <tr key={r.item} className="border-b border-[#f2f2f3] last:border-0">
                    <td className="py-2.5 pr-3 font-medium text-[#17191c]">{r.item}</td>
                    <td className="py-2.5 pr-3 text-right font-mono-num text-[#17191c]">{r.ptr}</td>
                    <td className="py-2.5 text-right font-mono-num text-[#777b86]">{r.ptc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      default:
        return (
          <div className={`${wrapClass} flex flex-col sm:flex-row items-center justify-center gap-8 py-2`}>
            <AcrylicStandeeFrame
              title="Swaroop Care Hospital"
              subtitle="Kanpur Nagar, UP"
              licenceCode="UP-KN-20-DEMO01"
              badgeText="VERIFIED COUNTER QR"
              qrDataUrl={qrDataUrl}
              caption="Scan · Zero Login"
            />
            <div className="space-y-3 max-w-[300px] text-[14px] text-[#777b86]">
              <div className="text-[16px] font-medium text-[#17191c]">
                Print A4 or A5 in one click
              </div>
              <p className="leading-[1.55]">
                Includes English &amp; Hindi scan instructions, Form 20/21 badge, and PvPI helpline number 1800-180-3024.
              </p>
              <Link href="/login?mode=signup" className="btn-primary min-h-[40px] px-5 text-[14px]">
                Create your free QR →
              </Link>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="space-y-10">
      {/* Main Auto-Play Presentation Deck */}
      <div
        className="steep-artifact overflow-hidden"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Top Story Progress Bars + Controls */}
        <div className="px-5 sm:px-7 pt-5 pb-4 border-b border-[#ececec] space-y-4">
          <div className="grid grid-cols-6 gap-2" role="tablist" aria-label="Demo slides">
            {SLIDES.map((slide, i) => {
              const isPast = i < index;
              const isCurrent = i === index;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Slide ${slide.step}: ${slide.label}`}
                  onClick={() => goTo(i)}
                  className="group space-y-1.5 text-left"
                >
                  <div className="h-1 w-full rounded-full bg-[#ececec] overflow-hidden">
                    {isPast ? (
                      <div className="h-full w-full bg-[#17191c]" />
                    ) : isCurrent ? (
                      <motion.div
                        key={`${index}-${isPaused}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: isPaused ? 0.35 : 1 }}
                        transition={{
                          duration: isPaused ? 0.2 : SLIDE_DURATION_MS / 1000,
                          ease: "linear",
                        }}
                        style={{ transformOrigin: "0% 50%" }}
                        className="h-full w-full bg-[#17191c]"
                      />
                    ) : null}
                  </div>
                  <div
                    className={`hidden sm:block text-[11.5px] truncate transition-colors ${
                      isCurrent ? "text-[#17191c] font-medium" : "text-[#979799] group-hover:text-[#17191c]"
                    }`}
                  >
                    {slide.step} · {slide.label}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-[13px] text-[#777b86]">
              Slide <span className="font-mono-num text-[#17191c]">{index + 1}/{SLIDES.length}</span> ·{" "}
              {isPaused ? "Paused" : "Auto-playing"} · Click visual to zoom in
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause slideshow" : "Play slideshow"}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#f2f2f3] text-[#17191c] hover:bg-[#ececec]"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? "Unmute subtle slide cue" : "Mute slide cue"}
                title={muted ? "Muted (click to unmute)" : "Sound cue on"}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#f2f2f3] text-[#17191c] hover:bg-[#ececec]"
              >
                {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => goTo(index - 1)}
                aria-label="Previous slide"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#ececec] text-[#17191c] hover:bg-[#f2f2f3]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => goTo(index + 1)}
                aria-label="Next slide"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#ececec] text-[#17191c] hover:bg-[#f2f2f3]"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Slide Body */}
        <div className="p-6 sm:p-10 min-h-[380px] flex items-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28, ease: SMOOTH_EASE }}
              className="w-full grid gap-8 lg:grid-cols-[0.82fr_1.18fr] items-center"
            >
              <div className="space-y-4">
                <span className="inline-flex rounded-full bg-[#f2f2f3] px-3 py-1 font-mono-num text-[12px] text-[#777b86]">
                  Step {activeSlide.step} · {activeSlide.label}
                </span>
                <h2 className="font-serif-editorial text-[34px] sm:text-[46px] leading-[1.1] tracking-[-0.015em] text-[#17191c]">
                  {activeSlide.title} <em className="italic">{activeSlide.italicWord}</em>.
                </h2>
                <p className="text-[16px] leading-[1.55] text-[#777b86]">
                  {activeSlide.summary}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setZoomed(true)}
                    className="btn-secondary min-h-[40px] px-4 text-[13.5px]"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    Zoom in
                  </button>
                  {index === SLIDES.length - 1 ? (
                    <Link href="/login?mode=signup" className="btn-primary min-h-[40px] px-5 text-[13.5px]">
                      Create free QR
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => goTo(index + 1)}
                      className="steep-link text-[14.5px] py-0"
                    >
                      Next slide →
                    </button>
                  )}
                </div>
              </div>

              {/* Click-to-Zoom Interactive Stage */}
              <button
                type="button"
                onClick={() => setZoomed(true)}
                aria-label={`Zoom in on ${activeSlide.label}`}
                className="group relative w-full text-left rounded-[24px] bg-[#fafafb] border border-[#ececec] p-4 sm:p-6 transition-all hover:border-[#d8d9dd] hover:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.12)] cursor-zoom-in"
              >
                <span className="pointer-events-none absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-full bg-white/95 border border-[#ececec] px-2.5 py-1 text-[11px] text-[#777b86] opacity-85 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-3 h-3" />
                  Click to zoom
                </span>
                <div className="transition-transform duration-300 group-hover:scale-[1.015]">
                  {renderVisual(activeSlide.id)}
                </div>
              </button>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Optional Power-User Sandbox Toggle (hidden by default so first-time visitors stay calm) */}
      <div className="steep-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[15px] font-medium text-[#17191c]">
            Want to test with your own Marg, Busy, or Tally Excel sheet?
          </div>
          <div className="text-[13.5px] text-[#777b86]">
            Open the optional interactive sandbox below. Files stay inside your browser memory.
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setShowSandbox((prev) => {
              const next = !prev;
              if (next) {
                window.setTimeout(() => {
                  sandboxRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                }, 120);
              }
              return next;
            });
          }}
          className="btn-secondary min-h-[42px] px-5 text-[14px]"
        >
          <SlidersHorizontal className="w-4 h-4" />
          {showSandbox ? "Hide interactive sandbox" : "Open interactive sandbox"}
        </button>
      </div>

      <AnimatePresence>
        {showSandbox && (
          <motion.div
            ref={sandboxRef}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: SMOOTH_EASE }}
          >
            <DemoSandbox />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Zoom-In Lightbox Modal */}
      <AnimatePresence>
        {zoomed && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`Zoomed preview: ${activeSlide.title} ${activeSlide.italicWord}`}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setZoomed(false)}
              className="absolute inset-0 bg-[#17191c]/55 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.25, ease: SMOOTH_EASE }}
              className="relative z-10 w-full max-w-[900px] max-h-[88vh] overflow-y-auto rounded-[24px] bg-white p-6 sm:p-8 shadow-2xl space-y-6"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#ececec] pb-4">
                <div className="space-y-1">
                  <div className="font-mono-num text-[12px] text-[#979799]">
                    Step {activeSlide.step} of {SLIDES.length} · Zoomed inspection view
                  </div>
                  <h3 className="font-serif-editorial text-[28px] sm:text-[34px] leading-[1.15] text-[#17191c]">
                    {activeSlide.title} <em className="italic">{activeSlide.italicWord}</em>.
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setZoomed(false)}
                  aria-label="Close zoomed view"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f2f2f3] text-[#17191c] hover:bg-[#ececec]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-[20px] bg-[#fafafb] border border-[#ececec] p-5 sm:p-8">
                {renderVisual(activeSlide.id, true)}
              </div>

              <div className="steep-card-peach p-5 text-[14.5px] leading-[1.6] text-[#5d2a1a]">
                {activeSlide.zoomNote}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => goTo(index - 1)}
                    className="btn-secondary min-h-[40px] px-4 text-[13.5px]"
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => goTo(index + 1)}
                    className="btn-secondary min-h-[40px] px-4 text-[13.5px]"
                  >
                    Next →
                  </button>
                </div>
                <Link href="/login?mode=signup" className="btn-primary min-h-[40px] px-5 text-[13.5px]">
                  Create free QR
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
