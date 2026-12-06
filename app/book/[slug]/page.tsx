import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedBook } from "../../../lib/catalog";

export const revalidate = 60;

export default async function BookPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const book = await getPublishedBook(slug);
  if (!book) notFound();

  return (
    <main className="page product-page">
      <Link className="back-link" href="/books">← BACK TO BOOKS</Link>
      <section className="product-showcase">
        <div className="product-book-stage">
          <div className="product-book">
            <div className="product-book-pages" />
            <div className="product-book-spine" />
            {book.cover_image_url ? <div className="product-book-cover" role="img" aria-label={`${book.title} cover`} style={{ backgroundImage: `url("${book.cover_image_url}")` }} /> : <div className="product-book-cover product-book-cover-placeholder"><span>BOOKVERSE EDITION</span><strong>{book.title}</strong><small>AN IDEA WORTH KEEPING</small></div>}
          </div>
          <div className="product-book-shadow" />
          <div className="product-stage-label">BOOKVERSE / DIGITAL EDITION</div>
        </div>
        <div className="product-copy">
          <p className="eyebrow">BOOKVERSE EDITION · DIGITAL BOOK</p>
          <h1>{book.title}</h1>
          {book.subtitle && <p className="preview-subtitle">{book.subtitle}</p>}
          <p className="muted">By {book.author ?? "BOOKVERSE"}</p>
          <div className="product-divider" />
          <p className="muted product-description">{book.description ?? "Discover this digital edition from BOOKVERSE."}</p>
          <p className="notice">Purchases are not enabled yet. This book is displayed for catalogue preview only.</p>
          <Link className="button button-outline" href="/books">Back to the collection ↗</Link>
        </div>
      </section>
      <section className="product-afterword"><span className="eyebrow">A BOOKVERSE READING EXPERIENCE</span><p>Good ideas deserve a beautiful place to be discovered.</p></section>
    </main>
  );
}
