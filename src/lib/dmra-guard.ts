/**
 * Drugs and Magic Remedies (Objectionable Advertisements) Act, 1954 (DMRA)
 * & Drugs and Cosmetics Rules, 1945 (Rule 170) Prohibited-Claim Guardrail.
 *
 * Scans pharmacy storefront copy before publishing so neither the pharmacy
 * nor RxRegister (as an IT Act Sec 79 intermediary) hosts unlawful "miracle cure"
 * claims for Schedule diseases.
 */

const PROHIBITED_DMRA_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern: /\b(miracle\s+cure|100%\s+cure|guaranteed\s+cure|permanent\s+cure|magic\s+remedy)\b/i,
    reason: "Prohibited 'miracle / guaranteed / permanent cure' claim under DMRA 1954 Sec 3 & 4.",
  },
  {
    pattern: /\b(cure|cures|eradicat(?:e|es))\s+(diabetes|cancer|blood\s+pressure|hypertension|asthma|obesity|epilepsy|leprosy|tuberculosis|aids|hiv|arthritis|paralysis)\b/i,
    reason: "Prohibited claim to cure a Schedule disease listed under the Drugs and Magic Remedies Act, 1954.",
  },
  {
    pattern: /\b(guaranteed\s+height\s+increase|sexual\s+potency\s+cure|fairness\s+miracle)\b/i,
    reason: "Prohibited bodily/sexual enhancement claim under DMRA 1954 Section 3.",
  },
];

export interface DmraViolation {
  field: string;
  matchedText: string;
  reason: string;
}

export function scanCopyForDmraViolations(
  fields: Record<string, string | undefined | null>
): DmraViolation[] {
  const violations: DmraViolation[] = [];
  for (const [field, value] of Object.entries(fields)) {
    if (!value || typeof value !== "string") continue;
    for (const rule of PROHIBITED_DMRA_PATTERNS) {
      const m = value.match(rule.pattern);
      if (m) {
        violations.push({
          field,
          matchedText: m[0],
          reason: rule.reason,
        });
      }
    }
  }
  return violations;
}
