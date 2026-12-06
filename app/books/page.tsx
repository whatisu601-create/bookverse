import BookModel3D from "../../components/BookModel3D";
import Link from "next/link";
import { getCategories, getPublishedBooks } from "../../lib/catalog";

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

export default async function BooksPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const category = params.category ?? "";
  const [books, categories] = await Promise.all([
    getPublishedBooks({ query, category: category || undefined }),
    getCategories(),
  ]);
  const activeCategory = categories.find((item) => item.slug === category);
  const categoryHref = (slug: string) => {
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    if (slug) search.set("category", slug);
    const suffix = search.toString();
    return suffix ? `/books?${suffix}` : "/books";
  };

  return (
    <main className="page catalog-page">
      <Link className="back-link" href="/">← BOOKVERSE</Link>
      <p className="eyebrow" style={{ marginTop: 42 }}>THE COLLECTION</p>
      <h1>Explore the books.</h1>
      <p className="muted">Thoughtful digital editions for curious minds.</p>

      <section className="catalog-tools" aria-label="Catalogue search and categories">
        <form className="catalog-search-row" action="/books" method="get">
          <label className="catalog-search-label" htmlFor="catalog-query">FIND YOUR NEXT IDEA</label>
          <input id="catalog-query" type="search" name="q" defaultValue={query} placeholder="Search titles, authors and topics…" />
          {category && <input type="hidden" name="category" value={category} />}
          <button className="button button-gold" type="submit">Search ↗</button>
        </form>
        <nav className="catalog-categories" aria-label="Filter by category">
          <Link className={category ? "catalog-category" : "catalog-category active"} href={categoryHref("")}>All books</Link>
          {categories.map((item) => (
            <Link key={item.slug} className={category === item.slug ? "catalog-category active" : "catalog-category"} href={categoryHref(item.slug)}>{item.name}</Link>
          ))}
        </nav>
        <p className="catalog-result-note">
          {books.length} {books.length === 1 ? "published title" : "published titles"}
          {activeCategory ? ` in ${activeCategory.name}` : ""}
          {query ? ` matching “${query}”` : ""}.
          {(query || category) && <> <Link href="/books">Clear filters</Link></>}
        </p>
      </section>

      <div className="catalog-grid">
        <article className="catalog-card">
          <BookCover title={comingSoonBook.title} image={comingSoonBook.cover} />
          <div className="catalog-details">
            <p className="eyebrow">BOOKVERSE ORIGINALS · FREE EDITION IN PREPARATION</p>
            <h2>{comingSoonBook.title}</h2>
            <p className="muted">{comingSoonBook.subtitle}</p>
            <p className="muted">By {comingSoonBook.author}</p>
            <Link className="text-link" href="/coming-soon">Explore the free edition ↗</Link>
          </div>
        </article>
        {books.map((book) => (
          <article className="catalog-card" key={book.id}>
            <BookCover title={book.title} image={book.cover_image_url} />
            <div className="catalog-details">
              <p className="eyebrow">{book.price === 0 ? "FREE DIGITAL EDITION" : "DIGITAL EDITION"}</p>
              <h2>{book.title}</h2>
              {book.subtitle && <p className="muted">{book.subtitle}</p>}
              <p className="muted">By {book.author ?? "BOOKVERSE"}</p>
              <Link className="text-link" href={`/book/${book.slug}`}>{book.price === 0 ? "Explore free edition ↗" : "View book ↗"}</Link>
            </div>
          </article>
        ))}
        {books.length === 0 && (
          <div className="catalog-empty-state">
            <p className="eyebrow">NO MATCHES JUST YET</p>
            <h2>That shelf is still waiting.</h2>
            <p className="muted">Try another search or clear the filters to explore the full collection.</p>
            <Link className="text-link" href="/books">View all books ↗</Link>
          </div>
        )}
      </div>
    </main>
  );
}
