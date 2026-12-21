/**
 * Shared client-side form validators returning field-keyed human messages.
 */

export type FieldErrors = Record<string, string>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE_RE = /^[6-9][0-9]{9}$/;
const UPSPC_RE = /^[A-Za-z0-9\-/]{5,24}$/;

export function validateEmail(raw: string): string | null {
  const email = raw.trim();
  if (!email) return "Please enter your email address.";
  if (!EMAIL_RE.test(email)) return "Enter a valid email address (e.g. name@pharmacy.in).";
  return null;
}

export function validateIndianMobile(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "Please enter your 10-digit mobile number.";
  if (digits.length !== 10 || !INDIAN_MOBILE_RE.test(digits)) {
    return "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.";
  }
  return null;
}

export function validateLoginForm(input: { email: string; password: string }): FieldErrors {
  const errors: FieldErrors = {};
  const emailErr = validateEmail(input.email);
  if (emailErr) errors.email = emailErr;

  if (!input.password) {
    errors.password = "Please enter your password.";
  } else if (input.password.length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }
  return errors;
}

export function validateSignupForm(input: {
  fullName: string;
  legalName: string;
  mobile: string;
  email: string;
  password: string;
  passwordScore: number;
  dpdpConsent: boolean;
}): FieldErrors {
  const errors: FieldErrors = {};

  if (input.fullName.trim().length < 2) {
    errors.fullName = "Please enter your full name (at least 2 characters).";
  }
  if (input.legalName.trim().length < 3) {
    errors.legalName = "Please enter your pharmacy or hospital name.";
  }
  const mobileErr = validateIndianMobile(input.mobile);
  if (mobileErr) errors.mobile = mobileErr;

  const emailErr = validateEmail(input.email);
  if (emailErr) errors.email = emailErr;

  if (!input.password) {
    errors.password = "Please create a password.";
  } else if (input.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  } else if (input.passwordScore < 3) {
    errors.password = "Add an uppercase letter, number, and symbol for a stronger password.";
  }

  if (!input.dpdpConsent) {
    errors.dpdpConsent = "Please accept the Terms of Service and Privacy Policy to continue.";
  }

  return errors;
}

export function validateContactForm(input: {
  name: string;
  phone: string;
  message: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  if (input.name.trim().length < 2) {
    errors.name = "Please enter your full name.";
  }
  const mobileErr = validateIndianMobile(input.phone);
  if (mobileErr) errors.phone = mobileErr;

  if (input.message.trim().length < 10) {
    errors.message = "Please write at least 10 characters so we can understand your question.";
  }
  return errors;
}

export function validatePharmacistForm(input: {
  fullName: string;
  upspcRegNo: string;
  validUpto: string;
  mobile: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  if (input.fullName.trim().length < 2) {
    errors.fullName = "Please enter the pharmacist's full name.";
  }
  const reg = input.upspcRegNo.trim();
  if (!reg) {
    errors.upspcRegNo = "Please enter the UPSPC registration number.";
  } else if (!UPSPC_RE.test(reg)) {
    errors.upspcRegNo = "UPSPC number should be 5–24 letters, digits, hyphens, or slashes.";
  }
  if (!input.validUpto) {
    errors.validUpto = "Please select a validity date.";
  }
  const mobileErr = validateIndianMobile(input.mobile);
  if (mobileErr) errors.mobile = mobileErr;

  return errors;
}
