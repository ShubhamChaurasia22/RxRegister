import React from "react";

interface IconProps {
  className?: string;
}

/**
 * Proprietary Geometric Brand Mark for RxRegister UP
 * Combines a crisp medical cross, shield silhouette, and QR corner brackets.
 */
export function RxRegisterLogo({ className = "w-8 h-8" }: IconProps) {
  return (
    <svg
      className={`inline-block shrink-0 ${className}`}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="10" fill="#17191C" />
      <path
        d="M8.5 13V9.5C8.5 8.95 8.95 8.5 9.5 8.5H13M23 8.5H26.5C27.05 8.5 27.5 8.95 27.5 9.5V13M27.5 23V26.5C27.5 27.05 27.05 27.5 26.5 27.5H23M13 27.5H9.5C8.95 27.5 8.5 27.05 8.5 26.5V23"
        stroke="#FBE1D1"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M15.75 11.5H20.25V15.75H24.5V20.25H20.25V24.5H15.75V20.25H11.5V15.75H15.75V11.5Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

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
