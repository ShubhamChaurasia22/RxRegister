import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

test("security: cron endpoint fails closed when CRON_SECRET is unset", () => {
  const src = fs.readFileSync(
    path.join(root, "src/app/api/cron/compliance/route.ts"),
    "utf8"
  );
  assert.match(
    src,
    /if\s*\(\s*!secret\s*\|\|\s*authHeader\s*!==/,
    "Cron route must reject requests with 401 when CRON_SECRET is missing or mismatched"
  );
});

test("security: login redirect rejects protocol-relative open redirects (//evil.com)", () => {
  const src = fs.readFileSync(path.join(root, "src/app/login/page.tsx"), "utf8");
  assert.match(
    src,
    /sanitizeRedirectPath/,
    "Login page must sanitize next redirect using sanitizeRedirectPath helper"
  );
});

test("security: next.config.ts configures defensive HTTP security headers", () => {
  const src = fs.readFileSync(path.join(root, "next.config.ts"), "utf8");
  assert.match(src, /async headers\(\)/, "next.config.ts must define headers()");
  assert.match(src, /X-Content-Type-Options/, "Missing X-Content-Type-Options header");
  assert.match(src, /X-Frame-Options/, "Missing X-Frame-Options header");
  assert.match(src, /Referrer-Policy/, "Missing Referrer-Policy header");
  assert.match(src, /Permissions-Policy/, "Missing Permissions-Policy header");
});

test("security: CSV exports neutralize spreadsheet formula injection", () => {
  const complianceSrc = fs.readFileSync(
    path.join(root, "src/app/dashboard/compliance/page.tsx"),
    "utf8"
  );
  const demoSrc = fs.readFileSync(
    path.join(root, "src/components/DemoSandbox.tsx"),
    "utf8"
  );
  assert.match(
    complianceSrc,
    /escapeCsvCell/,
    "Compliance audit CSV export must use escapeCsvCell"
  );
  assert.match(
    demoSrc,
    /escapeCsvCell/,
    "Demo audit CSV export must use escapeCsvCell"
  );
});

test("security: retail sample storefront exposes zero PTR/PTC/MRP/batch keys", () => {
  const src = fs.readFileSync(path.join(root, "src/lib/sample-storefronts.ts"), "utf8");
  const retailBlock = src.slice(src.indexOf("export const SAMPLE_RETAIL_STOREFRONT"));
  const catalogPart = retailBlock.slice(retailBlock.indexOf("catalog:"));
  const forbidden = ["invoice_ptr", "gst_inclusive_ptr", "net_effective_ptr", "ptc_price", "mrp:", "batches:"];
  for (const key of forbidden) {
    assert.equal(
      catalogPart.includes(key),
      false,
      `Retail storefront catalog must not expose ${key}`
    );
  }
});

test("security: middleware strips client-forged tenant headers", () => {
  const src = fs.readFileSync(path.join(root, "src/middleware.ts"), "utf8");
  assert.match(src, /requestHeaders\.delete\("x-tenant-id"\)/);
  assert.match(src, /requestHeaders\.delete\("x-app-role"\)/);
});

test("security: SQL migration forces RLS on all tenant tables", () => {
  const sql = fs.readFileSync(
    path.join(root, "supabase/migrations/0001_initial_schema.sql"),
    "utf8"
  );
  const expectedTables = [
    "up_districts",
    "organizations",
    "tenants",
    "public_storefront_versions",
    "user_profiles",
    "drug_licences",
    "pharmacists",
    "pharmacist_shift_logs",
    "master_medicines",
    "inventory_batches",
    "excel_import_jobs",
    "compliance_audit_logs",
  ];
  for (const t of expectedTables) {
    assert.match(
      sql,
      new RegExp(`ALTER TABLE ${t} FORCE ROW LEVEL SECURITY;`),
      `Missing FORCE ROW LEVEL SECURITY on ${t}`
    );
  }
});

test("behavior: sanitizeRedirectPath allows safe paths and rejects open redirects", async () => {
  const { sanitizeRedirectPath } = await import("../src/lib/security.ts");
  assert.equal(sanitizeRedirectPath("/dashboard"), "/dashboard");
  assert.equal(sanitizeRedirectPath("/dashboard/inventory?tab=low"), "/dashboard/inventory?tab=low");
  assert.equal(sanitizeRedirectPath("//evil.com"), "/dashboard");
  assert.equal(sanitizeRedirectPath("///evil.com"), "/dashboard");
  assert.equal(sanitizeRedirectPath("https://evil.com"), "/dashboard");
  assert.equal(sanitizeRedirectPath("javascript:alert(1)"), "/dashboard");
  assert.equal(sanitizeRedirectPath("/foo\\bar"), "/dashboard");
  assert.equal(sanitizeRedirectPath("/ok\r\nSet-Cookie: a=b"), "/dashboard");
  assert.equal(sanitizeRedirectPath(null), "/dashboard");
  assert.equal(sanitizeRedirectPath(undefined, "/home"), "/home");
});

test("behavior: escapeCsvCell neutralizes formula injection and escapes quotes", async () => {
  const { escapeCsvCell } = await import("../src/lib/security.ts");
  assert.equal(escapeCsvCell("=CMD|' /C calc'!A0"), `"'=CMD|' /C calc'!A0"`);
  assert.equal(escapeCsvCell("+1+1"), `"'+1+1"`);
  assert.equal(escapeCsvCell("-100"), `"'-100"`);
  assert.equal(escapeCsvCell("@SUM(A1:A2)"), `"'@SUM(A1:A2)"`);
  assert.equal(escapeCsvCell("\t=1"), `"'\t=1"`);
  assert.equal(escapeCsvCell("\r=1"), `"'\r=1"`);
  assert.equal(escapeCsvCell('He said "hi", ok'), `"He said ""hi"", ok"`);
  assert.equal(escapeCsvCell(null), `""`);
  assert.equal(escapeCsvCell(42), `"42"`);
});

test("trust: all required legal, trust, compliance, and 404 pages exist", () => {
  const required = [
    "src/app/terms/page.tsx",
    "src/app/privacy/page.tsx",
    "src/app/about/page.tsx",
    "src/app/contact/page.tsx",
    "src/app/compliance-guide/page.tsx",
    "src/app/not-found.tsx",
  ];
  for (const rel of required) {
    assert.equal(
      fs.existsSync(path.join(root, rel)),
      true,
      `Missing required page: ${rel}`
    );
  }
  const loginSrc = fs.readFileSync(path.join(root, "src/app/login/page.tsx"), "utf8");
  assert.match(loginSrc, /href="\/terms"/, "Signup consent must link to /terms");
  assert.match(loginSrc, /href="\/privacy"/, "Signup consent must link to /privacy");
});

test("behavior: form validators catch invalid inputs with field-level messages", async () => {
  const {
    validateLoginForm,
    validateSignupForm,
    validateContactForm,
    validatePharmacistForm,
  } = await import("../src/lib/validation.ts");

  const badLogin = validateLoginForm({ email: "not-an-email", password: "123" });
  assert.ok(badLogin.email);
  assert.ok(badLogin.password);
  assert.deepEqual(validateLoginForm({ email: "owner@shop.in", password: "secret" }), {});

  const badSignup = validateSignupForm({
    fullName: "A",
    legalName: "X",
    mobile: "12345",
    email: "bad",
    password: "weak",
    passwordScore: 1,
    dpdpConsent: false,
  });
  assert.ok(badSignup.fullName);
  assert.ok(badSignup.legalName);
  assert.ok(badSignup.mobile);
  assert.ok(badSignup.email);
  assert.ok(badSignup.password);
  assert.ok(badSignup.dpdpConsent);

  const badContact = validateContactForm({ name: "", phone: "5123456789", message: "hi" });
  assert.ok(badContact.name);
  assert.ok(badContact.phone);
  assert.ok(badContact.message);
  assert.deepEqual(
    validateContactForm({ name: "Rajesh", phone: "9876543210", message: "Need help importing Marg Excel" }),
    {}
  );

  const badPh = validatePharmacistForm({ fullName: "A", upspcRegNo: "!", validUpto: "", mobile: "123" });
  assert.ok(badPh.fullName);
  assert.ok(badPh.upspcRegNo);
  assert.ok(badPh.validUpto);
  assert.ok(badPh.mobile);
});

test("security: Super Admin UI and APIs enforce zero hardcoded emails and strict RBAC", () => {
  const shellSrc = fs.readFileSync(path.join(root, "src/components/DashboardShell.tsx"), "utf8");
  assert.match(shellSrc, /isSuperAdmin\s*&&/, "DashboardShell must hide /admin link from non-admins");

  const adminHelper = fs.readFileSync(path.join(root, "src/lib/super-admin.ts"), "utf8");
  assert.match(adminHelper, /process\.env\.SUPER_ADMIN_EMAILS/, "Super Admin allowlist must come from env");
  assert.doesNotMatch(adminHelper, /@gmail\.com|@outlook\.com|@yahoo\.com/i, "No hardcoded admin emails allowed");

  const adminApi = fs.readFileSync(path.join(root, "src/app/api/admin/overview/route.ts"), "utf8");
  assert.match(adminApi, /status:\s*403/, "Super Admin API must return 403 to unauthorized callers");
});

test("compliance: all 15 UP FSDA inspection points include meaning, risk, fix, and doubt resolution", async () => {
  const { FSDA_INSPECTION_POINTS, QR_PAGE_MUST_SHOW, COUNTER_MUST_HAVE } = await import(
    "../src/lib/compliance-checklist.ts"
  );
  assert.equal(FSDA_INSPECTION_POINTS.length, 15);
  for (const pt of FSDA_INSPECTION_POINTS) {
    assert.ok(pt.plainMeaning.length > 20, `Point ${pt.id} missing plainMeaning`);
    assert.ok(pt.whyChecked.length > 20, `Point ${pt.id} missing whyChecked`);
    assert.ok(pt.howToFix.length > 20, `Point ${pt.id} missing howToFix`);
    assert.ok(pt.commonDoubt.length > 10, `Point ${pt.id} missing commonDoubt`);
    assert.ok(pt.resolution.length > 15, `Point ${pt.id} missing resolution`);
  }
  assert.ok(QR_PAGE_MUST_SHOW.length >= 6);
  assert.ok(COUNTER_MUST_HAVE.length >= 4);
});

test("hygiene: zero hardcoded placeholder domains remain in src/", () => {
  const walk = (dir) => {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walk(full));
      else if (/\.(ts|tsx|js|jsx|mjs)$/.test(entry.name)) out.push(full);
    }
    return out;
  };
  for (const file of walk(path.join(root, "src"))) {
    const src = fs.readFileSync(file, "utf8");
    assert.equal(
      /uppharmapass\.in|support@yourdomain\.in/i.test(src),
      false,
      `Hardcoded placeholder domain found in ${path.relative(root, file)}`
    );
  }
});

