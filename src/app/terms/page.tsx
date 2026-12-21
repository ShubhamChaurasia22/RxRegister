import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ScrollReveal } from "@/components/MotionPrimitives";

export const metadata: Metadata = {
  title: "Terms of Service | RxRegister UP",
  description:
    "Terms governing use of RxRegister UP by retail chemists, hospital pharmacies, and visitors in Uttar Pradesh, India.",
};

const SECTIONS = [
  {
    title: "1. Service Scope & Independence",
    body: "RxRegister UP provides cloud software that helps licensed retail medical stores and hospital pharmacies publish public counter QR pages, manage Form 20/21 licence details, record registered pharmacist duty status, and upload inventory exports. RxRegister UP is an independent software provider and is not affiliated with, endorsed by, or operated by UP FSDA or the Government of Uttar Pradesh.",
  },
  {
    title: "2. Accuracy of Self-Declared Pharmacy Data",
    body: "Pharmacy owners and authorised signatories remain solely responsible for the accuracy, completeness, and legality of all Drug Licence numbers (Form 20, Form 21, 20B, 21B), premises addresses, pharmacist UPSPC registrations, photographs, stock availability, and PTR/PTC/MRP pricing entered into the platform. Entries remain labelled as self-declared until manual document verification is completed.",
  },
  {
    title: "3. Weekly Stock Updates & Regulatory Compliance",
    body: "While RxRegister UP provides Excel/CSV import tools, expiry quarantine rules, and audit logs aligned with Circular FSDA/OC/2026-27/3208, using this platform does not guarantee exemption from Drug Inspector action, suspension, or penalty under the Drugs and Cosmetics Act, 1940 or Rules, 1945. Each branch must verify district-specific notices with its local Licensing Authority.",
  },
  {
    title: "4. Account Security & Authorised Access",
    body: "You are responsible for safeguarding your login credentials, ensuring only authorised staff access your dashboard, and promptly notifying support if you suspect unauthorised access. Each physical licensed premises must maintain its own separate branch QR page.",
  },
  {
    title: "5. Retail Pricing Privacy & Acceptable Use",
    body: "In Retail mode, RxRegister UP strips PTR, PTC, MRP, and batch cost fields from public storefront responses. You may not attempt to scrape other tenants, bypass row-level security isolation, upload malicious spreadsheets, impersonate a licensed pharmacist, or upload forged drug licence documents.",
  },
  {
    title: "6. Data Retention, Export & Termination",
    body: "You may export your compliance audit log in CSV format at any time. If you close your account, public QR links are deactivated and personal data is handled in accordance with our Privacy Policy under India's Digital Personal Data Protection (DPDP) Act, 2023. We may suspend accounts that submit fraudulent licence records or violate applicable law.",
  },
  {
    title: "7. Limitation of Liability & Governing Law",
    body: "To the fullest extent permitted by Indian law, RxRegister UP provides the service on an as-available basis and is not liable for indirect business losses, regulatory fines resulting from inaccurate user-submitted records, or third-party downtime. These Terms are governed by the laws of India, with exclusive jurisdiction in the courts of Uttar Pradesh.",
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-dvh bg-white text-[#17191c] flex flex-col">
      <SiteHeader />
      <main className="flex-1 py-16 sm:py-24">
        <div className="mx-auto max-w-[820px] px-5 sm:px-6 space-y-12">
          <ScrollReveal className="space-y-4 border-b border-[#ececec] pb-8">
            <p className="text-[14px] text-[#979799]">Legal · Last updated December 19, 2026</p>
            <h1 className="font-serif-editorial text-[40px] sm:text-[56px] leading-[1.1] tracking-[-0.02em] text-[#17191c]">
              Terms of <em className="italic">service</em>.
            </h1>
            <p className="text-[16px] leading-[1.55] text-[#777b86]">
              Plain-language terms for pharmacies, hospital directors, and visitors using RxRegister UP.
            </p>
          </ScrollReveal>

          <div className="space-y-8">
            {SECTIONS.map((s) => (
              <ScrollReveal key={s.title} className="space-y-2.5">
                <h2 className="font-serif-editorial text-[26px] leading-[1.25] text-[#17191c]">
                  {s.title}
                </h2>
                <p className="text-[15px] leading-[1.65] text-[#777b86]">{s.body}</p>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal className="steep-card p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[15px] font-medium text-[#17191c]">Questions about these terms?</div>
              <div className="text-[14px] text-[#777b86]">
                Review our DPDP Privacy Policy or contact support directly.
              </div>
            </div>
            <div className="flex gap-2.5">
              <Link href="/privacy" className="btn-secondary min-h-[40px] text-[14px]">
                Privacy policy
              </Link>
              <Link href="/contact" className="btn-primary min-h-[40px] text-[14px]">
                Contact support
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
