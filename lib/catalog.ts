import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = url && key ? createClient(url, key) : null;

export type Book = {
  id: string; title: string; slug: string; subtitle: string | null;
  author: string | null; description: string | null; price: number | null;
  cover_image_url: string | null; category: string | null;
};

export async function getPublishedBooks(): Promise<Book[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from("books")
    .select("id,title,slug,subtitle,author,description,price,cover_image_url,category")
    .eq("status", "published").order("created_at", { ascending: false });
  if (error) { console.error("BOOKVERSE catalogue:", error.message); return []; }
  return (data ?? []) as Book[];
}

export async function getPublishedBook(slug: string): Promise<Book | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from("books")
    .select("id,title,slug,subtitle,author,description,price,cover_image_url,category")
    .eq("slug", slug).eq("status", "published").maybeSingle();
  if (error) { console.error("BOOKVERSE book:", error.message); return null; }
  return data as Book | null;
}
