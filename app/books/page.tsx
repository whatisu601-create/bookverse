import Link from "next/link";
import { getPublishedBooks } from "../../lib/catalog";

export const revalidate = 60;

const comingSoonBook = {
  title: "The One-Person Business",
  subtitle: "Build, Launch, and Grow a Profitable Business from Scratch",
  author: "BOOKVERSE Editorial Team",
  cover: "https://vviusaelmkvoelqnckcp.supabase.co/storage/v1/object/public/book-covers./One-Person%20Business_%20Build%20and%20Grow.png",
};

export default async function BooksPage() {
  const books = await getPublishedBooks();

  return (
    <main className="page">
      <Link className="back-link" href="/">← BOOKVERSE</Link>
      <p className="eyebrow" style={{ marginTop: 42 }}>THE COLLECTION</p>
      <h1>Explore the books.</h1>
      <p className="muted">Thoughtful digital editions for curious minds.</p>

      <div className="catalog-grid">
        <article className="catalog-card">
          <div
            className="catalog-cover"
            role="img"
            aria-label="The One-Person Business book cover"
            style={{ backgroundImage: `url("${comingSoonBook.cover}")` }}
          />
          <div className="catalog-details">
            <p className="eyebrow">BOOKVERSE ORIGINALS · COMING SOON</p>
            <h2>{comingSoonBook.title}</h2>
            <p className="muted">{comingSoonBook.subtitle}</p>
            <p className="muted">By {comingSoonBook.author}</p>
            <Link className="text-link" href="/coming-soon">Preview this book ↗</Link>
          </div>
        </article>

        {books.map((book) => (
          <article className="catalog-card" key={book.id}>
            {book.cover_image_url ? (
              <div className="catalog-cover" role="img" aria-label={`${book.title} book cover`} style={{ backgroundImage: `url("${book.cover_image_url}")` }} />
            ) : <div className="catalog-cover catalog-cover-empty" />}
            <div className="catalog-details">
              <p className="eyebrow">{book.category ?? "DIGITAL EDITION"}</p>
              <h2>{book.title}</h2>
              {book.subtitle && <p className="muted">{book.subtitle}</p>}
              <p className="muted">By {book.author ?? "BOOKVERSE"}</p>
              <Link className="text-link" href={`/book/${book.slug}`}>View book ↗</Link>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
