import type { Metadata } from "next";
import { Suspense } from "react";
import { defineMessages } from "@/i18n/messages";
import { getT, languageAlternates } from "@/i18n/server";
import { getPujaMeta, snippet } from "@/lib/services/store.server";
import PujaDetail, { PujaSkeleton } from "./PujaDetail";

const text = defineMessages({
  hi: {
    title: "पूजा · AstroShrine स्टोर",
    named: (name: string) => `${name}: ऑनलाइन बुकिंग, श्री महाकाल धाम · AstroShrine`,
    description: (name: string) => `${name} ऑनलाइन बुक करें: आपके नाम और गोत्र से संकल्प, श्री महाकाल धाम में वैदिक विधि से पूजा।`,
  },
  en: {
    title: "Puja · AstroShrine store",
    named: (name) => `${name}: Book Online at Shri Mahakal Dham · AstroShrine`,
    description: (name) => `Book ${name} online: a sankalp in your name and gotra, performed the Vedic way at Shri Mahakal Dham.`,
  },
});

export async function generateMetadata({ params }: PageProps<"/[lang]/store/pujas/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const t = await getT(text);
  const alternates = await languageAlternates(`/store/pujas/${slug}`);
  try {
    const p = await getPujaMeta(slug);
    const title = t.named(p.title);
    const description = snippet(p.short_description) ?? snippet(p.about) ?? t.description(p.title);
    return { title, description, alternates, openGraph: { title, description, ...(p.image_url && { images: [{ url: p.image_url, alt: p.title }] }) } };
  } catch {
    return { title: t.title, alternates };
  }
}

// The slug is only known at request time, so it is read inside the Suspense boundary.
export default function PujaPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<PujaSkeleton />}>
      {params.then(({ slug }) => (
        <PujaDetail slug={slug} />
      ))}
    </Suspense>
  );
}
