import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchPublicStorefront } from "@/lib/storefront-data";
import { StorefrontView } from "@/components/StorefrontView";

export const dynamic = "force-dynamic";

export async function generateMetadata(context: {
  params: Promise<{ branchSlug: string }>;
}): Promise<Metadata> {
  const { branchSlug } = await context.params;
  const result = await fetchPublicStorefront(branchSlug);
  if (!result.payload) {
    return { title: "Pharmacy Not Found | UP Pharmacy Register" };
  }
  const { tenant } = result.payload;
  return {
    title: `${tenant.display_name_en} (${tenant.district_name_en}) | FSDA Stock & Licence`,
    description:
      tenant.pharmacy_type === "hospital"
        ? `Public UP FSDA pharmacy page for ${tenant.firm_legal_name}: Form 20/21 licences, pharmacist profile, and 4-category Net Landed PTR (Incl. GST) and PTC rates.`
        : `Public UP FSDA pharmacy page for ${tenant.firm_legal_name}: Form 20/21 licences, registered pharmacist profile, and live stock availability.`,
  };
}

export default async function PublicStorefrontPage(context: {
  params: Promise<{ branchSlug: string }>;
}) {
  const { branchSlug } = await context.params;
  if (!/^[a-z0-9-]+$/i.test(branchSlug)) {
    notFound();
  }

  const result = await fetchPublicStorefront(branchSlug);
  if (!result.payload) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20">
        <div className="saas-card p-8 text-center space-y-4">
          <span className="pill-badge pill-rose">Not registered</span>
          <h1 className="text-2xl font-bold text-slate-900">
            No pharmacy matches &ldquo;{branchSlug}&rdquo;
          </h1>
          <p className="text-sm text-slate-600">
            Check the printed billing-counter URL or register this pharmacy to publish its Form 20/21 licence and stock list.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/" className="btn-secondary">
              Back to home
            </Link>
            <Link href="/onboarding" className="btn-primary">
              Set up shop QR page
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <StorefrontView
      initialData={result.payload}
      source={result.source === "supabase" ? "supabase" : "sample"}
    />
  );
}
