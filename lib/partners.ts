import { supabase } from "@/lib/catalog";

export type PartnerBook = {
  id: string;
  title: string;
  author: string;
  publisher: string;
  description: string;
  category: string;
  cover_image_url: string | null;
  retailer_name: string;
  destination_url: string;
  affiliate_url: string | null;
  link_type: "editorial" | "affiliate";
  affiliate_disclosure: string | null;
  published_at: string | null;
};

function isHttpUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export async function getPublishedPartnerBooks(): Promise<PartnerBook[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("partner_books")
    .select("id,title,author,publisher,description,category,cover_image_url,retailer_name,destination_url,affiliate_url,link_type,affiliate_disclosure,published_at")
    .eq("status", "published")
    // Supplier-direct listings stay hidden until checkout, order tracking and returns are live.
    .eq("fulfilment_model", "affiliate")
    .order("published_at", { ascending: false });

  if (error) {
    // The migration may not have been applied yet; the preview page remains usable.
    console.error("BOOKVERSE partner bookshelf:", error.message);
    return [];
  }

  return (data ?? []).filter((book) =>
    isHttpUrl(book.destination_url) &&
    (book.link_type !== "affiliate" || (isHttpUrl(book.affiliate_url) && Boolean(book.affiliate_disclosure?.trim())))
  ) as PartnerBook[];
}
