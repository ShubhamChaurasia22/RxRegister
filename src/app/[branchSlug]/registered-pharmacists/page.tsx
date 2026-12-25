import { notFound } from "next/navigation";
import { fetchPublicStorefront } from "@/lib/storefront-data";
import { StorefrontSubpage } from "@/components/StorefrontSubpage";

export const dynamic = "force-dynamic";

export default async function RegisteredPharmacistsPage(context: {
  params: Promise<{ branchSlug: string }>;
}) {
  const { branchSlug } = await context.params;
  const result = await fetchPublicStorefront(branchSlug);
  if (!result.payload) notFound();
  return <StorefrontSubpage data={result.payload} page="registered-pharmacists" />;
}
