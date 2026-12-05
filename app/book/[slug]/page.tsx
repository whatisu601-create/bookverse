import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedBook } from "../../../lib/catalog";

export const revalidate = 60;

export default async function BookPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const book = await getPublishedBook(slug);
  if (!book) notFound();

  return (
    <main className="page">
      <Link className="back-link" href="/books">← BACK TO BOOKS</Link>
      <section className="book-panel" style={{ marginTop: 42 }}>
        <p className="eyebrow">BOOKVERSE EDITION</p>
        <h1 style={{ fontSize: "clamp(40px,6vw,68px)" }}>{book.title}</h1>
        {book.subtitle && <p className="muted">{book.subtitle}</p>}
        <p className="muted">By {book.author ?? "BOOKVERSE"}</p>
        <p className="muted">{book.description ?? "Discover this digital edition from BOOKVERSE."}</p>
        <p className="notice">Purchases are not enabled yet. This book is displayed for catalogue preview only.</p>
      </section>
    </main>
  );
}
