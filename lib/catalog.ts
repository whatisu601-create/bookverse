import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = url && key ? createClient(url, key) : null;

export type Book = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  author: string | null;
  description: string | null;
  price: number | null;
  cover_image_url: string | null;
  format: string | null;
  page_count: number | null;
  language: string | null;
  publisher: string | null;
  isbn: string | null;
  currency: string | null;
  preview_image_urls: string[] | null;
};

export type Category = { name: string; slug: string };

const bookFields = "id,title,slug,subtitle,author,description,price,cover_image_url,format,page_count,language,publisher,isbn,currency,preview_image_urls";

export async function getCategories(): Promise<Category[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from("categories")
    .select("name,slug").order("sort_order", { ascending: true });
  if (error) {
    console.error("BOOKVERSE categories:", error.message);
    return [];
  }
  return (data ?? []) as Category[];
}

export async function getPublishedBooks(options: { query?: string; category?: string } = {}): Promise<Book[]> {
  if (!supabase) return [];
  const query = options.query?.trim();
  let request = supabase.from("books")
    .select(bookFields)
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (query) {
    const safe = query.replace(/[,%()]/g, " ").trim();
    if (safe) request = request.or(`title.ilike.%${safe}%,author.ilike.%${safe}%,subtitle.ilike.%${safe}%,description.ilike.%${safe}%`);
  }

  if (options.category) {
    const { data: category, error: categoryError } = await supabase.from("categories")
      .select("id").eq("slug", options.category).maybeSingle();
    if (categoryError || !category) return [];
    const { data: links, error: linkError } = await supabase.from("book_categories")
      .select("book_id").eq("category_id", category.id);
    if (linkError) {
      console.error("BOOKVERSE category:", linkError.message);
      return [];
    }
    const ids = (links ?? []).map((link) => link.book_id);
    if (!ids.length) return [];
    request = request.in("id", ids);
  }

  const { data, error } = await request;
  if (error) {
    console.error("BOOKVERSE catalogue:", error.message);
    return [];
  }
  return (data ?? []) as Book[];
}

export async function getPublishedBook(slug: string): Promise<Book | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from("books")
    .select(bookFields)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error) {
    console.error("BOOKVERSE book:", error.message);
    return null;
  }
  return data as Book | null;
}
