import React from "react";

interface IconProps {
  className?: string;
}

/**
 * Proprietary Geometric Brand Mark for BYOP (Bring Your Own Pharmacy)
 * Combines a pharmacy storefront awning, crisp medical cross, and QR corner brackets.
 */
export function ByopLogo({ className = "w-8 h-8" }: IconProps) {
  return (
    <svg
      className={`inline-block shrink-0 ${className}`}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="10" fill="#17191C" />
      {/* Storefront awning bar */}
      <path
        d="M7.5 11.5C7.5 9.84 8.84 8.5 10.5 8.5H25.5C27.16 8.5 28.5 9.84 28.5 11.5V12.5H7.5V11.5Z"
        fill="#FBE1D1"
      />
      {/* QR / Storeframe base brackets */}
      <path
        d="M8.5 16.5V25C8.5 26.38 9.62 27.5 11 27.5H13.5M22.5 27.5H25C26.38 27.5 27.5 26.38 27.5 25V16.5"
        stroke="#0F766E"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Crisp Medical Cross */}
      <path
        d="M16 15.25H20V18.75H23.5V22.75H20V26.25H16V22.75H12.5V18.75H16V15.25Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

/** Backwards-compatible alias */
export const RxRegisterLogo = ByopLogo;

/** 1. Form 20/21 Official Seal */
export function IconFormSeal({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={`inline-block shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="10" r="6.5" />
      <path d="M9.2 10.2l1.9 1.9 3.7-3.9" />
      <path d="M8.5 15.8L7.5 21l4.5-2.2 4.5 2.2-1-5.2" />
    </svg>
  );
}

/** 2. UPSPC Pharmacist Shield */
export function IconPharmacistShield({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={`inline-block shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2.5L4.5 5.6v6c0 4.8 3.2 8.7 7.5 10 4.3-1.3 7.5-5.2 7.5-10v-6L12 2.5z" />
      <circle cx="12" cy="9.5" r="2.3" />
      <path d="M8.3 15.3c.7-1.7 2-2.6 3.7-2.6s3 .9 3.7 2.6" />
    </svg>
  );
}

/** 3. Net Landed PTR Ledger */
export function IconPtrLedger({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={`inline-block shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="2.5" />
      <path d="M3.5 8.5h17M10 8.5v12" />
      <path d="M13 13h4.5M13 16.5h3" />
      <path d="M6.2 13h1.5M6.2 16.5h1.5" />
    </svg>
  );
}

/** 4. Marg / Busy Excel Bridge */
export function IconExcelBridge({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={`inline-block shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 4.5h9a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 3 18V6a1.5 1.5 0 0 1 1.5-1.5z" />
      <path d="M7.5 10l3 4M10.5 10l-3 4" />
      <path d="M15 12h6M18.5 9.5L21 12l-2.5 2.5" />
    </svg>
  );
}

/** 5. QR Counter Standee */
export function IconQrStandee({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={`inline-block shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="2.5" width="14" height="15.5" rx="2" />
      <rect x="8.5" y="6" width="3" height="3" rx="0.5" />
      <rect x="12.5" y="6" width="3" height="3" rx="0.5" />
      <rect x="8.5" y="10" width="3" height="3" rx="0.5" />
      <path d="M13 10.5h2.5v2.5M4 21h16M8 18l-1 3M16 18l1 3" />
    </svg>
  );
}

/** 6. Schedule H / H1 Guard */
export function IconScheduleGuard({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={`inline-block shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="6.5" width="17" height="11" rx="5.5" transform="rotate(-35 12 12)" />
      <path d="M9.5 8.5l5 7" />
      <circle cx="17.5" cy="17.5" r="3" />
      <path d="M17.5 16.2v2.6M16.2 17.5h2.6" />
    </svg>
  );
}

/** 7. DPDP Data Vault */
export function IconDpdpVault({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={`inline-block shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
      <circle cx="11" cy="12" r="3.2" />
      <path d="M11 8.8v1.2M11 14v1.2M7.8 12H9M13 12h1.2M17 9v6" />
    </svg>
  );
}

/** 8. Instant Audit Pack */
export function IconAuditPack({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={`inline-block shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 3.5h8l4.5 4.5v11.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-14a2 2 0 0 1 2-2z" />
      <path d="M14.5 3.5V8H19" />
      <path d="M8.5 13.5l2.2 2.2 4.8-5" />
      <path d="M8.5 18.2h7" />
    </svg>
  );
}
