import type { Metadata } from "next";
import { Suspense } from "react";
import { defineMessages } from "@/i18n/messages";
import { getLocale, getT, languageAlternates } from "@/i18n/server";
import { pick, productName } from "@/lib/services/store";
import { getProductMeta, snippet } from "@/lib/services/store.server";
import ProductDetail, { ProductSkeleton } from "./ProductDetail";

const text = defineMessages({
  hi: { title: "रत्न और उत्पाद · AstroShrine स्टोर", named: (name: string) => `${name} · AstroGems स्टोर · AstroShrine`,
    description: (name: string) => `${name}: AstroShrine के AstroGems स्टोर पर देखें और ऑर्डर करें।` },
  en: { title: "Gemstone or product · AstroShrine store", named: (name) => `${name} · AstroGems store · AstroShrine`,
    description: (name) => `${name}: see the details and order it from the AstroGems store on AstroShrine.` },
});

export async function generateMetadata({ params }: PageProps<"/[lang]/store/products/[id]">): Promise<Metadata> {
  const { id } = await params;
  const t = await getT(text);
  const alternates = await languageAlternates(`/store/products/${id}`);
  try {
    const p = await getProductMeta(id);
    const locale = await getLocale();
    const name = productName(locale, p);
    const title = t.named(name);
    const description = snippet(pick(locale, p.short_description, p.short_description_hi)) ?? snippet(pick(locale, p.description, p.description_hi)) ?? t.description(name);
    const image = p.image_url ?? p.images?.[0];
    return { title, description, alternates, openGraph: { title, description, ...(image && { images: [{ url: image, alt: name }] }) } };
  } catch {
    return { title: t.title, alternates };
  }
}

// The product id is only known at request time, so it is read inside the Suspense boundary.
export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      {params.then(({ id }) => (
        <ProductDetail id={id} />
      ))}
    </Suspense>
  );
}