test("security: sensitive drug licence scans use private-kyc bucket with signed URLs", () => {
  const docRoute = fs.readFileSync(
    path.join(root, "src/app/api/compliance/document/route.ts"),
    "utf8"
  );
  assert.match(docRoute, /PRIVATE_KYC_BUCKET\s*=\s*"private-kyc"/);
  assert.match(docRoute, /createBucket\(PRIVATE_KYC_BUCKET,\s*\{\s*public:\s*false\s*\}/);
  assert.match(docRoute, /createSignedUrl\(/);
});

test("compliance: WCAG contrast ratio helper and DPDP/IT Act clauses are present", async () => {
  const { getContrastRatio } = await import("../src/lib/themes.ts");
  assert.equal(getContrastRatio("#000000", "#FFFFFF"), 21);
  assert.ok(getContrastRatio("#0F766E", "#FFFFFF") >= 4.5);

  const termsSrc = fs.readFileSync(path.join(root, "src/app/terms/page.tsx"), "utf8");
  const privacySrc = fs.readFileSync(path.join(root, "src/app/privacy/page.tsx"), "utf8");
  assert.match(termsSrc, /Section 79/);
  assert.match(privacySrc, /Data Fiduciary.*Data Processor/s);
  assert.match(privacySrc, /CERT-In/);
});

test("compliance: anti-rented-licence UPSPC check, zero dark-pattern consent, and 1-click deactivation exist", () => {
  const compRoute = fs.readFileSync(path.join(root, "src/app/api/compliance/route.ts"), "utf8");
  assert.match(compRoute, /DUPLICATE_UPSPC_BLOCKED/);
  assert.match(compRoute, /status:\s*409/);

  const onboardingSrc = fs.readFileSync(path.join(root, "src/app/onboarding/page.tsx"), "utf8");
  assert.match(onboardingSrc, /useState\(false\).*consentAccepted|consentAccepted.*useState\(false\)/);

  const deactRoute = fs.readFileSync(path.join(root, "src/app/api/account/deactivate/route.ts"), "utf8");
  assert.match(deactRoute, /is_public_active:\s*false/);
  assert.match(deactRoute, /DPDP_DEACTIVATION_REQUESTED/);
});

test("compliance: DMRA 1954 prohibited-claim scanner blocks miracle cure claims", async () => {
  const { scanCopyForDmraViolations } = await import("../src/lib/dmra-guard.ts");
  const bad = scanCopyForDmraViolations({
    heroTitle: "Guaranteed cure for diabetes in 7 days",
    about: "We are a licensed medical store.",
  });
  assert.ok(bad.length >= 1, "Should flag DMRA cure claim");

  const clean = scanCopyForDmraViolations({
    heroTitle: "Licensed Pharmacy & Live Medicine Stock",
    about: "Dispensing authentic medicines under registered pharmacist supervision.",
  });
  assert.equal(clean.length, 0);
});

test("compliance: custom domain guard blocks reserved gov/platform domains and PCI-DSS/RBI/GST terms exist", () => {
  const domRoute = fs.readFileSync(path.join(root, "src/app/api/domain-request/route.ts"), "utf8");
  assert.match(domRoute, /upfsda/);
  assert.match(domRoute, /cdsco/);
  assert.match(domRoute, /rxregister/);

  const termsSrc = fs.readFileSync(path.join(root, "src/app/terms/page.tsx"), "utf8");
  assert.match(termsSrc, /SAC 998314/);
  assert.match(termsSrc, /RBI/);
  assert.match(termsSrc, /PCI-DSS/);
  assert.match(termsSrc, /No Automated Medical Advice/);
});
