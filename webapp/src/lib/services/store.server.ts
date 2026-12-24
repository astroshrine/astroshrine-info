import { cacheLife } from "next/cache";
import { backendGet } from "./astrologers.server";
import type { Product, Puja } from "./store";

// Server-side reads for the store pages' titles and descriptions, so each puja and product has its own in search.
// The page body still loads in the browser. Throws when not found or unreachable, so a failure is never cached.

const KEY = /^[\w-]{1,120}$/;

export async function getPujaMeta(slug: string): Promise<Puja> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86_400 });
  if (!KEY.test(slug)) throw new Error("bad slug");
  return (await backendGet<{ data: Puja }>(`/v1/pujas/slug/${encodeURIComponent(slug)}`)).data;
}

export async function getProductMeta(id: string): Promise<Product> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86_400 });
  if (!KEY.test(id)) throw new Error("bad id");
  return (await backendGet<{ data: Product }>(`/v1/products/${encodeURIComponent(id)}`)).data;
}

/** Plain text, cut at a word near 155 characters for the meta description. */
export function snippet(s: string | null | undefined): string | undefined {
  const t = (s ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (!t) return undefined;
  return t.length <= 155 ? t : `${t.slice(0, 155).replace(/\s+\S*$/, "")}…`;
}
