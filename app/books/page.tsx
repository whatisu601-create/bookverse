import Link from "next/link";
import { getPublishedBooks } from "../../lib/catalog";
export const revalidate = 60;
export default async function BooksPage() {
  const books = await getPublishedBooks();
  return <main className="page"><Link className="back-link" href="/">← BOOKVERSE</Link><p className="eyebrow" style={{marginTop:42}}>THE COLLECTION</p><h1>Explore the books.</h1><p className="muted">Thoughtful digital editions for curious minds.</p>
    {books.length ? <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:18,marginTop:42}}>{books.map(book=><article className="book-panel" key={book.id}><p className="eyebrow">{book.category ?? "DIGITAL EDITION"}</p><h2>{book.title}</h2>{book.subtitle&&<p className="muted">{book.subtitle}</p>}<p className="muted">By {book.author ?? "BOOKVERSE"}</p><Link className="text-link" href={`/book/${book.slug}`}>View book ↗</Link></article>)}</div> : <div className="book-panel"><h2>The shelves are being prepared.</h2><p className="muted">There are no published books available yet. Please check back soon.</p></div>}
  </main>;
}
