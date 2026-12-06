import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FILE_NAME = "BOOKVERSE_The_One_Person_Business.pdf";

export async function GET(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !anonKey) {
    return new Response("Book delivery is temporarily unavailable.", { status: 503 });
  }

  const storageUrl = `${supabaseUrl}/storage/v1/object/ebooks/${encodeURIComponent(FILE_NAME)}`;
  const upstream = await fetch(storageUrl, {
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
    cache: "no-store",
  });

  if (!upstream.ok) {
    console.error("BOOKVERSE PDF delivery failed:", upstream.status);
    return new Response("The free edition is temporarily unavailable. Please try again soon.", {
      status: upstream.status === 404 ? 404 : 503,
    });
  }

  const download = request.nextUrl.searchParams.get("download") === "1";
  const headers = new Headers({
    "Content-Type": "application/pdf",
    "Content-Disposition": `${download ? "attachment" : "inline"}; filename="The-One-Person-Business.pdf"`,
    "Cache-Control": "public, max-age=3600, s-maxage=3600",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "frame-ancestors 'self'",
  });
  const length = upstream.headers.get("content-length");
  if (length) headers.set("Content-Length", length);

  return new Response(upstream.body, { status: 200, headers });
}
