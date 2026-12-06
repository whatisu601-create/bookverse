import BookModel3D from "../../components/BookModel3D";
import Link from "next/link";
import { getPublishedBooks } from "../../lib/catalog";

export const revalidate = 60;

const comingSoonBook = {
  title: "The One-Person Business",
  subtitle: "Build, Launch, and Grow a Profitable Business from Scratch",
  author: "BOOKVERSE Editorial Team",
  cover: "https://vviusaelmkvoelqnckcp.supabase.co/storage/v1/object/public/book-covers./One-Person%20Business_%20Build%20and%20Grow.png",
};

function BookCover({ title, image }: { title: string; image?: string | null }) {
  return <div className="catalog-book-stage">
    <BookModel3D title={title} coverUrl={image} className="catalog-book-canvas" />
    <span className="catalog-book-shadow" />
  </div>;
}

const categories = [
  { name: "All books", slug: "" },
  { name: "Business", slug: "business" },
  { name: "Personal Growth", slug: "personal-growth" },
  { name: "Technology", slug: "technology" },
  { name: "Design", slug: "design" },
  { name: "Science", slug: "science" },
  { name: "Fiction", slug: "fiction" },
];

export default async function BooksPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const category = params.category ?? "";
  const books = await getPublishedBooks({ query, category: category || undefined });

  return (
    <main className="page catalog-page">
      <Link className="back-link" href="/">← BOOKVERSE</Link>
      <p className="eyebrow" style={{ marginTop: 42 }}>THE COLLECTION</p>
      <h1>Explore the books.</h1>
      <p className="muted">Thoughtful digital editions for curious minds.</p>

      <div className="catalog-grid">
        <article className="catalog-card">
          <BookCover title={comingSoonBook.title} image={comingSoonBook.cover} />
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
            <BookCover title={book.title} image={book.cover_image_url} />
            <div className="catalog-details">
              <p className="eyebrow">DIGITAL EDITION</p>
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
